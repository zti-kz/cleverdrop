package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestDBSelection(t *testing.T) {
	for data, want := range map[string]string{
		"define( 'DB_NAME', 'demo_wp' );":              "demo_wp",
		"DB_DATABASE=\"demo_blog\"\nDB_HOST=localhost": "demo_blog",
		"public $db = 'demo_joomla';":                  "demo_joomla",
		"<?php define('DB_NAME','demo_wp');":           "demo_wp",
		"DB_NAME=demo_env\nDB_HOST=localhost":          "demo_env",
		"$dbname='u_custom';":                          "u_custom",
		"DB_DATABASE=demo\nDB_HOST=remote.test":        "",
		"define('DB_NAME',getenv('NAME'));":            "",
		"DB_DATABASE=demo\nDB_DATABASE=other":          "",
	} {
		if got := literalDB([]byte(data)); got != want {
			t.Fatal(data, got)
		}
	}
	d := t.TempDir()
	os.WriteFile(filepath.Join(d, ".env"), []byte("DB_DATABASE=u_site\nDB_PASSWORD=private"), 0600)
	var out bytes.Buffer
	if detectConfig(d, &out) != nil || out.String() != "u_site" {
		t.Fatal("unexpected database")
	}
	if firstIP([]byte("10.0.0.1\tu\tshared\tserver\t192.0.2.3\n192.0.2.4\tu\n")) != "192.0.2.3" {
		t.Fatal("NAT")
	}
}
func TestRows(t *testing.T) {
	h := "INSERT INTO \x60wp_posts\x60 VALUES "
	r := compareDumps([]byte(h+"(1,'old'),(2,'gone');"), []byte(h+"(1,'\\'a,()'),(4,'new');"))
	if len(r.Rows) != 1 || r.Rows[0].Changed != 1 || r.Rows[0].Added != 1 || r.Rows[0].Removed != 1 {
		t.Fatal(r)
	}
}
func TestReleaseGuard(t *testing.T) {
	ok := &siteHealth{HTTP: 200}
	bad := &siteHealth{HTTP: 500}
	if !failedRelease(ok, bad) || failedRelease(bad, bad) || failedRelease(ok, &siteHealth{}) || !failedRelease(ok, &siteHealth{Errors: []string{"PHP Fatal error"}}) {
		t.Fatal("guard")
	}
}

func TestIntervals(t *testing.T) {
	if got := changedLines([]byte("a\nb\nc"), []byte("a\nx\ny\nc")); got != "L2–2 → L2–3" {
		t.Fatal(got)
	}
	if got := changedLines([]byte("a\nc"), []byte("a\nb\nc")); got != "∅ → L2–2" {
		t.Fatal(got)
	}
}
