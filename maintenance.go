package main

import (
	"context"
	"encoding/json"
	"net/http"
	"os"
	"os/exec"
	"time"
)

func maintenanceAllowed(action, confirmation string) bool {
	switch action {
	case "sql-limit-64", "sql-limit-128", "sql-limit-256", "sql-limit-384", "sql-limit-512", "ssh-check", "logs", "status", "doctor", "repair", "sessions-status", "sessions-inspect", "sessions-disable", "sessions-enable", "reinstall":
		return true
	case "sessions-clean", "reset", "uninstall":
		return confirmation == action
	}
	return false
}

func maintenance(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		b, e := os.ReadFile("/run/cleverdrop-maintenance.json")
		if e == nil && json.Valid(b) {
			w.Header().Set("Content-Type", "application/json")
			w.Write(b)
			return
		}
		answer(w, map[string]string{"state": "idle"})
		return
	}
	var req struct{ Action, Confirmation string }
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, 512)).Decode(&req) != nil || !maintenanceAllowed(req.Action, req.Confirmation) {
		http.Error(w, "Invalid action", 400)
		return
	}
	id := token()
	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()
	// Independent of the agent process that may be restarted by this job.
	err := exec.CommandContext(ctx, "/usr/bin/systemd-run", "--unit=cleverdrop-maintenance", "--collect", "--quiet", "--property=RuntimeMaxSec=1800", "--setenv=HOME=/root", "--setenv=CD_REQUEST="+id, "/usr/bin/python3", "-I", "/opt/cleverdrop/maintenance.py", req.Action).Run()
	if err != nil {
		http.Error(w, "Maintenance unavailable", 409)
		return
	}
	answer(w, map[string]string{"request": id})
}
