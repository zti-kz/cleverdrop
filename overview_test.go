package main

import "testing"

func TestOverview(t *testing.T) {
	h := site{"public_html/wp-includes/version.php": nil, dumpName: nil}
	if overview(h)["files"] != 1 || stack(h) != "WordPress" || stack(site{"public_html/index.htm": nil}) != "HTML" {
		t.Fatal("overview")
	}
	t.Setenv("CD_PANEL", "panel.example.org:8083")
	if panelDB() != "https://panel.example.org:8083/list/db/" {
		t.Fatal(panelDB())
	}
}
