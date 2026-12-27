//go:build !linux

package main

import "net/http"

func closeTerminal(string) {}
func terminalRequest(w http.ResponseWriter, _ *http.Request, _ string) {
	http.Error(w, "SSH terminal requires Linux", 503)
}
