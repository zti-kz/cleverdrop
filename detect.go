package main

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"regexp"
	"slices"
	"strings"
	"time"
)

// Preserve Hestia's dedicated/shared ordering. A NAT mapping takes priority.
func firstIP(data []byte) string {
	for _, line := range strings.Split(string(data), "\n") {
		fields := strings.Split(strings.TrimSpace(line), "\t")
		if len(fields) == 0 {
			continue
		}
		addr := net.ParseIP(fields[0])
		if addr.To4() == nil {
			continue
		}
		if len(fields) >= 5 {
			if mapped := net.ParseIP(fields[4]); mapped.To4() != nil {
				return mapped.String()
			}
		}
		return addr.String()
	}
	return ""
}
func assignedIP(user string) string {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	b, e := output(exec.CommandContext(ctx, hbin+"list-user-ips", user, "plain"), 1<<20)
	if e != nil {
		return ""
	}
	return firstIP(b)
}

var settingsPatterns = []*regexp.Regexp{
	regexp.MustCompile("(?mi)^\\s*define\\s*\\(\\s*['\"](DB_NAME|DB_HOST)['\"]\\s*,\\s*['\"]([a-z0-9_.:-]+)['\"]\\s*\\)\\s*;"),
	regexp.MustCompile("(?mi)^\\s*(?:export\\s+)?(DB_DATABASE|DB_NAME|DB_HOST)\\s*=\\s*['\"]?([a-z0-9_.:-]+)['\"]?[ \\t]*(?:#[^\\n]*)?\\r?$"),
	regexp.MustCompile("(?mi)^\\s*(?:public\\s+|var\\s+)?\\$(db|dbname|db_name|database|host|db_host|dbhost)\\s*=\\s*['\"]([a-z0-9_.:-]+)['\"]\\s*;"),
	regexp.MustCompile("(?mi)^\\s*['\"](database|dbname|host)['\"]\\s*=>\\s*['\"]([a-z0-9_.:-]+)['\"]\\s*[,\\]]"),
}

func literalDB(data []byte) string {
	data = bytes.TrimPrefix(bytes.TrimSpace(data), []byte("\xef\xbb\xbf"))
	data = bytes.TrimPrefix(data, []byte("<?php"))
	names := map[string]bool{}
	for _, p := range settingsPatterns {
		for _, pair := range p.FindAllSubmatch(data, -1) {
			key, v := strings.ToLower(string(pair[1])), string(pair[2])
			if strings.Contains(key, "host") {
				if v != "localhost" && v != "127.0.0.1" && v != "127.0.0.1:3306" && v != "localhost:3306" && v != "::1" {
					return ""
				}
			} else if database.MatchString(v) {
				names[v] = true
			}
		}
	}
	if len(names) == 1 {
		for n := range names {
			return n
		}
	}
	return ""
}

// This runs only in the unprivileged worker. Never evaluate PHP or return credentials.
func detectConfig(root string, w io.Writer) error {
	dir, e := os.OpenRoot(root)
	if e != nil {
		return e
	}
	defer dir.Close()
	found := ""
	for _, name := range []string{"wp-config.php", ".env", "configuration.php", "config.php", "config/database.php", "config/db.php", "includes/config.php"} {
		st, e := dir.Lstat(name)
		if e != nil || !st.Mode().IsRegular() || st.Size() > 256<<10 {
			continue
		}
		f, e := dir.Open(name)
		if e != nil {
			continue
		}
		b, e := io.ReadAll(io.LimitReader(f, 256<<10))
		f.Close()
		if e != nil {
			continue
		}
		if n := literalDB(b); n != "" {
			if found != "" && n != found {
				return nil
			}
			found = n
		}
	}
	_, e = fmt.Fprint(w, found)
	return e
}
func detectedDB(p project, c catalog) string {
	var out bytes.Buffer
	if invoke(p, "detect", nil, &out) != nil || !slices.Contains(c.Databases, out.String()) {
		return ""
	}
	return out.String()
}
