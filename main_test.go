package main

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func TestWorkflow(t *testing.T) {
	stateDir = t.TempDir()
	old := sample
	defer func() { sample = old }()
	s := &server{demo: true}
	h := frontend(http.HandlerFunc(s.api), "127.0.0.1:9180")
	call := func(method, url string, b []byte, status int) []byte {
		t.Helper()
		r := httptest.NewRequest(method, "http://127.0.0.1:9180"+url, bytes.NewReader(b))
		r.Header.Set("X-CleverDrop", "1")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("%s: %d", url, w.Code)
		}
		return w.Body.Bytes()
	}
	for _, n := range []string{"/", "/style.css", "/app.js", "/logo.svg", "/api/sites"} {
		call("GET", n, nil, 200)
	}
	call("GET", "/api/state?site=other", nil, 403)
	q := "?site=portfolio.local"
	call("GET", "/api/ai"+q, nil, 404)
	call("GET", "/api/backup"+q, nil, 404)
	call("POST", "/api/bind"+q+"&db=other", nil, 403)
	b := call("GET", "/api/export"+q, nil, 200)
	project, e := unpack(b)
	if e != nil || len(project) != 2 {
		t.Fatal("bad export")
	}
	project["public_html/index.html"] = []byte("Hello")
	project[dumpName] = []byte("SELECT 1")
	b, e = download(project)
	if e != nil {
		t.Fatal(e)
	}
	q += "&rev=" + revision(old, "")
	var result struct{ Digest string }
	call("POST", "/api/check"+q+"&sql=yes", b, 412)
	json.Unmarshal(call("POST", "/api/check"+q, b, 200), &result)
	call("POST", "/api/publish"+q, b, 409)
	call("POST", "/api/publish"+q+"&digest="+result.Digest, b, 200)
	if sample[dumpName] != nil || string(sample["public_html/index.html"]) != "Hello" {
		t.Fatal("bad publish")
	}
	call("POST", "/api/publish"+q, b, 409)
	var st struct {
		Rev     string
		History []version
	}
	json.Unmarshal(call("GET", "/api/state"+q, nil, 200), &st)
	if len(st.History) != 1 {
		t.Fatal(st)
	}
	q = "?site=portfolio.local&version=" + st.History[0].ID + "&rev=" + st.Rev
	json.Unmarshal(call("POST", "/api/check"+q, nil, 200), &result)
	call("POST", "/api/publish"+q+"&digest="+result.Digest, nil, 200)
	if len(changes(old, sample)) != 0 {
		t.Fatal("undo")
	}
}
func TestInvalid(t *testing.T) {
	for _, name := range []string{"../file.js", "/root", "a/.git/a.js", "index.html", "a\\b.js", "bad:stream", "a/../b"} {
		var b bytes.Buffer
		z := zip.NewWriter(&b)
		for _, n := range []string{"index.html", name} {
			w, _ := z.Create(n)
			w.Write([]byte("x"))
		}
		z.Close()
		if _, e := unpack(b.Bytes()); e == nil {
			t.Fatal(name)
		}
	}
	if _, e := unpack([]byte("bad")); e == nil {
		t.Fatal("broken archive")
	}
}
func TestLogin(t *testing.T) {
	t.Setenv("CD_HOST", "example.test")
	s := &server{key: []byte(token()), sessions: map[string]session{}}
	w := httptest.NewRecorder()
	s.api(w, httptest.NewRequest("GET", "/api/login", nil))
	c := w.Result().Cookies()[0]
	mac := hmac.New(sha256.New, s.key)
	mac.Write([]byte(c.Value + ".alice"))
	r := httptest.NewRequest("POST", "/api/auth", nil)
	r.AddCookie(c)
	r.Header.Set("Origin", "https://example.test")
	r.Header.Set("X-CleverDrop", "1")
	r.Header.Set("X-CD-User", "alice")
	for _, status := range []int{401, 200, 401} {
		w = httptest.NewRecorder()
		s.api(w, r)
		if w.Code != status {
			t.Fatal(w.Code)
		}
		r.Header.Set("X-CD-Signature", hex.EncodeToString(mac.Sum(nil)))
	}
}
func TestRetention(t *testing.T) {
	stateDir = t.TempDir()
	p := project{User: "student", Domain: "demo.test", DB: "student_db"}
	for i := 0; i < 7; i++ {
		if e := p.snapshot(sample); e != nil {
			t.Fatal(e)
		}
	}
	v, e := p.history()
	if e != nil || len(v) != 2 || !strings.HasSuffix(v[0].ID, "-student_db") {
		t.Fatal(v, e)
	}
}
func TestManualRetention(t *testing.T) {
	previous := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = previous }()
	p := project{User: "student", Domain: "manual.test"}
	for i := 0; i < 4; i++ {
		id := fmt.Sprintf("20260101T00000%d.000000000-", i)
		if err := p.store(id+".zip", []byte("backup")); err != nil {
			t.Fatal(err)
		}
		if err := p.store(id+".label", []byte("manual")); err != nil {
			t.Fatal(err)
		}
	}
	for i := 0; i < 5; i++ {
		if err := p.snapshot(sample); err != nil {
			t.Fatal(err)
		}
	}
	versions, err := p.history()
	if err != nil || len(versions) != 5 {
		t.Fatal(versions, err)
	}
	manual := 0
	for _, v := range versions {
		if v.Label != "" {
			manual++
		}
	}
	if manual != 3 {
		t.Fatal(manual)
	}
}
func TestMaria(t *testing.T) {
	if os.Getenv("CD_TEST_DB") != "isolated-ci" {
		t.Skip("requires disposable MariaDB")
	}
	a, e := connect("root", "", "", false)
	if e != nil {
		t.Fatal(e)
	}
	defer a.Close()
	db := "cdtest_" + token()[:12]
	if _, e = a.Exec("CREATE DATABASE " + db); e != nil {
		t.Fatal(e)
	}
	defer a.Exec("DROP DATABASE " + db)
	if e = restore(db, []byte("CREATE TABLE lesson(id int primary key); INSERT INTO lesson VALUES(1);")); e != nil {
		t.Fatal(e)
	}
	b, e := dump(db)
	if e != nil {
		t.Fatal(e)
	}
	if e = restore(db, []byte("SELECT * FROM mysql.user;")); e == nil {
		t.Fatal("cross database SQL")
	}
	if e = restore(db, b); e != nil {
		t.Fatal(e)
	}
	if e = deployDatabase(db, []byte("CREATE TABLE replacement (n int)"), func() error { return invalid }); e == nil {
		t.Fatal("missing rollback")
	}
	var n int
	if e = a.QueryRowContext(context.Background(), "SELECT id FROM "+db+".lesson").Scan(&n); e != nil || n != 1 {
		t.Fatal(e, n)
	}
}

func TestProgressIsolation(t *testing.T) {
	s := &server{demo: true}
	id := "11111111-2222-3333-4444-555555555555"
	s.jobs.Store([4]string{"one", "student", "student", id}, "packing")
	for _, tc := range []struct{ sid, owner, want string }{
		{"one", "student", "\"packing\""}, {"two", "student", "null"}, {"one", "other", "null"},
	} {
		r := httptest.NewRequest("GET", "/api/progress?owner="+tc.owner, nil)
		r.AddCookie(&http.Cookie{Name: "__Host-cdsid", Value: tc.sid})
		r.Header.Set("X-CD-Job", id)
		w := httptest.NewRecorder()
		s.api(w, r)
		if strings.TrimSpace(w.Body.String()) != tc.want {
			t.Fatal(w.Body.String())
		}
	}
}
