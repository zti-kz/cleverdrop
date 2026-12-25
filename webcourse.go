package main

import (
	"encoding/json"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type courseState struct {
	Completed int
	Score     int
	Passed    string
	Best      int
	BestDate  string
	Attempt   int
}
type courseReply struct {
	courseState
	Name   string
	Demo   bool
	Review []bool
}

// Called under the authenticated account's lane, never the selected site owner's.
func course(w http.ResponseWriter, r *http.Request, actor string, demo bool) {
	fail := func(code int) { http.Error(w, http.StatusText(code), code) }
	if !account.MatchString(actor) {
		fail(403)
		return
	}
	out := courseReply{Demo: demo}
	if !demo {
		users, err := cli("user", actor)
		if err != nil || users[actor].Suspended != "no" {
			fail(403)
			return
		}
		out.Name = strings.TrimSpace(users[actor].Name)
	}
	dir := filepath.Join(stateDir, ".courses", "web-v1")
	if demo {
		dir = filepath.Join(dir, ".demo")
	}
	file := filepath.Join(dir, actor+".json")
	data, err := os.ReadFile(file)
	if err == nil {
		if json.Unmarshal(data, &out.courseState) != nil {
			fail(500)
			return
		}
	} else if !os.IsNotExist(err) {
		fail(500)
		return
	}
	// Keep certificates earned with the first edition.
	if out.Passed != "" && out.BestDate == "" {
		out.Best = out.Score
		out.BestDate = out.Passed
	}
	if r.Method == "GET" {
		answer(w, out)
		return
	}
	var req struct {
		Lesson  int
		Answers string
		Restart bool
		Attempt int
	}
	if json.NewDecoder(io.LimitReader(r.Body, 1024)).Decode(&req) != nil {
		fail(400)
		return
	}
	if req.Attempt != out.Attempt {
		fail(409)
		return
	}
	const key = "1201202101"
	switch {
	case req.Restart:
		if out.Completed != len(key) || req.Lesson != 0 || req.Answers != "" {
			fail(400)
			return
		}
		out.Attempt++
		out.Completed = 0
		out.Score = 0
		out.Passed = ""
	case req.Lesson > 0 && req.Lesson <= len(key) && req.Lesson <= out.Completed+1 && req.Answers == "":
		out.Completed = max(out.Completed, req.Lesson)
	case req.Lesson == 0 && out.Completed == len(key) && len(req.Answers) == len(key) && strings.Trim(req.Answers, "012") == "":
		if out.Passed != "" {
			fail(409)
			return
		}
		out.Score = 0
		for i := range key {
			ok := key[i] == req.Answers[i]
			out.Review = append(out.Review, ok)
			if ok {
				out.Score++
			}
		}
		if out.Score >= 8 {
			out.Passed = time.Now().UTC().Format("2006-01-02")
			if out.Score > out.Best {
				out.Best = out.Score
				out.BestDate = out.Passed
			}
		}
	default:
		fail(400)
		return
	}
	if os.MkdirAll(dir, 0700) != nil {
		fail(500)
		return
	}
	tmp, err := os.CreateTemp(dir, ".progress-")
	if err != nil {
		fail(500)
		return
	}
	defer os.Remove(tmp.Name())
	err = json.NewEncoder(tmp).Encode(out.courseState)
	if tmp.Close() != nil || err != nil || os.Rename(tmp.Name(), file) != nil {
		fail(500)
		return
	}
	answer(w, out)
}
