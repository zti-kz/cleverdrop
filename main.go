package main

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net"
	"net/http"
	"net/http/httputil"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"
)

//go:embed web
var assets embed.FS

const sock = "/run/cleverdrop/agent.sock"

func token() string { var b [32]byte; rand.Read(b[:]); return hex.EncodeToString(b[:]) }

type session struct {
	user  string
	until time.Time
}
type server struct {
	mu       sync.Mutex
	lanes    [8]sync.Mutex
	jobs     sync.Map
	demo     bool
	key      []byte
	sessions map[string]session
}

func cookie(w http.ResponseWriter, k, v string, life int) {
	http.SetCookie(w, &http.Cookie{Name: "__Host-cd" + k, Value: v, Path: "/", HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode, MaxAge: life})
}
func value(r *http.Request, k string) string {
	if c, e := r.Cookie("__Host-cd" + k); e == nil {
		return c.Value
	}
	return ""
}
func answer(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(v)
}
func (s *server) api(w http.ResponseWriter, r *http.Request) {
	s.mu.Lock()
	locked := true
	defer func() {
		if locked {
			s.mu.Unlock()
		}
	}()
	w.Header().Set("Cache-Control", "no-store")
	fail := func(code int) { http.Error(w, http.StatusText(code), code) }
	mode := strings.TrimPrefix(r.URL.Path, "/api/")
	q := r.URL.Query()
	post := r.Method == "POST"
	if post && (r.Header.Get("X-CleverDrop") != "1" || (!s.demo && r.Header.Get("Origin") != "https://"+os.Getenv("CD_HOST"))) {
		fail(403)
		return
	}
	if !post && r.Method != "GET" {
		fail(405)
		return
	}
	user := "student"
	if !s.demo {
		now := time.Now()
		for k, t := range s.sessions {
			if now.After(t.until) {
				delete(s.sessions, k)
			}
		}
		sid := value(r, "sid")
		switch mode {
		case "login", "probe":
			if mode == "probe" && !post {
				fail(405)
				return
			}
			w.Header().Set("Referrer-Policy", "strict-origin")
			if len(s.sessions) > 4096 {
				fail(429)
				return
			}
			nonce := token()
			s.sessions[nonce] = session{"", now.Add(5 * time.Minute)}
			cookie(w, "state", nonce, 300)
			endpoint := "https://" + os.Getenv("CD_PANEL") + "/cleverdrop/?state=" + nonce
			if mode == "probe" {
				answer(w, map[string]string{"url": endpoint + "&probe=1"})
				return
			}
			http.Redirect(w, r, endpoint+"&modal=1", 303)
			return
		case "auth":
			nonce := value(r, "state")
			u := r.Header.Get("X-CD-User")
			entry, ok := s.sessions[nonce]
			mac := hmac.New(sha256.New, s.key)
			io.WriteString(mac, nonce+"."+u)
			if !post || !ok || entry.user != "" || !account.MatchString(u) || !hmac.Equal([]byte(hex.EncodeToString(mac.Sum(nil))), []byte(r.Header.Get("X-CD-Signature"))) {
				fail(401)
				return
			}
			delete(s.sessions, nonce)
			delete(s.sessions, sid)
			id := token()
			s.sessions[id] = session{u, now.Add(20 * time.Minute)}
			cookie(w, "sid", id, 1200)
			cookie(w, "state", "", -1)
			answer(w, true)
			return
		case "logout":
			if !post {
				fail(405)
				return
			}
			closeTerminal(value(r, "sid"))
			delete(s.sessions, sid)
			cookie(w, "sid", "", -1)
			answer(w, true)
			return
		}
		user = s.sessions[sid].user
		if user == "" {
			fail(401)
			return
		}
	}
	if mode == "releases" && !post {
		const path = "/opt/cleverdrop-panel/releases.json"
		cached, err := os.Open(path)
		if err != nil {
			fail(503)
			return
		}
		defer cached.Close()
		st, err := cached.Stat()
		if err != nil {
			fail(503)
			return
		}
		var notes map[string]string
		if json.NewDecoder(io.LimitReader(cached, 16<<20)).Decode(&notes) != nil || len(notes) == 0 {
			fail(503)
			return
		}
		answer(w, map[string]any{"notes": notes, "checked": st.ModTime().UTC(), "fresh": time.Since(st.ModTime()) < 2*time.Hour})
		return
	}
	if mode == "ai-key" || mode == "ai-edit" || mode == "ai-maintenance" {
		fail(410)
		return
	}
	actor := user
	if q.Get("owner") != "" {
		user = q.Get("owner")
	}
	lane := &s.lanes[sha256.Sum256([]byte(user))[0]%8]
	s.mu.Unlock()
	locked = false
	// Read progress outside the project lock held by the export.
	job := r.Header.Get("X-CD-Job")
	key := [4]string{value(r, "sid"), actor, user, job}
	if mode == "progress" {
		stage, _ := s.jobs.Load(key)
		answer(w, stage)
		return
	}
	reportStage := func(string) {}
	if (mode == "export" || mode == "ai-edit") && len(job) == 36 {
		if _, busy := s.jobs.LoadOrStore(key, "preparing"); busy {
			fail(409)
			return
		}
		defer s.jobs.Delete(key)
		reportStage = func(stage string) { s.jobs.Store(key, stage) }
	}
	var users []string
	var contact string
	if actor != user || mode == "ai-key" || mode == "terminal" || mode == "ai-maintenance" || mode == "ai-edit" || mode == "maintenance" || mode == "panel-log" || mode == "refresh-releases" || mode == "course" || mode == "sites" || mode == "files" || mode == "database" {
		if s.demo && user != actor {
			fail(403)
			return
		}
		if !s.demo {
			var err error
			users, contact, err = allowed(actor, user, mode == "sites" || mode == "panel-log" || mode == "maintenance" || mode == "ai-maintenance" || mode == "terminal" || mode == "refresh-releases")
			if err != nil {
				fail(403)
				return
			}
		}
	}
	if mode == "panel-log" || mode == "maintenance" || mode == "ai-maintenance" || mode == "terminal" || mode == "refresh-releases" {
		if (post && mode == "panel-log") || s.demo || actor != user || actor != os.Getenv("CD_ADMIN") || len(users) == 0 {
			fail(403)
			return
		}
		if mode == "refresh-releases" {
			if !post {
				fail(405)
				return
			}
			if err := refreshReleases(r.Context()); err != nil {
				fail(503)
				return
			}
			answer(w, true)
			return
		}
		if mode == "terminal" {
			if !post {
				fail(405)
				return
			}
			sid := value(r, "sid")
			s.mu.Lock()
			current, ok := s.sessions[sid]
			if ok && current.user == actor && time.Until(current.until) > 0 && time.Until(current.until) < 10*time.Minute {
				s.sessions[sid] = session{actor, time.Now().Add(20 * time.Minute)}
				cookie(w, "sid", sid, 1200)
			}
			s.mu.Unlock()
			if !ok || current.user != actor || time.Until(current.until) <= 0 {
				closeTerminal(sid)
				fail(401)
				return
			}
			terminalRequest(w, r, sid)
			return
		}
		if mode == "ai-maintenance" {
			if !post {
				fail(405)
				return
			}
			aiMaintenance(w, r, actor)
			return
		}
		if mode == "maintenance" {
			maintenance(w, r)
			return
		}
		events, err := panelEvents(r.Context())
		if err != nil {
			fail(503)
			return
		}
		answer(w, events)
		return
	}
	if !s.demo && os.Getenv("CD_ADMIN") != "" && (post || mode == "export") {
		hold, err := holdProject()
		if err != nil {
			fail(409)
			return
		}
		defer hold.Close()
	}
	adminAI := actor != "" && actor == os.Getenv("CD_ADMIN")
	if mode == "ai-key" {
		if s.demo || !adminAI {
			fail(403)
			return
		}
		aiKey(w, r, actor)
		return
	}
	lane.Lock()
	defer lane.Unlock()
	if mode == "course" {
		course(w, r, user, contact, s.demo)
		return
	}
	c, e := inventory(user, s.demo)
	if e != nil {
		fail(403)
		return
	}
	if mode == "sites" {
		if actor == user {
			c.Users = users
			if len(users) > 0 {
				c.SiteIndex = adminIndex(c)
			}
		}
		if !s.demo && actor == user && actor == os.Getenv("CD_ADMIN") && len(users) > 0 && os.Getenv("CD_PANEL") != "" {
			c.PanelManage = "https://" + os.Getenv("CD_PANEL") + "/cleverdrop-admin/index.php"
		}
		var renewal *renewalReport
		if c.PanelManage != "" {
			renewal = readRenewal()
		}
		c.SwitchFiles = actor != user
		c.CanUseAI = false
		answer(w, struct {
			catalog
			ContactName string
			Renewal     *renewalReport `json:",omitempty"`
		}{c, contact, renewal})
		return
	}
	name := q.Get("site")
	if mode == "manage" {
		manage(w, r, c, project{user, name, "", s.demo})
		return
	}
	if !slices.Contains(c.Sites, name) {
		fail(403)
		return
	}
	if mode == "files" || mode == "database" {
		if !post || s.demo || os.Getenv("CD_PANEL") == "" || len(s.key) == 0 {
			fail(403)
			return
		}
		extra := ""
		suffix := ""
		if mode == "database" {
			bound, err := (project{user, name, "", false}).binding()
			if err != nil || bound == "" || bound != q.Get("db") || !slices.Contains(c.Databases, bound) || databaseURL(bound) == "" {
				fail(403)
				return
			}
			if _, err = os.Stat("/usr/share/phpmyadmin/hestia-sso.php"); err != nil {
				answer(w, databaseURL(bound))
				return
			}
			extra = ":" + bound
			suffix = "&database=" + bound
		}
		expires := time.Now().Unix() + 30
		id := token()
		mac := hmac.New(sha256.New, s.key)
		fmt.Fprintf(mac, "files:%s:%s:%d:%s:%s", actor, user, expires, id, name+extra)
		answer(w, fmt.Sprintf("https://%s/cleverdrop/?files=%s&actor=%s&expires=%d&id=%s&site=%s&sig=%x", os.Getenv("CD_PANEL"), user, actor, expires, id, name, mac.Sum(nil))+suffix)
		return
	}
	p := project{user, name, "", s.demo}
	if mode == "ai-edit" {
		if s.demo || !adminAI || !post {
			fail(403)
			return
		}
		log.Printf("ai proposal actor=%q owner=%q site=%q", actor, user, name)
		aiEdit(w, r, p, actor, reportStage)
		return
	}
	if mode == "logs" && !post && !s.demo {
		lines, err := errorTail(p)
		if err != nil {
			fail(503)
			return
		}
		answer(w, map[string]string{"lines": lines})
		return
	}
	if mode == "delete-version" && post && !s.demo {
		versions, err := p.history()
		if err != nil {
			fail(500)
			return
		}
		id := q.Get("id")
		if !slices.ContainsFunc(versions, func(v version) bool { return v.ID == id }) {
			fail(404)
			return
		}
		if os.Remove(filepath.Join(p.dir(), id+".zip")) != nil {
			fail(500)
			return
		}
		os.Remove(filepath.Join(p.dir(), id+".label"))
		answer(w, true)
		return
	}
	db, e := p.binding()
	if e != nil {
		fail(500)
		return
	}
	detected, conflict := "", ""
	if mode == "identify" && post && !s.demo {
		if db != "" {
			if actual := detectedDB(p, c); actual != "" && actual != db {
				conflict = actual
			}
		} else {
			if _, err := os.Stat(filepath.Join(p.dir(), "manual")); os.IsNotExist(err) {
				detected = detectedDB(p, c)
				if detected != "" {
					if err = p.store("binding", []byte(detected)); err != nil {
						fail(500)
						return
					}
					db = detected
				}
			}
		}
		mode = "metadata"
	}
	if mode == "bind" && post {
		db = q.Get("db")
		if db != "" && !slices.Contains(c.Databases, db) {
			fail(403)
			return
		}
		if e = p.store("manual", []byte("yes")); e != nil {
			fail(500)
			return
		}
		if e = p.store("binding", []byte(db)); e != nil {
			fail(500)
			return
		}
		answer(w, true)
		return
	}
	if db != "" && !slices.Contains(c.Databases, db) {
		fail(412)
		return
	}
	p.DB = db
	if mode == "checkpoint" && (s.demo || !post) {
		fail(403)
		return
	}
	if mode != "checkpoint" && mode != "metadata" && mode != "state" && mode != "export" && mode != "publish" && mode != "check" {
		fail(404)
		return
	}
	if mode == "metadata" {
		meta := map[string]string{"db": db, "detected": detected, "conflict": conflict, "sqlMiB": fmt.Sprint(sqlLimit() >> 20)}
		if !s.demo {
			row, err := webRecord(p)
			if err != nil {
				fail(503)
				return
			}
			meta["ssl"] = row.SSL
			meta["backend"] = row.Backend
		}
		answer(w, meta)
		return
	}
	if !s.demo {
		p.serve(w, r, mode, reportStage)
		return
	}
	old, e := p.read()
	if e != nil {
		log.Print("read ", user, " ", name, " ", e)
		fail(500)
		return
	}
	rev := revision(old, db)
	if mode == "export" && !post {
		b, e := download(old)
		if e != nil {
			fail(500)
			return
		}
		w.Header().Set("Content-Disposition", "attachment; filename="+name+".zip")
		w.Header().Set("Content-Type", "application/zip")
		w.Write(b)
		return
	}
	hist, e := p.history()
	if e != nil {
		fail(500)
		return
	}
	if mode == "state" {
		answer(w, map[string]any{"rev": rev, "db": db, "history": hist, "files": len(old), "overview": overview(old)})
		return
	}
	if !post || q.Get("rev") != rev {
		fail(409)
		return
	}
	var next site
	withDB := q.Get("sql") == "yes"
	if id := q.Get("version"); id != "" {
		i := slices.IndexFunc(hist, func(v version) bool { return v.ID == id })
		if i < 0 || withDB && hist[i].DB != db {
			fail(409)
			return
		}
		b, err := os.ReadFile(filepath.Join(p.dir(), id+".zip"))
		if err != nil {
			fail(500)
			return
		}
		next, e = decode(b, false)
	} else {
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, zipLimit))
		if err != nil {
			fail(413)
			return
		}
		if q.Get("merge") == "yes" {
			next, e = decode(b, false)
			if e == nil {
				for n, data := range old {
					if _, exists := next[n]; !exists && n != dumpName {
						next[n] = data
					}
				}
			}
		} else {
			next, e = unpack(b)
		}
	}
	if e != nil {
		fail(400)
		return
	}
	hasSQL := len(next[dumpName]) > 0
	if withDB && (!hasSQL || db == "") {
		fail(412)
		return
	}
	var database *dumpReview
	if mode == "check" && hasSQL && db != "" {
		database = compareDumps(old[dumpName], next[dumpName])
		if q.Get("version") == "" || withDB {
			database.targets(old, next, db)
		}
	}
	if q.Get("scope") == "database" {
		if !withDB {
			fail(412)
			return
		}
		next = databaseOnly(old, next)
	}
	if !withDB {
		delete(next, dumpName)
		if db != "" {
			next[dumpName] = old[dumpName]
		}
	}
	if !valid(next) {
		fail(413)
		return
	}
	diff := changes(old, next)
	digest := revision(next, db)
	if mode == "publish" {
		if q.Get("digest") != digest || len(diff) == 0 {
			fail(409)
			return
		}
		if e = p.apply(old, next); e != nil {
			log.Printf("apply %s %s error %T", user, name, e)
			fail(500)
			return
		}
		log.Print("published ", user, " ", name, " sql=", withDB)
	}
	answer(w, map[string]any{"diff": diff, "digest": digest, "database": database, "sql": hasSQL, "review": reviewInfo(next, 0, "")})
}
func frontend(api http.Handler, host string) http.Handler {
	mux := http.NewServeMux()
	root, _ := fs.Sub(assets, "web")
	mux.Handle("/", http.FileServerFS(root))
	mux.Handle("/api/", api)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != host {
			http.Error(w, "Host", 403)
			return
		}
		connect := "'self'"
		if panel := os.Getenv("CD_PANEL"); panel != "" {
			connect += " https://" + panel
		}
		w.Header().Set("Content-Security-Policy", "connect-src "+connect+"; img-src 'self' blob:; default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
		w.Header().Set("Referrer-Policy", "strict-origin")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		mux.ServeHTTP(w, r)
	})
}

