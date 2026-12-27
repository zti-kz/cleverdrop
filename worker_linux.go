package main

import (
	"archive/zip"
	"context"
	"encoding/json"
	"errors"
	"fmt"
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
	"unicode/utf8"
)

func invoke(p project, mode string, input io.Reader, output io.Writer) error {
	u, e := user.Lookup(p.User)
	if e != nil {
		return e
	}
	uid, e := strconv.ParseUint(u.Uid, 10, 32)
	if e != nil || uid < 1000 {
		return invalid
	}
	gid, e := strconv.ParseUint(u.Gid, 10, 32)
	if e != nil || gid == 0 {
		return invalid
	}
	ctx, cancel := context.WithTimeout(context.Background(), 240*time.Second)
	defer cancel()
	exe, e := os.Executable()
	if e != nil {
		return e
	}
	cmd := exec.CommandContext(ctx, exe, "worker", mode, "/home/"+p.User+"/web/"+p.Domain)
	if p.DB != "" {
		cmd.Args = append(cmd.Args, "db")
	}
	cmd.SysProcAttr = &syscall.SysProcAttr{Credential: &syscall.Credential{Uid: uint32(uid), Gid: uint32(gid)}}
	cmd.Env = []string{"PATH=/usr/bin:/bin"}
	cmd.Stdin = input
	cmd.Stdout = output
	diagnostic := &bounded{max: 16384}
	cmd.Stderr = diagnostic
	err := cmd.Run()
	var x *exec.ExitError
	if errors.As(err, &x) && x.ExitCode() == 2 {
		return tooBig
	}
	if errors.As(err, &x) && x.ExitCode() == 3 {
		var issue filenameEncodingError
		if json.Unmarshal(diagnostic.Bytes(), &issue) == nil && (issue.Folder == "." || safe(issue.Folder)) {
			return &issue
		}
	}
	if err != nil && diagnostic.Len() > 0 {
		return fmt.Errorf("%w: %q", err, diagnostic.String())
	}
	return err
}
func work(mode, dir string) error {
	if os.Geteuid() == 0 {
		return invalid
	}
	real, e := filepath.EvalSymlinks(dir)
	if e != nil {
		return fmt.Errorf("resolve site directory: %w", e)
	}
	if real != dir {
		return errors.New("site directory uses a symbolic link")
	}
	root := filepath.Join(dir, "public_html")
	info, e := os.Lstat(root)
	if e != nil {
		return fmt.Errorf("check public_html: %w", e)
	}
	if !info.IsDir() {
		return errors.New("public_html is not a directory or is a symbolic link")
	}
	if mode == "ai-db-check" {
		_, err := os.Lstat(filepath.Join(root, "database.php"))
		if !os.IsNotExist(err) {
			return invalid
		}
		return nil
	}
	if mode == "ai-db-config" {
		return aiDatabaseConfig(root, os.Stdin)
	}
	if mode == "ai-new" {
		return aiNew(root, os.Stdin)
	}
	if mode == "ai-list" {
		return aiList(root, os.Stdout)
	}
	if mode == "ai-read" {
		return aiRead(root, os.Stdin, os.Stdout)
	}
	if mode == "lines" {
		return lineReview(root, os.Stdin, os.Stdout)
	}
	if mode == "detect" {
		return detectConfig(root, os.Stdout)
	}
	if strings.HasPrefix(mode, "lint-") {
		return lintInput(strings.TrimPrefix(mode, "lint-"), os.Stdin, os.Stdout)
	}
	if mode == "read" || mode == "scan" {
		m := manifest{Hashes: site{}}
		var z *zip.Writer
		if mode == "read" {
			z = zip.NewWriter(os.Stdout)
		}
		add := func(n string, r io.Reader) error {
			var dst io.Writer = io.Discard
			if z != nil {
				var err error
				dst, err = z.Create(n)
				if err != nil {
					return err
				}
			}
			return m.add(n, r, dst)
		}
		rootDir, e := os.OpenRoot(root)
		if e != nil {
			return e
		}
		defer rootDir.Close()
		e = fs.WalkDir(rootDir.FS(), ".", func(n string, d fs.DirEntry, err error) error {
			if err != nil {
				return err
			}
			if !utf8.ValidString(n) {
				folder := filepath.Dir(n)
				for folder != "." && !safe(folder) {
					folder = filepath.Dir(folder)
				}
				return &filenameEncodingError{Folder: folder}
			}
			if d.IsDir() {
				return nil
			}
			if !d.Type().IsRegular() {
				return fmt.Errorf("unsupported file type %s at %q", d.Type(), n)
			}
			f, err := rootDir.Open(n)
			if err != nil {
				return err
			}
			defer f.Close()
			if err := add("public_html/"+n, f); err != nil {
				return fmt.Errorf("scan %q: %w", n, err)
			}
			return nil
		})
		if e != nil {
			return e
		}
		if os.Args != nil && len(os.Args) > 4 && os.Args[4] == "db" {
			if e = add(dumpName, os.Stdin); e != nil {
				return e
			}
		}
		if z == nil {
			return json.NewEncoder(os.Stdout).Encode(m)
		}
		f, e := z.Create(note)
		if e != nil {
			return e
		}
		if _, e = io.WriteString(f, instructions+"CleverDrop-Site: "+filepath.Base(dir)+"\n"); e != nil {
			return e
		}
		return z.Close()
	}
	if mode != "write" {
		return invalid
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
	if _, _, e = inspect(os.Stdin, false, stage); e != nil {
		return e
	}
	if e = os.Chmod(stage, info.Mode().Perm()); e != nil {
		return e
	}
	return unix.Renameat2(unix.AT_FDCWD, stage, unix.AT_FDCWD, root, unix.RENAME_EXCHANGE)
}
