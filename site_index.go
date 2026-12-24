package main

import (
	"bufio"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"slices"
)

// Read Hestia's domain index without spawning a panel process per account.
// The regular inventory check is still mandatory when a site is opened.
var webField = regexp.MustCompile("(?:^|[ \t])(DOMAIN|CUSTOM_DOCROOT|SUSPENDED)='([^']*)'")

func indexedSites(user string, src io.Reader) []string {
	s := bufio.NewScanner(src)
	s.Buffer(make([]byte, 4096), 1<<20)
	names := []string{}
	for s.Scan() {
		var name, root, suspended string
		for _, field := range webField.FindAllStringSubmatch(s.Text(), -1) {
			switch field[1] {
			case "DOMAIN":
				name = field[2]
			case "SUSPENDED":
				suspended = field[2]
			case "CUSTOM_DOCROOT":
				root = field[2]
			}
		}
		if root == "" {
			root = "/home/" + user + "/web/" + name + "/public_html"
		}
		if availableSite(user, name, suspended, root) {
			names = append(names, name)
		}
	}
	slices.Sort(names)
	return slices.Compact(names)
}
func availableSite(user, name, suspended, root string) bool {
	return domain.MatchString(name) && name != os.Getenv("CD_HOST") && suspended == "no" && filepath.Clean(root) == "/home/"+user+"/web/"+name+"/public_html"
}
func adminIndex(c catalog) map[string][]string {
	index := map[string][]string{c.User: c.Sites}
	for _, u := range c.Users {
		if u == c.User || !account.MatchString(u) {
			continue
		}
		f, err := os.Open(filepath.Join("/usr/local/hestia/data/users", u, "web.conf"))
		if err != nil {
			if !os.IsNotExist(err) {
				continue
			}
			index[u] = []string{}
			continue
		}
		index[u] = indexedSites(u, f)
		f.Close()
	}
	return index
}
