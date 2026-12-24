package main

import (
	"context"
	"net"
	"net/http"
	"strings"
	"time"
)

type siteHealth struct {
	RolledBack, RollbackFailed bool
	HTTP                       int
	TLS                        string
	Errors                     []string
	Logs                       bool
}

func localIP(ip net.IP) bool {
	if ip == nil || ip.IsUnspecified() {
		return false
	}
	addrs, err := net.InterfaceAddrs()
	if err != nil {
		return false
	}
	for _, addr := range addrs {
		if a, ok := addr.(*net.IPNet); ok && a.IP.Equal(ip) {
			return true
		}
	}
	return false
}

// Only classify newly seen log lines. Never copy raw log data into an AI prompt.
func logTypes(before, after string) []string {
	known := map[string]bool{}
	for _, line := range strings.Split(before, "\n") {
		known[line] = true
	}
	out := []string{}
	for _, kind := range []string{"PHP Parse error", "PHP Fatal error", "PHP Warning", "PHP Notice", "Uncaught", "Permission denied", "AH01071"} {
		for _, line := range strings.Split(after, "\n") {
			if !known[line] && strings.Contains(strings.ToLower(line), strings.ToLower(kind)) {
				out = append(out, kind)
				break
			}
		}
	}
	return out
}
func probeSite(p project, before string, logErr error) *siteHealth {
	h := &siteHealth{TLS: "unknown", Errors: []string{}}
	row, err := webRecord(p)
	if err != nil {
		return h
	}
	ip := net.ParseIP(row.IP)
	if !localIP(ip) {
		return h
	}
	scheme, port := "http", "80"
	h.TLS = "off"
	if row.SSL == "yes" {
		scheme, port = "https", "443"
		h.TLS = "unknown"
	}
	// No cookies, proxy, DNS or redirects. Verify TLS for the selected domain.
	tr := &http.Transport{DisableKeepAlives: true, MaxResponseHeaderBytes: 32768,
		DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
			return (&net.Dialer{}).DialContext(ctx, "tcp", net.JoinHostPort(ip.String(), port))
		}}
	client := http.Client{Transport: tr, Timeout: 6 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	resp, err := client.Get(scheme + "://" + p.Domain + "/")
	if err == nil {
		resp.Body.Close()
		h.HTTP = resp.StatusCode
		if resp.TLS != nil {
			h.TLS = "ok"
		}
	}
	if logErr == nil {
		after, e := errorTail(p)
		if e == nil {
			h.Logs = true
			h.Errors = logTypes(before, after)
		}
	}
	return h
}

func failedRelease(base, after *siteHealth) bool {
	if base == nil || after == nil || base.HTTP < 200 || base.HTTP >= 400 {
		return false
	}
	if after.HTTP >= 500 && after.HTTP < 600 {
		return true
	}
	for _, e := range after.Errors {
		if e == "PHP Fatal error" || e == "PHP Parse error" || e == "Uncaught" {
			return true
		}
	}
	return false
}
