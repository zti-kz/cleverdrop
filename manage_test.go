package main

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"io"
	"os"
	"testing"
)

func TestDomainInput(t *testing.T) {
	t.Setenv("CD_HOST", "drop.example.com")
	t.Setenv("CD_PANEL", "panel.example.com:8083")
	for _, n := range []string{"127.0.0.1", "localhost", "a..org", "bad-.org", "a.test/../", "--arg.org", "drop.example.com", "panel.example.com", "*.example.com", "bad;id.kz"} {
		if validHost(n) {
			t.Fatal(n)
		}
	}
	if !validHost("site-1.example.kz") {
		t.Fatal("subdomain")
	}
}
func TestPreviewBundle(t *testing.T) {
	f, e := os.CreateTemp("", "test-*")
	if e != nil {
		t.Fatal(e)
	}
	defer dispose(f)
	z := zip.NewWriter(f)
	for _, n := range []string{"public_html/index.php", "database.sql", "PROJECT.md"} {
		w, _ := z.Create("outer/" + n)
		w.Write([]byte("test"))
	}
	z.Close()
	_, sql, e := inspect(f, true, "")
	if e != nil {
		t.Fatal(e)
	}
	var out bytes.Buffer
	if e := previewArchive(&out, f, sql); e != nil {
		t.Fatal(e)
	}
	r := tar.NewReader(&out)
	for _, n := range []string{"site/index.php", "database.sql"} {
		h, e := r.Next()
		if e != nil || h.Name != n {
			t.Fatal(h, e)
		}
	}
	if _, e := r.Next(); e != io.EOF {
		t.Fatal("extra file")
	}
}
