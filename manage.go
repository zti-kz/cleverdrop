package main

import (
	"archive/zip"
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"regexp"
	"slices"
	"strings"
	"time"
)

const hbin = "/usr/local/hestia/bin/v-"

var labelPattern = regexp.MustCompile("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$")
var phpTemplate = regexp.MustCompile("^PHP-[0-9]+_[0-9]+$")
var emailPattern = regexp.MustCompile("^[A-Za-z0-9._+-]{1,64}@[A-Za-z0-9.-]{1,190}$")

func validHost(n string) bool {
	if !domain.MatchString(n) || net.ParseIP(n) != nil || n == os.Getenv("CD_HOST") || n == strings.Split(os.Getenv("CD_PANEL"), ":")[0] {
		return false
	}
	parts := strings.Split(n, ".")
	if len(parts) < 2 || len(parts[len(parts)-1]) < 2 {
		return false
	}
	for _, part := range parts {
		if !labelPattern.MatchString(part) {
			return false
		}
	}
	return true
}
func panelRun(ctx context.Context, command string, args ...string) bool {
	c := exec.CommandContext(ctx, hbin+command, args...)
	c.WaitDelay = 2 * time.Second
	return c.Run() == nil
}
func forceStatus(ctx context.Context, p project) string {
	b, e := output(exec.CommandContext(ctx, hbin+"list-web-domain", p.User, p.Domain, "json"), 128<<10)
	var rows map[string]record
	if e != nil || json.Unmarshal(b, &rows) != nil {
		return ""
	}
	return rows[p.Domain].Force
}
func dnsOK(ctx context.Context, p project, row record) bool {
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	ips, err := net.DefaultResolver.LookupIPAddr(ctx, p.Domain)
	if err != nil || len(ips) == 0 {
		return false
	}
	for _, a := range ips {
		if !a.IP.Equal(net.ParseIP(row.IP)) && !a.IP.Equal(net.ParseIP(row.IP6)) {
			return false
		}
	}
	return true
}

type management struct {
	Action, Kind, PHP, Email, Lang string
	Database, SSL, Force           bool
}
type receipt struct {
	IP, Domain, DB, Password, Login, AdminPassword string
	Completed, Failed                              []string

	DNS, Force, SSL bool
	Health          *siteHealth
}

func (r *receipt) step(name string, ok bool) bool {
	if ok {
		r.Completed = append(r.Completed, name)
	} else {
		r.Failed = append(r.Failed, name)
	}
	return ok
}
func (r *receipt) bind(p project, name string) bool {
	r.DB = name
	return r.step("bindDB", p.store("binding", []byte(name)) == nil)
}
func (r *receipt) addDB(ctx context.Context, p project) bool {
	suffix := "cd" + token()[:7]
	name := strings.ToLower(p.User + "_" + suffix)
	pw := "Cd9" + token()[:24]
	if !database.MatchString(name) {
		return r.step("newDB", false)
	}
	if !r.step("newDB", panelRun(ctx, "add-database", p.User, suffix, suffix, pw, "mysql", "localhost", "utf8mb4")) {

		return false
	}
	r.Login = name
	r.Password = pw
	c, e := inventory(p.User, false)
	if e != nil || !slices.Contains(c.Databases, name) {
		return r.step("bindDB", false)
	}
	return r.bind(p, name)
}
func (r *receipt) cert(ctx context.Context, p project, row record, force bool) {
	if !r.step("dnsCheck", dnsOK(ctx, p, row)) {
		return
	}
	args := []string{p.User, p.Domain}
	// Do not silently narrow an existing certificate to its primary name.
	if row.SSL == "yes" && row.Alias != "" {
		for _, alias := range strings.Split(row.Alias, ",") {
			if !validHost(alias) || !dnsOK(ctx, project{Domain: alias}, row) {
				r.step("cert", false)
				return
			}
		}
		args = append(args, row.Alias)
	}
	if !r.step("cert", panelRun(ctx, "add-letsencrypt-domain", args...)) {
		return
	}
	if force && row.Force != "yes" {
		r.step("forceHTTPS", panelRun(ctx, "add-web-domain-ssl-force", p.User, p.Domain))
	}
}
func (r *receipt) wordpress(ctx context.Context, p project, m management, row record) {
	before, e := cli("databases", p.User)
	if e != nil || !phpTemplate.MatchString(row.Backend) {
		r.step("wpInstall", false)
		return
	}
	php := strings.ReplaceAll(strings.TrimPrefix(row.Backend, "PHP-"), "_", ".")
	lang := map[string]string{"ru": "ru_RU", "kk": "kk", "en": "en_US"}[m.Lang]
	if lang == "" {
		lang = "en_US"
	}
	pw := "Cd9" + token()[:26]
	if !r.step("wpInstall", panelRun(ctx, "quick-install-app", "install", p.User, p.Domain, "WordPress", "email="+m.Email, "password="+pw, "username=wpadmin", "site_name="+p.Domain, "install_directory=/", "language="+lang, "php_version="+php, "database_create=true")) {
		return
	}
	r.AdminPassword = pw
	c, e := inventory(p.User, false)
	var added []string
	for _, n := range c.Databases {
		if _, ok := before[n]; !ok {
			added = append(added, n)
		}
	}
	if e != nil || len(added) != 1 {
		r.step("bindDB", false)
		return
	}
	r.bind(p, added[0])
}

