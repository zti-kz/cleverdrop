package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type aiTransportFunc func(*http.Request) (*http.Response, error)

func (f aiTransportFunc) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestProposedSiteEdits(t *testing.T) {
	previousDir, previousClient := stateDir, aiClient
	stateDir = t.TempDir()
	defer func() { stateDir, aiClient = previousDir, previousClient }()
	p := project{User: "student", Domain: "lesson.test"}
	keyFile := aiKeyPath("admin")
	if err := os.MkdirAll(filepath.Dir(keyFile), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(keyFile, []byte("sk-test-only"), 0600); err != nil {
		t.Fatal(err)
	}
	calls := 0
	aiClient = &http.Client{Transport: aiTransportFunc(func(r *http.Request) (*http.Response, error) {
		calls++
		if r.URL.Host != "api.openai.com" || r.Header.Get("Authorization") != "Bearer sk-test-only" {
			t.Fatal("unexpected provider request")
		}
		b, _ := io.ReadAll(r.Body)
		if !bytes.Contains(b, []byte("Change the heading")) {
			t.Fatal("missing task")
		}
		answer := "{\"paths\":[\"index.html\",\"style.css\"]}"
		if calls == 2 {
			if !bytes.Contains(b, []byte("Original heading")) {
				t.Fatal("missing file")
			}
			completeCSS := strings.Repeat("/* style */\n", 6500) + "\n.cards{gap:8px}\n"
			draft, _ := json.Marshal(map[string]any{"summary": "Updated the heading", "files": map[string]string{"index.html": "<h1>New heading</h1>", "theme.css": "h1{color:navy}", "style.css": completeCSS}})
			answer = string(draft)
		}
		encoded, _ := json.Marshal(map[string]any{"choices": []any{map[string]any{"finish_reason": "stop", "message": map[string]string{"content": answer}}}})
		return &http.Response{StatusCode: 200, Body: io.NopCloser(bytes.NewReader(encoded))}, nil
	})}
	worker := func(_ project, mode string, in io.Reader, out io.Writer) error {
		switch mode {
		case "ai-list":
			_, err := io.WriteString(out, "[\"index.html\",\"style.css\"]")
			return err
		case "ai-read":
			b, _ := io.ReadAll(in)
			if string(b) != "[\"index.html\",\"style.css\"]" {
				t.Fatal(string(b))
			}
			err := json.NewEncoder(out).Encode(map[string]string{"index.html": "Original heading", "style.css": strings.Repeat("/* style */\n", 6500)})
			return err
		case "ai-new":
			b, _ := io.ReadAll(in)
			if string(b) != "[\"theme.css\"]" {
				t.Fatal(string(b))
			}
			return nil
		default:
			t.Fatal(mode)
			return invalid
		}
	}
	req := httptest.NewRequest("POST", "/api/ai-edit", strings.NewReader("{\"task\":\"Change the heading\"}"))
	w := httptest.NewRecorder()
	proposeSiteEdits(w, req, p, "admin", worker, func(string) {})
	if calls != 2 || w.Code != 200 {
		t.Fatal(calls, w.Code, w.Body.String())
	}
	z, err := zip.NewReader(bytes.NewReader(w.Body.Bytes()), int64(w.Body.Len()))
	if err != nil {
		t.Fatal(err)
	}
	css, err := z.Open("public_html/style.css")
	if err != nil {
		t.Fatal(err)
	}
	cssData, err := io.ReadAll(css)
	css.Close()
	if err != nil || len(cssData) < 73_000 || !bytes.HasSuffix(cssData, []byte(".cards{gap:8px}\n")) {
		t.Fatal("large CSS change was not preserved")
	}
	for _, name := range []string{"public_html/index.html", "public_html/theme.css", "public_html/style.css", "PROJECT.md", "CHANGES.md"} {
		f, err := z.Open(name)
		if err != nil {
			t.Fatal(err)
		}
		f.Close()
	}
}

func TestAIDatabaseConnectionDoesNotOverwrite(t *testing.T) {
	root := t.TempDir()
	options := `{"DB":"student_db","Login":"student_db","Password":"ExampleTestTokenForPHP42"}`
	if err := aiDatabaseConfig(root, strings.NewReader(options)); err != nil {
		t.Fatal(err)
	}
	target := filepath.Join(root, "database.php")
	before, err := os.ReadFile(target)
	if err != nil || !bytes.Contains(before, []byte("dbname=student_db")) {
		t.Fatal("connection file missing")
	}
	if aiDatabaseConfig(root, strings.NewReader(options)) == nil {
		t.Fatal("overwrote existing connection")
	}
	if aiPath("database.php") {
		t.Fatal("connection file exposed to AI")
	}
	after, err := os.ReadFile(target)
	if err != nil || !bytes.Equal(before, after) {
		t.Fatal("connection changed")
	}
}
