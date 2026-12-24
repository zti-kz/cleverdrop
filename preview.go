package main

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"context"
	"io"
	"net/http"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"time"
)

const previewImage = "cleverdrop-preview:1"

var previewSlot = make(chan struct{}, 1)
var previewPath = regexp.MustCompile("^/[a-zA-Z0-9_./%?=&~-]{0,300}$")

func previewArchive(w io.Writer, f *os.File, sql []byte) error {
	st, e := f.Stat()
	if e != nil {
		return e
	}
	z, e := zip.NewReader(f, st.Size())
	if e != nil {
		return e
	}
	prefix := container(z)
	wrapped := false
	for _, v := range z.File {
		if strings.HasPrefix(strings.TrimPrefix(v.Name, prefix), "public_html/") {
			wrapped = true
		}
	}
	tw := tar.NewWriter(w)
	add := func(name string, size int64, r io.Reader) error {
		if !safe(name) {
			return invalid
		}
		if err := tw.WriteHeader(&tar.Header{Name: name, Mode: 0600, Size: size}); err != nil {
			return err
		}
		_, err := io.Copy(tw, r)
		return err
	}
	for _, v := range z.File {
		n := strings.TrimPrefix(v.Name, prefix)
		if v.FileInfo().IsDir() || n == note || n == dumpName {
			continue
		}
		if wrapped {
			n = strings.TrimPrefix(n, "public_html/")
		}
		src, err := v.Open()
		if err != nil {
			return err
		}
		err = add("site/"+n, int64(v.UncompressedSize64), src)
		src.Close()
		if err != nil {
			return err
		}
	}
	if len(sql) > 0 {
		if err := add(dumpName, int64(len(sql)), bytes.NewReader(sql)); err != nil {
			return err
		}
	}
	return tw.Close()
}

// Only validated image bytes leave this networkless, temporary environment.
func preview(w http.ResponseWriter, r *http.Request, p project) {
	fail := func(code int) { http.Error(w, "preview", code) }
	path := r.URL.Query().Get("path")
	if r.Method != "POST" || !previewPath.MatchString(path) || strings.HasPrefix(path, "//") {
		fail(400)
		return
	}
	select {
	case previewSlot <- struct{}{}:
		defer func() { <-previewSlot }()
	default:
		fail(429)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 150*time.Second)
	defer cancel()
	const docker = "/usr/bin/docker"
	if exec.CommandContext(ctx, docker, "image", "inspect", previewImage).Run() != nil {
		fail(501)
		return
	}
	f, e := os.CreateTemp("", "preview-*")
	if e != nil {
		fail(507)
		return
	}
	defer dispose(f)
	if r.URL.Query().Get("before") == "yes" {
		old, err := p.capture(f, func(string) {})
		if err != nil {
			fail(502)
			return
		}
		if revision(old.Hashes, p.DB) != r.URL.Query().Get("rev") {
			fail(409)
			return
		}
	} else if _, e = io.Copy(f, http.MaxBytesReader(w, r.Body, wireLimit)); e != nil {
		fail(413)
		return
	}
	_, sql, e := inspect(f, r.URL.Query().Get("before") != "yes", "")
	if e != nil {
		fail(400)
		return
	}
	if len(sql) == 0 && p.DB != "" && r.URL.Query().Get("before") != "yes" {
		sql, e = dump(p.DB)
		if e != nil {
			fail(424)
			return
		}
	}
	width := "1366"
	if r.URL.Query().Get("mobile") == "yes" {
		width = "390"
	}
	name := "cd-preview-" + token()[:16]
	c := exec.CommandContext(ctx, docker, "run", "--pull=never", "--rm", "-i", "--name", name, "--network=none", "--read-only", "--cap-drop=ALL", "--security-opt=no-new-privileges", "--user=10001:10001", "--memory=1536m", "--memory-swap=1536m", "--cpus=1", "--pids-limit=160", "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=1024m,mode=1777", previewImage, p.Domain, path, width, p.DB)
	if os.Getenv("CD_TEST_PREVIEW") == "1" {
		c.Stderr = os.Stderr
	}
	c.WaitDelay = 3 * time.Second
	defer func() {
		end, stop := context.WithTimeout(context.Background(), 6*time.Second)
		defer stop()
		exec.CommandContext(end, docker, "rm", "-f", name).Run()
	}()
	rd, wr := io.Pipe()
	c.Stdin = rd
	done := make(chan error, 1)
	go func() { err := previewArchive(wr, f, sql); wr.CloseWithError(err); done <- err }()
	// Closing the pipe also releases the producer on a failed Docker start.
	stop := context.AfterFunc(ctx, func() { rd.Close() })
	defer stop()
	data, err := output(c, 8<<20)
	rd.Close()
	if sendErr := <-done; sendErr != nil || err != nil || !bytes.HasPrefix(data, []byte("\x89PNG\r\n\x1a\n")) {
		fail(502)
		return
	}
	w.Header().Set("Content-Type", "image/png")
	w.Write(data)
}