// Only used immediately after a successful v-add-web-domain. The worker
// writes the starter tree as the account owner, never as the agent.
func starter(p project, kind string, r *receipt) error {
	f, e := os.CreateTemp("", "starter-*")
	if e != nil {
		return e
	}
	defer dispose(f)
	z := zip.NewWriter(f)
	files := map[string]string{}
	page := "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>" + p.Domain + "</title>"
	switch kind {
	case "blank":
		files["index.html"] = page
	case "html":
		files["index.html"] = page + "<link rel=stylesheet href=style.css><main><h1>" + p.Domain + "</h1><p>CleverDrop</p></main><script src=app.js></script>"
		files["style.css"] = "body{display:grid;min-height:100vh;place-items:center;margin:0;background:#11203b;color:white;font:1.2rem system-ui}p{color:#7dd3fc}"
		files["app.js"] = "document.querySelector('main').animate([{opacity:0},{opacity:1}],500)"
	case "php":
		if !database.MatchString(r.DB) || r.Password == "" {
			return invalid
		}
		files["index.php"] = "<?php require __DIR__.'/database.php'; ?>" + page + "<h1>" + p.Domain + "</h1><p>PHP + MariaDB</p>"
		files["database.php"] = "<?php\n$db=new PDO('mysql:host=localhost;dbname=" + r.DB + ";charset=utf8mb4','" + r.Login + "','" + r.Password + "',[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);\n"
	default:
		return invalid
	}
	for n, s := range files {
		w, e := z.Create("public_html/" + n)
		if e != nil {
			return e
		}
		if _, e = io.WriteString(w, s); e != nil {
			return e
		}
	}
	if e = z.Close(); e != nil {
		return e
	}
	if _, e = f.Seek(0, 0); e != nil {
		return e
	}
	return invoke(p, "write", f, io.Discard)
}
func manage(w http.ResponseWriter, req *http.Request, c catalog, p project) {
	reject := func() { http.Error(w, "operation unavailable", 403) }
	var m management
	if p.Demo || req.Method != "POST" || json.NewDecoder(http.MaxBytesReader(w, req.Body, 4096)).Decode(&m) != nil {
		reject()
		return
	}
	ctx, cancel := context.WithTimeout(req.Context(), 260*time.Second)
	defer cancel()
	r := receipt{Domain: p.Domain}
	if m.Action == "address" || m.Action == "create" {
		users, err := cli("user", p.User)
		if err != nil || users[p.User].Role != "user" || users[p.User].Suspended != "no" {
			reject()
			return
		}
	}
	if m.Action == "address" {
		r.IP = assignedIP(p.User)
		answer(w, r)
		return
	}
	if m.Action == "create" {
		if !validHost(p.Domain) || slices.Contains(c.Sites, p.Domain) || !slices.Contains([]string{"blank", "html", "php", "wp"}, m.Kind) || m.Kind == "wp" && !emailPattern.MatchString(m.Email) {
			reject()
			return
		}
		if _, err := os.Lstat("/home/" + p.User + "/web/" + p.Domain); !os.IsNotExist(err) {
			reject()
			return
		}
		if !r.step("create", panelRun(ctx, "add-web-domain", p.User, p.Domain, "", "yes", "none")) {
			answer(w, r)
			return
		}
		row, e := webRecord(p)
		if _, err := os.Lstat(p.dir()); err == nil {
			if os.Rename(p.dir(), p.dir()+".retired-"+token()) != nil {
				r.step("domainCheck", false)
				answer(w, r)
				return
			}
		}
		if e != nil || p.store("binding", nil) != nil {
			r.step("domainCheck", false)
			answer(w, r)
			return
		}
		if m.SSL {
			r.cert(ctx, p, row, m.Force)
		}
		if m.Kind == "wp" {
			r.wordpress(ctx, p, m, row)
		} else {
			ok := true
			if m.Database || m.Kind == "php" {
				ok = r.addDB(ctx, p)
			}
			if ok || m.Kind != "php" {
				r.step("starter", starter(p, m.Kind, &r) == nil)
			}
		}
	} else {
		if !slices.Contains(c.Sites, p.Domain) {
			reject()
			return
		}
		row, e := webRecord(p)
		if e != nil {
			reject()
			return
		}
		switch m.Action {
		case "settings":
			row.Force = forceStatus(ctx, p)
			r.IP = row.IP
			r.DNS = dnsOK(ctx, p, row)

			r.SSL = row.SSL == "yes"
			r.Force = row.Force == "yes"
			r.Health = probeSite(p, "", invalid)
		case "cert":
			if row.SSL == "yes" {
				reject()
				return
			}
			row.Force = forceStatus(ctx, p)
			r.cert(ctx, p, row, m.Force)
		case "redirect":
			if row.SSL != "yes" {
				reject()
				return
			}
			command := "delete-web-domain-ssl-force"
			if m.Force {
				command = "add-web-domain-ssl-force"
			}
			r.step("forceHTTPS", panelRun(ctx, command, p.User, p.Domain))
		case "cache":
			r.step("clearCache", panelRun(ctx, "purge-nginx-cache", p.User, p.Domain, "no"))
		case "newDB", "aiNewDB":
			bound, err := p.binding()
			if err != nil || bound != "" || detectedDB(p, c) != "" {
				reject()
				return
			}
			if m.Action == "aiNewDB" {
				paths := strings.NewReader("[\"database.php\"]")
				if invoke(p, "ai-db-check", paths, io.Discard) != nil {
					reject()
					return
				}
				if r.addDB(ctx, p) {
					config, _ := json.Marshal(r)
					r.step("aiDatabaseConfig", invoke(p, "ai-db-config", bytes.NewReader(config), io.Discard) == nil)
				}
				r.Password = ""
			} else {
				r.addDB(ctx, p)
			}
		default:
			reject()
			return
		}
	}
	answer(w, r)
}
