//go:build linux

package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/creack/pty"
)

var terminalUser = regexp.MustCompile("^[A-Za-z_][A-Za-z0-9_-]{0,31}$")
var terminals sync.Map

type sshTerminal struct {
	mutex    sync.Mutex
	data     []byte
	input    chan string
	cancel   context.CancelFunc
	done     bool
	activity time.Time
}

func closeTerminal(sid string) {
	if value, ok := terminals.LoadAndDelete(sid); ok {
		value.(*sshTerminal).cancel()
	}
}

func localKnownHosts() (*os.File, error) {
	f, err := os.CreateTemp("", "cleverdrop-known-hosts-")
	if err != nil {
		return nil, err
	}
	ok := false
	defer func() {
		if !ok {
			dispose(f)
		}
	}()
	for _, kind := range []string{"ed25519", "ecdsa", "rsa"} {
		b, e := os.ReadFile("/etc/ssh/ssh_host_" + kind + "_key.pub")
		fields := strings.Fields(string(b))
		if e != nil || len(fields) < 2 {
			continue
		}
		if _, err = f.WriteString("127.0.0.1 " + fields[0] + " " + fields[1] + "\n"); err != nil {
			return nil, err
		}
	}
	st, err := f.Stat()
	if err != nil {
		return nil, err
	}
	if st.Size() == 0 {
		return nil, os.ErrNotExist
	}
	ok = true
	return f, nil
}

func startTerminal(sid, user string) error {
	if _, ok := terminals.Load(sid); ok {
		return invalid
	}
	known, err := localKnownHosts()
	if err != nil {
		return err
	}
	ctx, cancel := context.WithCancel(context.Background())
	cmd := exec.CommandContext(ctx, "/usr/bin/ssh", "-F", "/dev/null", "-tt",
		"-o", "StrictHostKeyChecking=yes", "-o", "UserKnownHostsFile="+known.Name(),
		"-o", "GlobalKnownHostsFile=/dev/null", "-o", "UpdateHostKeys=no",
		"-o", "IdentityAgent=none", "-o", "IdentityFile=none", "-o", "PubkeyAuthentication=no",
		"-o", "ConnectTimeout=10", "-o", "NumberOfPasswordPrompts=2",
		"-o", "ClearAllForwardings=yes", "-l", user, "127.0.0.1")
	cmd.Env = []string{"PATH=/usr/bin:/bin", "TERM=xterm-256color", "LANG=C.UTF-8"}
	f, err := pty.StartWithSize(cmd, &pty.Winsize{Rows: 28, Cols: 85})
	if err != nil {
		cancel()
		dispose(known)
		return err
	}
	session := &sshTerminal{input: make(chan string, 16), cancel: cancel, activity: time.Now()}
	terminals.Store(sid, session)
	log.Printf("SSH terminal opened for local user %q", user)
	go func() {
		defer f.Close()
		tick := time.NewTicker(10 * time.Second)
		defer tick.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case value := <-session.input:
				if _, err := f.WriteString(value); err != nil {
					cancel()
					return
				}
			case <-tick.C:
				session.mutex.Lock()
				disconnected := time.Since(session.activity) > 90*time.Second
				session.mutex.Unlock()
				if disconnected {
					cancel()
					return
				}
			}
		}
	}()
	go func() {
		defer dispose(known)
		buffer := make([]byte, 8192)
		for {
			n, err := f.Read(buffer)
			session.mutex.Lock()
			session.data = append(session.data, buffer[:n]...)
			if len(session.data) > 256<<10 {
				session.data = append([]byte(nil), session.data[len(session.data)-(256<<10):]...)
			}
			session.mutex.Unlock()
			if err != nil {
				break
			}
		}
		cancel()
		cmd.Wait()
		session.mutex.Lock()
		session.done = true
		session.mutex.Unlock()
		time.AfterFunc(time.Minute, func() { terminals.CompareAndDelete(sid, session) })
		log.Printf("SSH terminal closed for local user %q", user)
	}()
	return nil
}

func terminalRequest(w http.ResponseWriter, r *http.Request, sid string) {
	var req struct{ Action, User, Data string }
	if sid == "" || json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384)).Decode(&req) != nil {
		http.Error(w, "Invalid terminal request", 400)
		return
	}
	switch req.Action {
	case "open":
		if !terminalUser.MatchString(req.User) {
			http.Error(w, "Invalid SSH user", 400)
			return
		}
		if startTerminal(sid, req.User) != nil {
			http.Error(w, "SSH terminal unavailable", 503)
			return
		}
		answer(w, true)
	case "close":
		closeTerminal(sid)
		answer(w, true)
	case "read", "input":
		val, ok := terminals.Load(sid)
		if !ok {
			http.Error(w, "Terminal closed", 410)
			return
		}
		session := val.(*sshTerminal)
		session.mutex.Lock()
		defer session.mutex.Unlock()
		if req.Action == "read" {
			session.activity = time.Now()
			answer(w, struct {
				Data []byte
				Done bool
			}{session.data, session.done})
			session.data = nil
			if session.done {
				terminals.CompareAndDelete(sid, session)
			}
			return
		}
		if session.done || len(req.Data) > 8192 {
			http.Error(w, "Input unavailable", 400)
			return
		}
		select {
		case session.input <- req.Data:
			session.activity = time.Now()
			answer(w, true)
		default:
			http.Error(w, "Terminal busy", 429)
		}
	default:
		http.Error(w, "Invalid action", 400)
	}
}
