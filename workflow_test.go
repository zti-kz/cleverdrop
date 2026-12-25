package main

import (
	"archive/zip"
	"os"
	"testing"
)

func testArchive(t *testing.T, files map[string]string) *os.File {
	t.Helper()
	f, err := os.CreateTemp(t.TempDir(), "zip")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { f.Close() })
	w := zip.NewWriter(f)
	for n, s := range files {
		entry, err := w.Create(n)
		if err != nil {
			t.Fatal(err)
		}
		if _, err = entry.Write([]byte(s)); err != nil {
			t.Fatal(err)
		}
	}
	if err = w.Close(); err != nil {
		t.Fatal(err)
	}
	return f
}
func TestOverlay(t *testing.T) {
	base := testArchive(t, map[string]string{"public_html/index.php": "index", "public_html/assets/a.css": "old", dumpName: "old sql"})
	patch := testArchive(t, map[string]string{"assets/a.css": "new", changeNote: "<script>", note: "CleverDrop-Site: site.test\n"})
	incoming, _, e := inspect(patch, false, "")
	if e != nil {
		t.Fatal(e)
	}
	if _, e := projectNotes(patch, "other.test"); e != wrongSite {
		t.Fatal(e)
	}
	if s, e := projectNotes(patch, "site.test"); e != nil || s != "<script>" {
		t.Fatal(s, e)
	}
	out, e := overlay(base, patch, incoming)
	if e != nil {
		t.Fatal(e)
	}
	defer dispose(out)
	m, sql, e := inspect(out, true, "")
	if e != nil || len(sql) != 0 || len(m.Hashes) != 2 || revision(m.Hashes, "") == "" || m.Sizes["public_html/index.php"] != 5 {
		t.Fatal(m, e)
	}
	if _, _, err := inspect(patch, true, ""); err == nil {
		t.Fatal("index required in replace mode")
	}
}
func TestSerializedOptions(t *testing.T) {
	for _, s := range []string{"a:1:{s:12:\"_multiwidget\";i:1;}", "s:4:\"Әя\";", "a:2:{i:0;N;i:1;b:0;}"} {
		if !validOption(s) {
			t.Fatal(s)
		}
	}
	for _, s := range []string{"a:1:{}", "s:2:\"Әя\";", "a:2:{i:1;b:1;}", "a:0:{}x"} {
		if validOption(s) {
			t.Fatal(s)
		}
	}
}
