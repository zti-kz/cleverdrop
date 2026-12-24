package main

import (
	"archive/zip"
	"bytes"
	"net"
	"os"
	"path/filepath"
	"testing"
)

func TestExtraFolder(t *testing.T) {
	for _, test := range []struct {
		files []string
		valid bool
	}{
		{[]string{"project/public_html/index.php", "project/database.sql"}, true},
		{[]string{"site/index.htm", "site/style.css"}, true},
		{[]string{"site/index.html", "other/data.txt"}, false},
		{[]string{"public_html/sub/index.php"}, false},
		{[]string{"../index.php"}, false},
		{[]string{"site/index.php", "site/../unsafe"}, false},
	} {
		var b bytes.Buffer
		z := zip.NewWriter(&b)
		for _, n := range test.files {
			w, _ := z.Create(n)
			w.Write([]byte("data"))
		}
		z.Close()
		_, err := unpack(b.Bytes())
		if (err == nil) != test.valid {
			t.Fatalf("demo %v %v", test.files, err)
		}
		f, err := os.CreateTemp(t.TempDir(), "file")
		if err != nil {
			t.Fatal(err)
		}
		f.Write(b.Bytes())
		m, _, err := inspect(f, true, "")
		if (err == nil) != test.valid {
			t.Fatalf("inspect %v %v", test.files, err)
		}
		if test.valid {
			if m.Prefix == "" {
				t.Fatal("prefix")
			}
			dest := t.TempDir()
			_, _, err = inspect(f, false, dest)
			if err != nil {
				t.Fatal(err)
			}
			if _, err = os.Stat(filepath.Join(dest, reviewInfo(m.Hashes, 0, "")["entry"].(string))); err != nil {
				t.Fatal(err)
			}
		}
		f.Close()
	}
}
func TestChecks(t *testing.T) {
	if phpBinary("PHP-8_3") != "8.3" || phpBinary("../../php") != "" {
		t.Fatal("backend")
	}
	types := logTypes("PHP Warning: old", "PHP Warning: old\nPHP Fatal error: secret")
	if len(types) != 1 || types[0] != "PHP Fatal error" {
		t.Fatal(types)
	}
	if localIP(net.ParseIP("192.0.2.222")) || localIP(nil) {
		t.Fatal("invalid address")
	}
}
