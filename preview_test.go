package main

import (
	"archive/zip"
	"bytes"
	"image/png"
	"net/http/httptest"
	"os"
	"testing"
)

func TestRenderIsolated(t *testing.T) {
	if os.Getenv("CD_TEST_PREVIEW") != "1" {
		t.Skip("preview image required")
	}
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	for n, s := range map[string]string{"public_html/index.php": "<?php $db=new PDO('mysql:host=localhost;dbname=demo','preview','temporary');if($db->query('SELECT id FROM trial')->fetchColumn()==7)echo '<style>body{background:#00ff00}</style>';", "database.sql": "CREATE TABLE trial(id INT);INSERT INTO trial VALUES (7);"} {
		f, _ := z.Create(n)
		f.Write([]byte(s))
	}
	z.Close()
	r := httptest.NewRequest("POST", "/api/preview?path=/", &b)
	w := httptest.NewRecorder()
	preview(w, r, project{Domain: "example.test", DB: "demo"})
	if w.Code != 200 {
		t.Fatal(w.Code)
	}
	img, e := png.Decode(w.Body)
	if e != nil {
		t.Fatal(e)
	}
	red, green, blue, _ := img.At(100, 100).RGBA()
	if green < 60000 || red > 5000 || blue > 5000 {
		t.Fatal(red, green, blue)
	}
}
