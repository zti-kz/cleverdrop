package main

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"time"
)

const projectLimit = 512 << 20
const wireLimit = 530 << 20
const fileLimit = 50000

var tooBig = errors.New("project limit")
var wrongSite = errors.New("different project domain")
var dbError = errors.New("database unavailable")

type manifest struct {
	originalSQL []byte
	Sizes       map[string]int64
	Hashes      site
	Size        int64
	Prefix      string
}

func (m *manifest) add(n string, r io.Reader, out io.Writer) error {
	if !safe(n) {
		return errors.New("unsupported archive path")
	}
	if len(m.Hashes) >= fileLimit {
		return tooBig
	}
	if _, ok := m.Hashes[n]; ok {
		return invalid
	}
	h := sha256.New()
	written, e := io.Copy(io.MultiWriter(h, out), io.LimitReader(r, projectLimit-m.Size+1))
	if e != nil {
		return e
	}
	if m.Sizes == nil {
		m.Sizes = map[string]int64{}
	}
	m.Sizes[n] = written
	m.Size += written
	if m.Size > projectLimit {
		return tooBig
	}
	m.Hashes[n] = h.Sum(nil)
	return nil
}
func inspect(f *os.File, index bool, dest string) (manifest, []byte, error) {
	return inspectArchive(f, index, dest, true)
}
func inspectArchive(f *os.File, index bool, dest string, collectSQL bool) (manifest, []byte, error) {
	m := manifest{Hashes: site{}}
	st, e := f.Stat()
	if e != nil || st.Size() > wireLimit {
		return m, nil, tooBig
	}
	maxSQL := sqlLimit()
	if dest != "" {
		maxSQL = projectLimit
	} // Worker extracts only website files from an agent-validated archive.
	z, e := zip.NewReader(f, st.Size())
	if e != nil {
		return m, nil, invalid
	}
	if len(z.File) > fileLimit+3 {
		return m, nil, tooBig
	}
	prefix := container(z)
	m.Prefix = prefix
	wrapped := false
	for _, item := range z.File {
		if strings.HasPrefix(strings.TrimPrefix(item.Name, prefix), "public_html/") {
			wrapped = true
		}
	}
	var sql bytes.Buffer
	gotIndex := false
	for _, item := range z.File {
		raw := item.Name
		if raw == prefix && prefix != "" {
			continue
		}
		n := strings.TrimSuffix(strings.TrimPrefix(raw, prefix), "/")
		if !safe(n) {
			return m, nil, invalid
		}
		if item.FileInfo().IsDir() {
			continue
		}
		if !item.Mode().IsRegular() {
			return m, nil, invalid
		}
		if n == note || n == changeNote {
			continue
		}
		if !wrapped && n != dumpName {
			n = "public_html/" + n
		}
		if n != dumpName && !strings.HasPrefix(n, "public_html/") {
			return m, nil, invalid
		}
		if item.UncompressedSize64 > uint64(projectLimit-m.Size) || n == dumpName && item.UncompressedSize64 > uint64(maxSQL) {
			return m, nil, tooBig
		}
		if n == "public_html/index.html" || n == "public_html/index.php" || n == "public_html/index.htm" {
			gotIndex = gotIndex || item.UncompressedSize64 > 0
		}
		r, e := item.Open()
		if e != nil {
			return m, nil, invalid
		}
		var target io.Writer = io.Discard
		var file *os.File
		if n == dumpName {
			if dest == "" && collectSQL {
				target = &sql
			}
		} else if dest != "" {
			path := filepath.Join(dest, strings.TrimPrefix(n, "public_html/"))
			if e = os.MkdirAll(filepath.Dir(path), 0755); e == nil {
				file, e = os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0644)
			}
			if e != nil {
				r.Close()
				return m, nil, e
			}
			target = file
		}
		e = m.add(n, r, target)
		r.Close()
		if file != nil {
			if err := file.Close(); e == nil {
				e = err
			}
		}
		if e != nil {
			return m, nil, e
		}
	}
	if index && !gotIndex {
		return m, nil, invalid
	}
	return m, sql.Bytes(), nil
}
func dispose(f *os.File) { f.Close(); os.Remove(f.Name()) }
func (p project) capture(archive *os.File, stage func(string), compare bool) (manifest, error) {
	var m manifest
	var input io.Reader = bytes.NewReader(nil)
	var sql []byte
	var e error
	if p.DB != "" {
		stage("dumping")
		if compare {
			sql, e = dump(p.DB)
			input = bytes.NewReader(sql)
		} else {
			// Private, unlinked spool. Avoid keeping a full dump in RAM during scan and export.
			f, err := os.CreateTemp(p.dir(), ".sql-")
			if err != nil {
				return m, err
			}
			defer f.Close()
			if err = os.Remove(f.Name()); err != nil {
				return m, err
			}
			e = writeDump(p.DB, f)
			if e == nil {
				_, e = f.Seek(0, 0)
			}
			input = f
		}
		if errors.Is(e, tooBig) {
			return m, tooBig
		}
		if e != nil {
			return m, dbError
		}
	}
	if archive == nil {
		var buf bytes.Buffer
		if e = invoke(p, "scan", input, &buf); e == nil {
			e = json.Unmarshal(buf.Bytes(), &m)
		}
	} else {
		stage("packing")
		if e = invoke(p, "read", input, archive); e == nil {
			stage("verifying")
			m, _, e = inspectArchive(archive, false, "", false)
		}
	}
	m.originalSQL = sql
	return m, e
}
func exportDBZip(out io.Writer, p project) error {
	z := zip.NewWriter(out)
	entry, err := z.Create(note)
	if err != nil {
		return err
	}
	if _, err = io.WriteString(entry, "CleverDrop-Site: "+p.Domain+"\n"); err != nil {
		return err
	}
	entry, err = z.Create(dumpName)
	if err != nil {
		return err
	}
	if err = writeDump(p.DB, entry); err != nil {
		return err
	}
	return z.Close()
}

