package main

import (
	"bytes"
	"context"
	"golang.org/x/sys/unix"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"os/user"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"time"
)

func worker(p project, b []byte) ([]byte, error) {
	u, e := user.Lookup(p.User)
	if e != nil {
		return nil, e
	}
	uid, e := strconv.ParseUint(u.Uid, 10, 32)
	if e != nil || uid < 1000 {
		return nil, invalid
	}
	gid, e := strconv.ParseUint(u.Gid, 10, 32)
	if e != nil || gid == 0 {
		return nil, invalid
	}
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	mode := "read"
	if b != nil {
		mode = "write"
	}
	exe, e := os.Executable()
	if e != nil {
		return nil, e
	}
	cmd := exec.CommandContext(ctx, exe, "worker", mode, "/home/"+p.User+"/web/"+p.Domain)
	cmd.SysProcAttr = &syscall.SysProcAttr{Credential: &syscall.Credential{Uid: uint32(uid), Gid: uint32(gid)}}
	cmd.Env = []string{"PATH=/usr/bin:/bin"}
	cmd.Stdin = bytes.NewReader(b)
	return output(cmd, zipLimit)
}
func work(mode, dir string) error {
	if os.Geteuid() == 0 {
		return invalid
	}
	real, e := filepath.EvalSymlinks(dir)
	if e != nil || real != dir {
		return invalid
	}
	root := filepath.Join(dir, "public_html")
	info, e := os.Lstat(root)
	if e != nil || !info.IsDir() {
		return invalid
	}
	if mode == "read" {
		s := site{}
		left := int64(limit)
		r, e := os.OpenRoot(root)
		if e != nil {
			return e
		}
		defer r.Close()
		e = fs.WalkDir(r.FS(), ".", func(n string, d fs.DirEntry, e error) error {
			if e != nil {
				return e
			}
			if d.IsDir() {
				return nil
			}
			if !d.Type().IsRegular() || len(s) >= maxEntries-1 || !safe(n) {
				return invalid
			}
			f, e := r.Open(n)
			if e != nil {
				return e
			}
			defer f.Close()
			b, e := io.ReadAll(io.LimitReader(f, left+1))
			left -= int64(len(b))
			if e != nil || left < 0 {
				return invalid
			}
			s["public_html/"+n] = b
			return nil
		})
		if e != nil {
			return e
		}
		b, e := download(s)
		if e != nil {
			return e
		}
		_, e = os.Stdout.Write(b)
		return e
	}
	if mode != "write" {
		return invalid
	}
	b, e := io.ReadAll(io.LimitReader(os.Stdin, zipLimit+1))
	if e != nil || len(b) > zipLimit {
		return invalid
	}
	s, e := decode(b, false)
	if e != nil {
		return e
	}
	// Hestia usually sets web/<domain> to 0551. Restore the original
	// permissions via the same descriptor even if the directory is renamed.
	parent, e := os.Open(dir)
	if e != nil {
		return e
	}
	defer parent.Close()
	pi, e := parent.Stat()
	if e != nil {
		return e
	}
	if pi.Mode().Perm()&0200 == 0 {
		if e = parent.Chmod(pi.Mode().Perm() | 0200); e != nil {
			return e
		}
		defer parent.Chmod(pi.Mode().Perm())
	}
	stage, e := os.MkdirTemp(dir, ".cleverdrop-")
	if e != nil {
		return e
	}
	defer os.RemoveAll(stage)
	for n, v := range s {
		if n == dumpName {
			continue
		}
		f := filepath.Join(stage, strings.TrimPrefix(n, "public_html/"))
		if e = os.MkdirAll(filepath.Dir(f), 0755); e != nil {
			return e
		}
		if e = os.WriteFile(f, v, 0644); e != nil {
			return e
		}
	}
	if e = os.Chmod(stage, info.Mode().Perm()); e != nil {
		return e
	}
	return unix.Renameat2(unix.AT_FDCWD, stage, unix.AT_FDCWD, root, unix.RENAME_EXCHANGE)
}
