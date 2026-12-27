package main

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"time"
)

const base = "/var/lib/cleverdrop"

var account = regexp.MustCompile("^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$")
var domain = regexp.MustCompile("^[a-z0-9][a-z0-9.-]{0,251}[a-z0-9]$")
var database = regexp.MustCompile("^[a-zA-Z0-9_]{1,64}$")

type record struct {
	Name                        string
	Alias, IP6                  string
	Force                       string `json:"SSL_FORCE"`
	Suspended, Type, Host, Role string
	Backend, SSL, IP            string
	Root                        string `json:"DOCUMENT_ROOT"`
}
type catalog struct {
	User             string
	Sites, Databases []string
	Demo             bool
	Users            []string
	SwitchFiles      bool
	CanUseAI         bool
	PanelManage      string
	SiteIndex        map[string][]string `json:"SiteIndex,omitempty"`
}
type project struct {
	User, Domain, DB string
	Demo             bool
}
type version struct{ ID, Date, DB, Label string }

var sample = site{"public_html/index.html": []byte("<!doctype html><meta charset=utf-8><title>Portfolio</title><link rel=stylesheet href=style.css><h1>My portfolio</h1>"), "public_html/style.css": []byte("body{font:24px system-ui;color:#06418a;margin:10%}")}
var stateDir = base

func cli(kind, user string) (map[string]record, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	args := []string{user, "json"}
	if kind == "users" {
		args = []string{"json"}
	}
	b, e := exec.CommandContext(ctx, "/usr/local/hestia/bin/v-list-"+kind, args...).Output()
	if e != nil {
		return nil, e
	}
	var m map[string]record
	e = json.Unmarshal(b, &m)
	return m, e
}
func inventory(user string, demo bool) (catalog, error) {
	if demo {
		return catalog{User: "student", Sites: []string{"portfolio.local"}, Databases: []string{}, Demo: true}, nil
	}
	c := catalog{User: user, Sites: []string{}, Databases: []string{}}
	if !account.MatchString(user) {
		return c, invalid
	}
	u, e := cli("user", user)
	if e != nil || u[user].Suspended != "no" {
		return c, invalid
	}
	sites, e := cli("web-domains", user)
	if e != nil {
		return c, e
	}
	dbs, e := cli("databases", user)
	if e != nil {
		return c, e
	}
	for n, r := range sites {
		if availableSite(user, n, r.Suspended, r.Root) {
			c.Sites = append(c.Sites, n)
		}
	}
	for n, r := range dbs {
		if database.MatchString(n) && r.Suspended == "no" && (r.Host == "localhost" || r.Host == "127.0.0.1") && r.Type == "mysql" {
			c.Databases = append(c.Databases, n)
		}
	}
	slices.Sort(c.Sites)
	slices.Sort(c.Databases)
	return c, nil
}
func (p project) dir() string { return filepath.Join(stateDir, p.User, p.Domain) }
func (p project) binding() (string, error) {
	b, e := os.ReadFile(filepath.Join(p.dir(), "binding"))
	if os.IsNotExist(e) {
		return "", nil
	}
	return string(b), e
}
func (p project) store(n string, b []byte) error {
	if e := os.MkdirAll(p.dir(), 0700); e != nil {
		return e
	}
	file, e := os.CreateTemp(p.dir(), ".tmp")
	if e != nil {
		return e
	}
	defer os.Remove(file.Name())
	_, e = file.Write(b)
	if e == nil {
		e = file.Sync()
	}
	err := file.Close()
	if e != nil {
		return e
	}
	if err != nil {
		return err
	}
	return os.Rename(file.Name(), filepath.Join(p.dir(), n))
}
func (p project) history() ([]version, error) {
	return historyAt(p.dir())
}

func historyAt(dir string) ([]version, error) {
	all, e := os.ReadDir(dir)
	if e != nil && !os.IsNotExist(e) {
		return nil, e
	}
	v := []version{}
	for _, f := range all {
		if !strings.HasSuffix(f.Name(), ".zip") {
			continue
		}
		id := strings.TrimSuffix(f.Name(), ".zip")
		t, db, ok := strings.Cut(id, "-")
		if !ok {
			continue
		}
		ts, e := time.Parse("20060102T150405.000000000", t)
		if e != nil {
			continue
		}
		label, _ := os.ReadFile(filepath.Join(dir, id+".label"))
		v = append(v, version{id, ts.Format(time.RFC3339), db, string(label)})
	}
	slices.Reverse(v)
	return v, nil
}
func (p project) snapshot(s site) error {
	b, e := download(s)
	if e != nil {
		return e
	}
	id := time.Now().UTC().Format("20060102T150405.000000000") + "-" + p.DB + ".zip"
	if e = p.store(id, b); e != nil {
		return e
	}
	v, e := p.history()
	if e != nil {
		return e
	}
	for len(v) > 5 {
		if e = os.Remove(filepath.Join(p.dir(), v[len(v)-1].ID+".zip")); e != nil {
			return e
		}
		v = v[:len(v)-1]
	}
	return nil
}
func (p project) read() (site, error) { return sample, nil }
func (p project) apply(old, next site) error {
	if e := p.snapshot(old); e != nil {
		return e
	}
	sample = next
	return nil
}
func allowed(actor, target string, list bool) ([]string, string, error) {
	if !account.MatchString(actor) {
		return nil, "", invalid
	}
	u, e := cli("user", actor)
	if e != nil || u[actor].Suspended != "no" {
		return nil, "", invalid
	}
	if u[actor].Role != "admin" {
		if target != actor {
			return nil, "", invalid
		}
		return nil, strings.TrimSpace(u[actor].Name), nil
	}
	if target == actor && !list {
		return nil, strings.TrimSpace(u[actor].Name), nil
	}
	all, e := cli("users", "")
	if e != nil {
		return nil, "", e
	}
	users := []string{actor}
	for n, r := range all {
		if n != actor && account.MatchString(n) && r.Suspended == "no" && r.Role == "user" {
			users = append(users, n)
		}
	}
	if !slices.Contains(users, target) {
		return nil, "", invalid
	}
	slices.Sort(users)
	name := u[actor].Name
	if target != actor {
		name = all[target].Name
	}
	return users, strings.TrimSpace(name), nil
}

type bounded struct {
	bytes.Buffer
	max int
}

func (b *bounded) Write(data []byte) (int, error) {
	if len(data) > b.max-b.Len() {
		return 0, invalid
	}
	return b.Buffer.Write(data)
}
func (b *bounded) ReadFrom(r io.Reader) (int64, error) { return io.Copy(struct{ io.Writer }{b}, r) }
func output(c *exec.Cmd, max int) ([]byte, error) {
	b := &bounded{max: max}
	c.Stdout = b
	e := c.Run()
	return b.Bytes(), e
}
