package main

import "testing"

func TestDomainInput(t *testing.T) {
	t.Setenv("CD_HOST", "drop.example.com")
	t.Setenv("CD_PANEL", "panel.example.com:8083")
	for _, n := range []string{"127.0.0.1", "localhost", "a..org", "bad-.org", "a.test/../", "--arg.org", "drop.example.com", "panel.example.com", "*.example.com", "bad;id.kz"} {
		if validHost(n) {
			t.Fatal(n)
		}
	}
	if !validHost("site-1.example.kz") {
		t.Fatal("subdomain")
	}
}
