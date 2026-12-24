package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"strings"
	"unicode/utf8"
)

// Only send the affected line interval and content fingerprints to the agent.
type lineSpan struct {
	Old, New [32]byte
	Range    string
}

func changedLines(a, b []byte) string {
	if !utf8.Valid(a) || !utf8.Valid(b) || bytes.IndexByte(a, 0) >= 0 || bytes.IndexByte(b, 0) >= 0 || bytes.Equal(a, b) {
		return ""
	}
	x, y := bytes.Split(a, []byte("\n")), bytes.Split(b, []byte("\n"))
	start := 0
	for start < len(x) && start < len(y) && bytes.Equal(x[start], y[start]) {
		start++
	}
	i, j := len(x), len(y)
	for i > start && j > start && bytes.Equal(x[i-1], y[j-1]) {
		i--
		j--
	}
	span := func(end int) string {
		if end == start {
			return "∅"
		}
		return fmt.Sprintf("L%d–%d", start+1, end)
	}
	return span(i) + " → " + span(j)
}
func lineReview(root string, file *os.File, w io.Writer) error {
	dir, e := os.OpenRoot(root)
	if e != nil {
		return e
	}
	defer dir.Close()
	st, e := file.Stat()
	if e != nil {
		return e
	}
	z, e := zip.NewReader(file, st.Size())
	if e != nil {
		return e
	}
	prefix := container(z)
	entries := map[string]lineSpan{}
	remain := int64(8 << 20)
	for _, f := range z.File {
		raw := strings.TrimPrefix(f.Name, prefix)
		n := strings.TrimPrefix(raw, "public_html/")
		if f.FileInfo().IsDir() || !safe(n) || raw == dumpName || raw == note || f.UncompressedSize64 > 128<<10 {
			continue
		}
		info, err := dir.Lstat(n)
		if err != nil || !info.Mode().IsRegular() || info.Size() > 128<<10 {
			continue
		}
		remain -= info.Size() + int64(f.UncompressedSize64)
		if remain < 0 || len(entries) >= 100 {
			break
		}
		src, err := dir.Open(n)
		if err != nil {
			continue
		}
		a, err := io.ReadAll(io.LimitReader(src, 131073))
		src.Close()
		if err != nil {
			continue
		}
		dst, err := f.Open()
		if err != nil {
			continue
		}
		b, err := io.ReadAll(io.LimitReader(dst, 131073))
		dst.Close()
		if err != nil {
			continue
		}
		if span := changedLines(a, b); span != "" {
			entries["public_html/"+n] = lineSpan{sha256.Sum256(a), sha256.Sum256(b), span}
		}
	}
	return json.NewEncoder(w).Encode(entries)
}
func spans(p project, f *os.File) map[string]lineSpan {
	var out bytes.Buffer
	var m map[string]lineSpan
	if invoke(p, "lines", f, &out) == nil {
		_ = json.Unmarshal(out.Bytes(), &m)
	}
	return m
}
