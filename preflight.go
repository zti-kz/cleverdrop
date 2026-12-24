package main

import (
	"archive/zip"
	"bytes"
	"context"
	"errors"
	"io"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"time"
)

func entryName(n string) bool { return n == "index.html" || n == "index.php" || n == "index.htm" }

// Remove one container only if it encloses every file and has its own entry point.
// Never unwrap the actual public_html directory or reinterpret a backup lacking an index.
func container(z *zip.Reader) string {
	prefix := ""
	entry := false
	for _, f := range z.File {
		if f.FileInfo().IsDir() {
			continue
		}
		name, sub, ok := strings.Cut(f.Name, "/")
		if !ok || name == "public_html" || !safe(name) || prefix != "" && prefix != name+"/" {
			return ""
		}
		prefix = name + "/"
		if entryName(strings.TrimPrefix(sub, "public_html/")) {
			entry = true
		}
	}
	if entry {
		return prefix
	}
	return ""
}
func reviewInfo(h site, size int64, prefix string) map[string]any {
	entry := ""
	for _, n := range []string{"index.php", "index.html", "index.htm"} {
		if _, ok := h["public_html/"+n]; ok {
			entry = n
			break
		}
	}
	return map[string]any{"entry": entry, "size": size, "prefix": prefix}
}

var phpBackend = regexp.MustCompile("(?i)^php[-_]?([0-9])[-_.]?([0-9]{1,2})$")
var phpVersion = regexp.MustCompile("^[0-9][.][0-9]{1,2}$")

func phpBinary(backend string) string {
	m := phpBackend.FindStringSubmatch(backend)
	if m == nil {
		return ""
	}
	return m[1] + "." + m[2]
}

// Only called inside the worker, after switching to the site owner's uid.
func lintInput(version string, in io.Reader, out io.Writer) error {
	if !phpVersion.MatchString(version) {
		return invalid
	}
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "/usr/bin/php"+version, "-n", "-d", "memory_limit=128M", "-l")
	cmd.Stdin = in
	cmd.Env = []string{"PATH=/usr/bin:/bin"}
	cmd.Dir = "/"
	err := cmd.Run()
	var exit *exec.ExitError
	if err == nil {
		_, err = io.WriteString(out, "ok")
		return err
	}
	if errors.As(err, &exit) && exit.ExitCode() > 0 {
		_, err = io.WriteString(out, "failed")
	}
	return err
}

type lintReport struct {
	Total, Checked int
	Failed         []string
	Version        string
}

func lintChanges(p project, f *os.File, diff map[string][]string) lintReport {
	report := lintReport{}
	wanted := map[string]bool{}
	for _, key := range []string{"+", "~"} {
		for _, n := range diff[key] {
			if strings.HasSuffix(strings.ToLower(n), ".php") {
				wanted[n] = true
			}
		}
	}
	report.Total = len(wanted)
	if report.Total == 0 {
		return report
	}
	row, err := webRecord(p)
	if err != nil {
		return report
	}
	v := phpBinary(row.Backend)
	if v == "" {
		return report
	}
	report.Version = v
	if _, err = os.Stat("/usr/bin/php" + v); err != nil {
		return report
	}
	st, err := f.Stat()
	if err != nil {
		return report
	}
	z, err := zip.NewReader(f, st.Size())
	if err != nil {
		return report
	}
	prefix := container(z)
	deadline := time.Now().Add(12 * time.Second)
	for _, item := range z.File {
		n := strings.TrimPrefix(item.Name, prefix)
		if !strings.HasPrefix(n, "public_html/") {
			n = "public_html/" + n
		}
		if !wanted[n] || item.UncompressedSize64 > 8<<20 {
			continue
		}
		if report.Checked >= 100 || time.Now().After(deadline) {
			break
		}
		r, e := item.Open()
		if e != nil {
			break
		}
		var result bytes.Buffer
		e = invoke(p, "lint-"+v, io.LimitReader(r, 8<<20), &result)
		r.Close()
		if e != nil {
			break
		}
		switch result.String() {
		case "failed":
			report.Failed = append(report.Failed, n)
		case "ok":
		default:
			return report
		}
		report.Checked++
	}
	return report
}