type renewalReport struct {
	Host, Level, Issue string
	Checked, Expires   int64
}

func readRenewal() *renewalReport {
	var report renewalReport
	data, err := os.ReadFile(filepath.Join(stateDir, "panel-renewal.json"))
	if err != nil || json.Unmarshal(data, &report) != nil || report.Host != strings.Split(os.Getenv("CD_PANEL"), ":")[0] || time.Since(time.Unix(report.Checked, 0)) > 3*time.Hour {
		return &renewalReport{Issue: "stale"}
	}
	if report.Level == "" && (report.Issue == "" || report.Issue == "external") {
		return nil
	}
	return &report
}

func main() {
	if len(os.Args) >= 4 && os.Args[1] == "worker" {
		if err := work(os.Args[2], os.Args[3]); err != nil {
			if errors.Is(err, tooBig) {
				os.Exit(2)
			}
			var issue *filenameEncodingError
			if errors.As(err, &issue) {
				json.NewEncoder(os.Stderr).Encode(issue)
				os.Exit(3)
			}
			log.Printf("worker %s: %v", os.Args[2], err)
			os.Exit(1)
		}
		return
	}
	srv := &http.Server{ReadHeaderTimeout: 10 * time.Second, ReadTimeout: 120 * time.Second, WriteTimeout: 360 * time.Second}
	s := &server{sessions: map[string]session{}}
	host := os.Getenv("CD_HOST")
	switch strings.Join(os.Args[1:], " ") {
	case "agent":
		b, e := os.ReadFile("/etc/cleverdrop/key")
		if e != nil || len(b) < 64 || host == "" {
			log.Fatal("agent config")
		}
		s.key = []byte(strings.TrimSpace(string(b)))
		os.Remove(sock)
		l, e := net.Listen("unix", sock)
		if e != nil {
			log.Fatal(e)
		}
		if e = os.Chmod(sock, 0660); e != nil {
			log.Fatal(e)
		}
		srv.Handler = http.HandlerFunc(s.api)
		log.Fatal(srv.Serve(l))
	case "web":
		proxy := &httputil.ReverseProxy{Rewrite: func(r *httputil.ProxyRequest) { r.Out.URL.Scheme = "http"; r.Out.URL.Host = "agent" }, Transport: &http.Transport{DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
			return (&net.Dialer{}).DialContext(ctx, "unix", sock)
		}}}
		srv.Handler = frontend(proxy, host)
		const webSock = "/run/cleverdrop-web/web.sock"
		os.Remove(webSock)
		l, e := net.Listen("unix", webSock)
		if e != nil {
			log.Fatal(e)
		}
		if e = os.Chmod(webSock, 0660); e != nil {
			log.Fatal(e)
		}
		log.Fatal(srv.Serve(l))
	case "":
		s.demo = true
		dir, e := os.MkdirTemp("", "cleverdrop-")
		if e != nil {
			log.Fatal(e)
		}
		stateDir = dir
		srv.Handler = frontend(http.HandlerFunc(s.api), "127.0.0.1:9180")
	default:
		log.Fatal("unknown mode")
	}
	srv.Addr = "127.0.0.1:9180"
	fmt.Println("CleverDrop", srv.Addr)
	log.Fatal(srv.ListenAndServe())
}
