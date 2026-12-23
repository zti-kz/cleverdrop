package main

import (
	"bytes"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestWorkflow(t *testing.T) {
	h := app()
	call := func(method, url string, b []byte, status int) []byte {
		r := httptest.NewRequest(method, "http://127.0.0.1:9180/api/"+url, bytes.NewReader(b))
		r.Header.Set("X-CleverDrop", "local")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("%s: %d", url, w.Code)
		}
		return w.Body.Bytes()
	}
	old := call("GET", "backup", nil, 200)
	var b bytes.Buffer
	download(&b, site{"index.html": []byte("Hello")}, true)
	call("POST", "check?rev=1", b.Bytes(), 200)
	call("POST", "publish?rev=1", b.Bytes(), 200)
	call("POST", "publish?rev=1", old, 409)
	call("POST", "undo?rev=2", nil, 200)
	s, e := unpack(call("GET", "backup", nil, 200))
	if e != nil || len(s) != 2 {
		t.Fatal("restore failed")
	}
}
func TestInvalid(t *testing.T) {
	for _, name := range []string{"../file.js", ".env", "a/.git/a.js", "test.php", "a\\b.js", "big.css"} {
		var b bytes.Buffer
		v := "test"
		if name == "big.css" {
			v = strings.Repeat("x", limit+1)
		}
		download(&b, site{"index.html": []byte("ok"), name: []byte(v)}, false)
		if _, e := unpack(b.Bytes()); e == nil {
			t.Fatal(name)
		}
	}
	if _, e := unpack([]byte("bad")); e == nil {
		t.Fatal("broken archive")
	}
}

func TestWeb(t *testing.T) {
	h := app()
	for _, name := range []string{"/", "/style.css", "/app.js", "/logo.svg", "/api/state"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "http://127.0.0.1:9180"+name, nil))
		if w.Code != 200 || w.Body.Len() == 0 {
			t.Fatal(name, w.Code)
		}
	}
}
