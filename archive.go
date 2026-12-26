package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"path"
	"sort"
	"strings"
	"unicode/utf8"
)

const limit = 64 << 20
const zipLimit = 70 << 20
const maxEntries = 6000

type site map[string][]byte

const dumpName = "database.sql"
const note = "PROJECT.md"
const instructions = "# CleverDrop for HestiaCP\nReview the project structure and decide which changes are needed for the requested task. You may edit the website files in public_html/ and the database in database.sql when present. Keep the website working and preserve connection settings. Keep the complete dump, encoding, valid serialized string byte lengths and unrelated data intact. Preserve configuration and return the full ZIP with this layout. The SQL file is a full replacement, not a migration. Never include new credentials. Preserve the CleverDrop-Site line. Add CHANGES.md at ZIP root with a short plain-language list of changes, no credentials or private data.\n"

var invalid = errors.New("invalid project")

type filenameEncodingError struct{ Folder string }

func (e *filenameEncodingError) Error() string { return "filename is not UTF-8 in " + e.Folder }

func safe(n string) bool {
	return n != "." && fs.ValidPath(n) && utf8.ValidString(n) && len(n) <= 1024 && !strings.ContainsAny(n, "\\:\x00\r\n") && !strings.Contains("/"+n+"/", "/.git/")
}
func valid(s site) bool {
	size := 0
	if len(s) > maxEntries-1 {
		return false
	}
	for n, b := range s {
		size += len(b)
		if size > limit || !safe(n) || !(strings.HasPrefix(n, "public_html/") || n == dumpName) {
			return false
		}
		for d := path.Dir(n); d != "."; d = path.Dir(d) {
			if _, ok := s[d]; ok {
				return false
			}
		}
	}
	return true
}
func unpack(data []byte) (site, error) { return decode(data, true) }
func decode(data []byte, requireIndex bool) (site, error) {
	z, e := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if e != nil || len(z.File) > maxEntries {
		return nil, invalid
	}
	prefix := container(z)
	wrapped := false
	for _, f := range z.File {
		if strings.HasPrefix(strings.TrimPrefix(f.Name, prefix), "public_html/") {
			wrapped = true
		}
	}
	s := site{}
	left := int64(limit)
	seen := map[string]bool{}
	for _, f := range z.File {
		raw := f.Name
		if raw == prefix && prefix != "" {
			continue
		}
		n := strings.TrimSuffix(strings.TrimPrefix(raw, prefix), "/")
		if !safe(n) || seen[n] {
			return nil, invalid
		}
		seen[n] = true
		if f.FileInfo().IsDir() {
			continue
		}
		if !f.Mode().IsRegular() || f.UncompressedSize64 > uint64(left) {
			return nil, invalid
		}
		if n == note || n == changeNote {
			continue
		}
		if !wrapped && n != dumpName {
			n = "public_html/" + n
		}
		r, e := f.Open()
		if e != nil {
			return nil, invalid
		}
		b, e := io.ReadAll(io.LimitReader(r, left+1))
		r.Close()
		left -= int64(len(b))
		if e != nil || left < 0 {
			return nil, invalid
		}
		s[n] = b
	}
	if !valid(s) || requireIndex && len(s["public_html/index.html"])+len(s["public_html/index.php"])+len(s["public_html/index.htm"]) == 0 {
		return nil, invalid
	}
	return s, nil
}
func names(s site) []string {
	a := []string{}
	for n := range s {
		a = append(a, n)
	}
	sort.Strings(a)
	return a
}
func download(s site) ([]byte, error) {
	if !valid(s) {
		return nil, invalid
	}
	var w bytes.Buffer
	z := zip.NewWriter(&w)
	for _, n := range append(names(s), note) {
		f, e := z.Create(n)
		if e != nil {
			return nil, e
		}
		b := s[n]
		if n == note {
			b = []byte(instructions)
		}
		if _, e = f.Write(b); e != nil {
			return nil, e
		}
	}
	if e := z.Close(); e != nil {
		return nil, e
	}
	if w.Len() > zipLimit {
		return nil, invalid
	}
	return w.Bytes(), nil
}
func revision(s site, db string) string {
	h := sha256.New()
	fmt.Fprintf(h, "%q", db)
	for _, n := range names(s) {
		fmt.Fprintf(h, "%q:%d:", n, len(s[n]))
		h.Write(s[n])
	}
	return fmt.Sprintf("%x", h.Sum(nil))
}
func changes(old, next site) map[string][]string {
	d := map[string][]string{}
	for _, n := range names(next) {
		if b, ok := old[n]; !ok {
			d["+"] = append(d["+"], n)
		} else if !bytes.Equal(b, next[n]) {
			d["~"] = append(d["~"], n)
		}
	}
	for _, n := range names(old) {
		if _, ok := next[n]; !ok {
			d["−"] = append(d["−"], n)
		}
	}
	return d
}