func (p project) serve(w http.ResponseWriter, r *http.Request, mode string, stage func(string)) {
	q := r.URL.Query()
	fail := func(code int) { http.Error(w, http.StatusText(code), code) }
	report := func(e error) {
		log.Printf("%s %s %s: %v", mode, p.User, p.Domain, e)
		var issue *filenameEncodingError
		if errors.As(e, &issue) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(422)
			json.NewEncoder(w).Encode(map[string]string{"code": "filenameEncoding", "folder": filepath.Join("public_html", issue.Folder)})
			return
		}
		switch {
		case errors.Is(e, tooBig):
			fail(413)
		case errors.Is(e, dbError):
			fail(424)
		default:
			fail(422)
		}
	}
	if e := os.MkdirAll(p.dir(), 0700); e != nil {
		fail(500)
		return
	}
	var backup *os.File
	var e error
	dbZIP := q.Get("dbzip") == "yes"
	if dbZIP && (p.DB == "" || (q.Get("version") != "" && mode != "export") || (mode != "export" && mode != "check" && mode != "publish" && mode != "state" && mode != "checkpoint") || (mode == "publish" && (q.Get("scope") != "database" || q.Get("sql") != "yes"))) {
		fail(412)
		return
	}
	dbBackups := filepath.Join(p.dir(), "database-backups")
	if dbZIP && mode == "state" {
		versions, err := historyAt(dbBackups)
		if err != nil {
			fail(500)
			return
		}
		versions = slices.DeleteFunc(versions, func(v version) bool { return v.DB != p.DB })
		answer(w, versions)
		return
	}
	if dbZIP && mode == "export" && q.Get("version") != "" {
		versions, err := historyAt(dbBackups)
		if err != nil {
			fail(500)
			return
		}
		id := q.Get("version")
		if !slices.ContainsFunc(versions, func(v version) bool { return v.ID == id && v.DB == p.DB }) {
			fail(404)
			return
		}
		file, err := os.Open(filepath.Join(dbBackups, id+".zip"))
		if err != nil {
			fail(404)
			return
		}
		defer file.Close()
		w.Header().Set("Content-Type", "application/zip")
		w.Header().Set("Content-Disposition", "attachment; filename="+p.Domain+"-database.zip")
		io.Copy(w, file)
		return
	}
	merge := !dbZIP && q.Get("merge") == "yes" && q.Get("version") == "" && (mode == "check" || mode == "publish")
	if mode == "publish" || mode == "export" || mode == "checkpoint" || merge {
		backup, e = os.CreateTemp(p.dir(), ".snapshot-")
		if e != nil {
			fail(507)
			return
		}
		defer dispose(backup)
	}
	var baseline *siteHealth
	if !dbZIP && mode == "publish" && q.Get("version") == "" {
		baseline = probeSite(p, "", invalid)
	}
	var old manifest
	if dbZIP && (mode == "export" || mode == "checkpoint") {
		stage("dumping")
		e = exportDBZip(backup, p)
		if e != nil && !errors.Is(e, tooBig) {
			e = dbError
		}
	} else if dbZIP {
		stage("dumping")
		if q.Get("db") != p.DB {
			fail(409)
			return
		}
		old.Hashes = site{}
		var sql []byte
		sql, e = dump(p.DB)
		if e != nil && !errors.Is(e, tooBig) {
			e = dbError
		}
		if e == nil {
			old.originalSQL = sql
			e = old.add(dumpName, bytes.NewReader(sql), io.Discard)
		}
		if e == nil && backup != nil {
			z := zip.NewWriter(backup)
			var target io.Writer
			target, e = z.Create(dumpName)
			if e == nil {
				_, e = target.Write(sql)
			}
			if closeErr := z.Close(); e == nil {
				e = closeErr
			}
		}
	} else {
		old, e = p.capture(backup, stage, mode == "check")
	}
	if e != nil {
		report(e)
		return
	}
	if mode == "export" {
		if _, e = backup.Seek(0, 0); e != nil {
			fail(500)
			return
		}
		st, e := backup.Stat()
		if e != nil {
			fail(500)
			return
		}
		w.Header().Set("Content-Disposition", "attachment; filename="+p.Domain+".zip")
		w.Header().Set("Content-Type", "application/zip")
		w.Header().Set("Content-Length", strconv.FormatInt(st.Size(), 10))
		io.Copy(w, backup)
		return
	}
	hist, e := p.history()
	if e != nil {
		fail(500)
		return
	}
	rev := revision(old.Hashes, p.DB)
	if mode == "state" {
		answer(w, map[string]any{"rev": rev, "db": p.DB, "history": hist, "files": len(old.Hashes), "overview": overview(old.Hashes), "bytes": old.Size})
		return
	}
	if r.Method != "POST" || q.Get("rev") != rev && !(dbZIP && (mode == "check" || mode == "checkpoint") && q.Get("rev") == "") {
		fail(409)
		return
	}
	if mode == "checkpoint" {
		label, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 512))
		name := strings.TrimSpace(string(label))
		if err != nil || name == "" || len([]rune(name)) > 80 || strings.ContainsAny(name, "\r\n") {
			fail(400)
			return
		}
		id := time.Now().UTC().Format("20060102T150405.000000000") + "-" + p.DB
		if dbZIP {
			if q.Get("db") != p.DB {
				fail(409)
				return
			}
			if os.MkdirAll(dbBackups, 0700) != nil || backup.Sync() != nil {
				fail(507)
				return
			}
			target := filepath.Join(dbBackups, id)
			if os.WriteFile(target+".label", []byte(name), 0600) != nil {
				fail(507)
				return
			}
			if os.Rename(backup.Name(), target+".zip") != nil {
				os.Remove(target + ".label")
				fail(507)
				return
			}
			pruneDatabaseBackups(dbBackups)
			answer(w, true)
			return
		}
		if backup.Sync() != nil || p.store(id+".label", []byte(name)) != nil || os.Rename(backup.Name(), filepath.Join(p.dir(), id+".zip")) != nil {
			os.Remove(filepath.Join(p.dir(), id+".label"))
			fail(507)
			return
		}
		p.prune(hist)
		answer(w, true)
		return
	}
	withDB := q.Get("sql") == "yes"
	var file *os.File
	if id := q.Get("version"); id != "" {
		i := slices.IndexFunc(hist, func(v version) bool { return v.ID == id })
		if i < 0 || withDB && hist[i].DB != p.DB {
			fail(409)
			return
		}
		file, e = os.Open(filepath.Join(p.dir(), id+".zip"))
		if e != nil {
			fail(404)
			return
		}
		defer file.Close()
	} else {
		file, e = os.CreateTemp(p.dir(), ".upload-")
		if e != nil {
			fail(507)
			return
		}
		defer dispose(file)
		if _, e = io.Copy(file, http.MaxBytesReader(w, r.Body, wireLimit)); e != nil {
			fail(413)
			return
		}
	}
	next, sql, e := inspect(file, q.Get("version") == "" && !merge && !dbZIP, "")
	var summary string
	if e == nil && q.Get("version") == "" {
		summary, e = projectNotes(file, p.Domain)
		if e == wrongSite {
			fail(421)
			return
		}
	}
	if e == nil && merge {
		combined, err := overlay(backup, file, next)
		if err != nil {
			report(err)
			return
		}
		defer dispose(combined)
		file = combined
		next, sql, e = inspect(file, true, "")
	}
	if e != nil {
		if errors.Is(e, tooBig) {
			fail(413)
		} else {
			fail(400)
		}
		return
	}
	if dbZIP {
		if len(sql) == 0 {
			fail(412)
			return
		}
		next.Hashes = databaseOnly(old.Hashes, next.Hashes)
		next.Size = int64(len(sql))
	}
	info := reviewInfo(next.Hashes, next.Size, next.Prefix)
	var database *dumpReview
	if mode == "check" && p.DB != "" && len(sql) > 0 {
		database = compareDumps(old.originalSQL, sql)
		if q.Get("version") == "" || slices.ContainsFunc(hist, func(v version) bool { return v.ID == q.Get("version") && v.DB == p.DB }) {
			database.targets(old.Hashes, next.Hashes, p.DB)
		}
	}
	if withDB && (len(sql) == 0 || p.DB == "") {
		fail(412)
		return
	}
	onlyDB := q.Get("scope") == "database"
	if onlyDB {
		if !withDB {
			fail(412)
			return
		}
		next.Hashes = databaseOnly(old.Hashes, next.Hashes)
	}
	if !withDB {
		delete(next.Hashes, dumpName)
		if p.DB != "" {
			next.Hashes[dumpName] = old.Hashes[dumpName]
		}
	}
	diff := changes(old.Hashes, next.Hashes)
	digest := revision(next.Hashes, p.DB)
	var ranges map[string]lineSpan
	if mode == "check" && len(diff["~"]) > 0 && !onlyDB {
		ranges = spans(p, file)
	}
	var lint lintReport
	var health *siteHealth
	if q.Get("version") == "" {
		lint = lintChanges(p, file, diff)
		if mode == "publish" && len(lint.Failed) > 0 {
			fail(422)
			return
		}
	}
	if mode == "publish" {
		if q.Get("digest") != digest || len(diff) == 0 {
			fail(409)
			return
		}
		id := time.Now().UTC().Format("20060102T150405.000000000") + "-" + p.DB + ".zip"
		destination := p.dir()
		if dbZIP {
			destination = filepath.Join(destination, "database-backups")
			if os.MkdirAll(destination, 0700) != nil {
				fail(507)
				return
			}
		}
		if backup.Sync() != nil || os.Rename(backup.Name(), filepath.Join(destination, id)) != nil {
			fail(507)
			return
		}
		if dbZIP {
			pruneDatabaseBackups(dbBackups)
			if e = deployDatabase(p.DB, sql, func() error { return nil }); e != nil {
				log.Printf("database deploy %s %T", p.Domain, e)
				fail(424)
				return
			}
			answer(w, map[string]bool{"ok": true})
			return
		}
		before, logErr := errorTail(p)
		rollback := errors.New("automatic rollback")
		publish := func() error {
			if !onlyDB {
				if err := invoke(p, "write", file, io.Discard); err != nil {
					return err
				}
			}
			p.clearCache()
			health = probeSite(p, before, logErr)
			if !failedRelease(baseline, health) {
				return nil
			}
			time.Sleep(time.Second)
			retry := probeSite(p, before, logErr)
			if !failedRelease(baseline, retry) {
				health = retry
				return nil
			}
			// The MariaDB swap retains the original tables until this callback returns.
			if !onlyDB {
				if _, err := backup.Seek(0, 0); err != nil || invoke(p, "write", backup, io.Discard) != nil {
					health.RollbackFailed = true
				}
			}
			p.clearCache()
			return rollback
		}
		if withDB && !bytes.Equal(old.Hashes[dumpName], next.Hashes[dumpName]) {
			e = deployDatabase(p.DB, sql, publish)
			if e != nil && !errors.Is(e, rollback) {
				log.Printf("database deploy %s %T", p.Domain, e)
				fail(424)
				return
			}
		} else if e = publish(); e != nil && !errors.Is(e, rollback) {
			report(e)
			return
		}
		p.prune(hist)
		if errors.Is(e, rollback) {
			health.RolledBack = !health.RollbackFailed
		}
		log.Print("published ", p.User, " ", p.Domain, " sql=", withDB)
	}
	answer(w, map[string]any{"rev": rev, "summary": summary, "fileDetails": fileSummary(diff, old, next, ranges), "diff": diff, "digest": digest, "sql": len(sql) > 0, "database": database, "review": info, "lint": lint, "health": health})
}

func pruneDatabaseBackups(dir string) {
	versions, err := historyAt(dir)
	if err == nil {
		pruneVersions(dir, versions)
	}
}

func pruneVersions(dir string, versions []version) {
	manual, automatic := 0, 0
	for _, v := range versions {
		remove := false
		if v.Label != "" {
			manual++
			remove = manual > 3
		} else {
			automatic++
			remove = automatic > 2
		}
		if remove {
			os.Remove(filepath.Join(dir, v.ID+".zip"))
			os.Remove(filepath.Join(dir, v.ID+".label"))
		}
	}
}
func (p project) prune(_ []version) {
	versions, err := p.history()
	if err == nil {
		pruneVersions(p.dir(), versions)
	}
}

func (p project) clearCache() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	panelRun(ctx, "purge-nginx-cache", p.User, p.Domain, "no")
}
