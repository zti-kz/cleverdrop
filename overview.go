package main

import (
	"context"
	"net/url"
	"os"
	"os/exec"
	"strings"
	"time"
)

func stack(h site) string {
	for _, mark := range []struct{ path, name string }{
		{"wp-includes/version.php", "WordPress"}, {"wp-config.php", "WordPress"}, {"artisan", "Laravel"}, {"bootstrap/app.php", "Laravel"},
	} {
		if _, ok := h["public_html/"+mark.path]; ok {
			return mark.name
		}
	}
	for n := range h {
		if strings.HasSuffix(strings.ToLower(n), ".php") {
			return "PHP"
		}
	}
	for _, n := range []string{"public_html/index.html", "public_html/index.htm"} {
		if _, ok := h[n]; ok {
			return "HTML"
		}
	}
	return ""
}

func overview(h site) map[string]any {
	count := len(h)
	if _, ok := h[dumpName]; ok {
		count--
	}
	return map[string]any{"stack": stack(h), "files": count}
}
func databaseURL(db string) string {
	alias := os.Getenv("CD_PMA_ALIAS")
	if alias == "" {
		alias = "phpmyadmin"
	}
	if strings.Trim(alias, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-") != "" || !database.MatchString(db) {
		return ""
	}
	q := url.Values{"route": {"/database/structure"}, "db": {db}}
	return "/" + alias + "/index.php?" + q.Encode()
}
func webRecord(p project) (record, error) {
	all, e := cli("web-domains", p.User)
	if e != nil {
		return record{}, e
	}
	row, ok := all[p.Domain]
	if !ok || row.Suspended != "no" || strings.TrimRight(row.Root, "/") != "/home/"+p.User+"/web/"+p.Domain+"/public_html" {
		return record{}, invalid
	}
	return row, nil
}
func errorTail(p project) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	data, err := output(exec.CommandContext(ctx, "/usr/local/hestia/bin/v-list-web-domain-errorlog", p.User, p.Domain, "40", "plain"), 128<<10)
	return strings.TrimSpace(string(data)), err
}
