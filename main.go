package main

import (
	"archive/zip"
	"bytes"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"path"
	"strings"
	"sync"
	"time"
)

//go:embed web
var assets embed.FS

type site map[string][]byte

const limit = 8 << 20

func unpack(data []byte) (site, error) {
	bad := errors.New("invalid project")
	z, e := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if e != nil || len(z.File) > 256 {
		return nil, bad
	}
	s := site{}
	left := int64(limit)
	for _, f := range z.File {
		if f.Name == "AI_INSTRUCTIONS.md" {
			continue
		}
		n := strings.TrimSuffix(f.Name, "/")
		if !fs.ValidPath(n) || strings.ContainsAny(n, "\\:") || strings.Contains("/"+n, "/.") || len(n) > 200 {
			return nil, bad
		}
		if f.FileInfo().IsDir() {
			continue
		}
		switch path.Ext(n) {
		case ".html", ".css", ".js", ".png", ".jpg", ".webp":
		default:
			return nil, bad
		}
		if _, ok := s[n]; ok || !f.Mode().IsRegular() || f.UncompressedSize64 > uint64(left) {
			return nil, bad
		}
		r, e := f.Open()
		if e != nil {
			return nil, bad
		}
		b, e := io.ReadAll(io.LimitReader(r, left+1))
		r.Close()
		left -= int64(len(b))
		if e != nil || left < 0 {
			return nil, bad
		}
		s[n] = b
	}
	if len(bytes.TrimSpace(s["index.html"])) == 0 {
		return nil, bad
	}
	return s, nil
}

func download(w io.Writer, s site, ai bool) error {
	z := zip.NewWriter(w)
	if ai {
		f, e := z.Create("AI_INSTRUCTIONS.md")
		if e != nil {
			return e
		}
		_, e = io.WriteString(f, "Edit this static site. Return a ZIP with index.html at its root. Include all site files, excluding this note. Allowed extensions: html css js jpg png webp. Keep below 8 MiB.")
		if e != nil {
			return e
		}
	}
	for n, b := range s {
		f, e := z.Create(n)
		if e != nil {
			return e
		}
		if _, e = f.Write(b); e != nil {
			return e
		}
	}
	return z.Close()
}

func app() http.Handler {
	var mu sync.Mutex
	current := site{"index.html": []byte("<!doctype html><meta charset=utf-8><title>Portfolio</title><link rel=stylesheet href=style.css><h1>My portfolio</h1>"), "style.css": []byte("body{font:24px system-ui;color:#06418a;margin:10%}")}
	var previous site
	rev := 1
	mux := http.NewServeMux()
	root, _ := fs.Sub(assets, "web")
	mux.Handle("/", http.FileServerFS(root))
	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		fail := func(code int) { http.Error(w, http.StatusText(code), code) }
		w.Header().Set("Cache-Control", "no-store")
		mode := strings.TrimPrefix(r.URL.Path, "/api/")
		if r.Method == "GET" && (mode == "backup" || mode == "ai") {
			w.Header().Set("Content-Disposition", "attachment; filename=portfolio-"+mode+".zip")
			w.Header().Set("Content-Type", "application/zip")
			if e := download(w, current, mode == "ai"); e != nil {
				log.Print(e)
			}
			return
		}
		diff := map[string][]string{}
		if r.Method == "POST" {
			if r.Header.Get("X-CleverDrop") != "local" {
				fail(403)
				return
			}
			if r.URL.Query().Get("rev") != fmt.Sprint(rev) {
				fail(409)
				return
			}
			switch mode {
			case "undo":
				if previous == nil {
					fail(409)
					return
				}
				current, previous = previous, nil
				rev++
			case "check", "publish":
				b, e := io.ReadAll(http.MaxBytesReader(w, r.Body, limit))
				if e != nil {
					fail(413)
					return
				}
				next, e := unpack(b)
				if e != nil {
					fail(400)
					return
				}
				for n, v := range next {
					if old, ok := current[n]; !ok {
						diff["+"] = append(diff["+"], n)
					} else if !bytes.Equal(v, old) {
						diff["~"] = append(diff["~"], n)
					}
				}
				for n := range current {
					if _, ok := next[n]; !ok {
						diff["−"] = append(diff["−"], n)
					}
				}
				if mode == "publish" && len(diff) > 0 {
					previous, current = current, next
					rev++
				}
			default:
				fail(404)
				return
			}
		} else if mode != "state" || r.Method != "GET" {
			fail(404)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"rev": rev, "files": len(current), "undo": previous != nil, "diff": diff})
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != "127.0.0.1:9180" {
			http.Error(w, "Local only", 403)
			return
		}
		w.Header().Set("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; base-uri 'none'")
		mux.ServeHTTP(w, r)
	})
}
func main() {
	log.Print("CleverDrop http://127.0.0.1:9180")
	s := http.Server{Addr: "127.0.0.1:9180", Handler: app(), ReadTimeout: 15 * time.Second, WriteTimeout: 30 * time.Second}
	log.Fatal(s.ListenAndServe())
}
