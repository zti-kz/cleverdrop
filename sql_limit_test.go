package main

import (
	"archive/zip"
	"io"
	"os"
	"testing"
)

func TestSQLLimit(t *testing.T) {
	for raw, want := range map[string]int{"": 128, "0": 128, "64": 64, "256\n": 256, "384": 384, "512": 512, "513": 128} {
		if parseSQLLimit(raw) != want<<20 {
			t.Fatal(raw)
		}
	}
	w := &dumpWriter{out: io.Discard, left: 5}
	if _, e := w.Write([]byte("12345")); e != nil {
		t.Fatal(e)
	}
	if _, e := w.Write([]byte("6")); e != tooBig || !w.overflow {
		t.Fatal(e)
	}
	if maintenanceAllowed("sql-limit-999", "") || !maintenanceAllowed("sql-limit-256", "") {
		t.Fatal("limit allowlist")
	}
}
func TestLargeSQLArchive(t *testing.T) {
	if testing.Short() {
		t.Skip()
	}
	f, e := os.CreateTemp(t.TempDir(), "test")
	if e != nil {
		t.Fatal(e)
	}
	defer f.Close()
	z := zip.NewWriter(f)
	p, _ := z.Create("public_html/index.php")
	p.Write([]byte("hello"))
	s, _ := z.Create("database.sql")
	block := make([]byte, 1<<20)
	for left := 97526699; left > 0; left -= len(block) {
		if _, e = s.Write(block[:min(left, len(block))]); e != nil {
			t.Fatal(e)
		}
	}
	if e = z.Close(); e != nil {
		t.Fatal(e)
	}
	m, sql, e := inspectArchive(f, true, "", false)
	if e != nil || m.Size != 97526704 || len(sql) != 0 {
		t.Fatal(e, m.Size)
	}
}
