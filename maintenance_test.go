package main

import "testing"

func TestMaintenanceCommands(t *testing.T) {
	for _, a := range []string{"uninstall", "reset", "sessions-clean"} {
		if maintenanceAllowed(a, "") || !maintenanceAllowed(a, a) {
			t.Fatal(a)
		}
	}
	for _, a := range []string{"", "install", "--version", "sh", "doctor; ls", "sessions-clean "} {
		if maintenanceAllowed(a, a) {
			t.Fatal(a)
		}
	}
}
