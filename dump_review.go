package main

import (
	"bytes"
	"maps"
	"regexp"
	"sort"
	"strings"
)

type dumpReview struct {
	Rows       []rowDelta
	Only, Both string
	Changed    bool
	Tables     []string
	Videos     []videoChange
}
type videoChange struct{ Table, ID, Removed string }

var insertHeader = regexp.MustCompile("^INSERT INTO \x60([a-zA-Z0-9_]{1,64})\x60 VALUES ")
var videoRow = regexp.MustCompile("^\\(([0-9]{1,20}),'widget_media_video','")
var singleVideo = regexp.MustCompile("^a:2:\\{i:([0-9]{1,10});a:")

type dumpTable struct {
	inserts [][]byte
	id      string
	value   []byte
}

// Recognize only standard single-line extended INSERTs. Skip quoted values
// so a string containing a tuple cannot impersonate a WordPress option.
func scanVideos(t *dumpTable, line []byte) {
	for i := 0; i < len(line); i++ {
		if line[i] == '(' && (i == 0 || line[i-1] == ',') {
			if match := videoRow.FindSubmatch(line[i:]); match != nil {
				if t.id != "" {
					t.id = "?"
					return
				}
				t.id = string(match[1])
				i += len(match[0]) - 1
			}
		}
		if line[i] != '\'' {
			continue
		}
		start := i + 1
		for i++; i < len(line); i++ {
			if line[i] == '\\' {
				i++
				continue
			}
			if line[i] != '\'' {
				continue
			}
			if i+1 < len(line) && line[i+1] == '\'' {
				i++
				continue
			}
			if t.id != "" && t.value == nil {
				if i-start > 1<<20 {
					t.id = "?"
					return
				}
				t.value = bytes.ReplaceAll(line[start:i], []byte("\\\""), []byte("\""))
			}
			break
		}
	}
}

func dumpTables(sql []byte) map[string]*dumpTable {
	tables := map[string]*dumpTable{}
	for len(sql) > 0 {
		var line []byte
		line, sql, _ = bytes.Cut(sql, []byte("\n"))
		m := insertHeader.FindSubmatch(line)
		if m == nil {
			continue
		}
		name := string(m[1])
		t := tables[name]
		if t == nil {
			if len(tables) >= 2048 {
				return nil
			}
			t = &dumpTable{}
			tables[name] = t
		}
		if len(t.inserts) >= 10000 {
			return nil
		}
		t.inserts = append(t.inserts, line)
		if strings.HasSuffix(name, "_options") && bytes.Contains(line, []byte("widget_media_video")) {
			scanVideos(t, line[len(m[0]):])
		}
	}
	return tables
}

func sameInserts(a, b *dumpTable) bool {
	if b == nil || len(a.inserts) != len(b.inserts) {
		return false
	}
	for i, line := range a.inserts {
		if !bytes.Equal(line, b.inserts[i]) {
			return false
		}
	}
	return true
}

func compareDumps(before, after []byte) *dumpReview {
	r := &dumpReview{Changed: !bytes.Equal(before, after)}
	if !r.Changed {
		return r
	}
	a, b := dumpTables(before), dumpTables(after)
	if a == nil || b == nil {
		return r
	}
	for name, t := range a {
		u := b[name]
		if sameInserts(t, u) {
			continue
		}
		r.Tables = append(r.Tables, name)
		if u == nil || t.id == "" || t.id == "?" || t.id != u.id || t.value == nil || u.value == nil || bytes.Equal(t.value, u.value) || len(r.Videos) >= 10 {
			continue
		}
		v := videoChange{Table: name, ID: t.id}
		if m := singleVideo.FindSubmatch(t.value); m != nil && string(u.value) == "a:1:{s:12:\"_multiwidget\";i:1;}" {
			v.Removed = "media_video-" + string(m[1])
		}
		r.Videos = append(r.Videos, v)
	}
	for name := range b {
		if a[name] == nil {
			r.Tables = append(r.Tables, name)
		}
	}
	sort.Strings(r.Tables)
	if len(r.Tables) > 12 {
		r.Tables = r.Tables[:12]
	}
	r.Rows = rowChanges(r.Tables, a, b)
	return r
}

func databaseOnly(old, next site) site {
	target := maps.Clone(old)
	target[dumpName] = next[dumpName]
	return target
}

func (r *dumpReview) targets(old, next site, db string) {
	if r.Changed {
		r.Only = revision(databaseOnly(old, next), db)
		r.Both = revision(next, db)
	}
}
