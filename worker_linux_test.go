package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestSwitch(t *testing.T) {
	if os.Geteuid() == 0 {
		t.Skip("requires non-root")
	}
	dir := t.TempDir()
	dst := filepath.Join(dir, "public_html")
	if e := os.Mkdir(dst, 0755); e != nil {
		t.Fatal(e)
	}
	b, e := download(sample)
	if e != nil {
		t.Fatal(e)
	}
	f, e := os.CreateTemp(t.TempDir(), "input")
	if e != nil {
		t.Fatal(e)
	}
	defer f.Close()
	f.Write(b)
	f.Seek(0, 0)
	old := os.Stdin
	os.Stdin = f
	defer func() { os.Stdin = old }()
	if e = os.Chmod(dir, 0551); e != nil {
		t.Fatal(e)
	}
	defer os.Chmod(dir, 0755)
	if e = work("write", dir); e != nil {
		t.Fatal(e)
	}
	if st, _ := os.Stat(dir); st.Mode().Perm() != 0551 {
		t.Fatal(st.Mode())
	}
	if _, e = os.Stat(filepath.Join(dst, "index.html")); e != nil {
		t.Fatal(e)
	}
}
