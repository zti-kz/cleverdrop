package main

import (
	"archive/zip"
	"io"
	"os"
	"strings"
	"unicode/utf8"
)

const changeNote = "CHANGES.md"

func projectNotes(f *os.File, domain string) (string, error) {
	st, e := f.Stat()
	if e != nil {
		return "", e
	}
	z, e := zip.NewReader(f, st.Size())
	if e != nil {
		return "", invalid
	}
	prefix := container(z)
	summary := ""
	for _, v := range z.File {
		n := strings.TrimPrefix(v.Name, prefix)
		if n != note && n != changeNote {
			continue
		}
		if v.UncompressedSize64 > 64<<10 {
			return "", invalid
		}
		r, e := v.Open()
		if e != nil {
			return "", invalid
		}
		b, e := io.ReadAll(io.LimitReader(r, 65537))
		r.Close()
		if e != nil || len(b) > 65536 || !utf8.Valid(b) {
			return "", invalid
		}
		if n == changeNote {
			summary = strings.TrimSpace(string(b))
			continue
		}
		for _, line := range strings.Split(string(b), "\n") {
			if name, ok := strings.CutPrefix(line, "CleverDrop-Site: "); ok && !strings.EqualFold(strings.TrimSpace(name), domain) {
				return "", wrongSite
			}
		}
	}
	return summary, nil
}

// Both inputs have passed inspect. Normalize paths before copying any entries.
// The live database must never become an implicit SQL payload.
func overlay(base, upload *os.File, incoming manifest) (*os.File, error) {
	dst, e := os.CreateTemp("", "cleverdrop-merge-*")
	if e != nil {
		return nil, e
	}
	ok := false
	defer func() {
		if !ok {
			dispose(dst)
		}
	}()
	out := zip.NewWriter(dst)
	for _, src := range []*os.File{base, upload} {
		st, e := src.Stat()
		if e != nil {
			return nil, e
		}
		z, e := zip.NewReader(src, st.Size())
		if e != nil {
			return nil, e
		}
		prefix := container(z)
		for _, v := range z.File {
			n := strings.TrimPrefix(v.Name, prefix)
			if v.FileInfo().IsDir() || n == note || n == changeNote {
				continue
			}
			if n != dumpName && !strings.HasPrefix(n, "public_html/") {
				n = "public_html/" + n
			}
			if src == base && (n == dumpName || incoming.Hashes[n] != nil) {
				continue
			}
			entry := *v
			entry.Name = n
			if e = out.Copy(&entry); e != nil {
				return nil, e
			}
		}
	}
	if e = out.Close(); e != nil {
		return nil, e
	}
	if _, e = dst.Seek(0, 0); e != nil {
		return nil, e
	}
	ok = true
	return dst, nil
}
