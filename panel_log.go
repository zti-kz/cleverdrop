package main

import (
	"bufio"
	"context"
	"encoding/json"
	"os/exec"
	"strconv"
	"strings"
	"time"
)

type panelEvent struct {
	At   int64
	Code string
}

func panelCode(msg string) string {
	switch {
	case strings.HasPrefix(msg, "Release changed"):
		return "updateChanged"
	case strings.Contains(msg, "Starting cleverdrop-panel.service"), strings.HasPrefix(msg, "Starting CleverDrop fixed"):
		return "updateStarted"
	case strings.Contains(msg, "Finished cleverdrop-panel.service"), strings.HasPrefix(msg, "Finished CleverDrop fixed"):
		return "updateEnded"
	case strings.Contains(msg, "Main process exited"), strings.Contains(msg, "Failed with result"):
		return "updateFailed"
	case strings.Contains(msg, "No space left on device"):
		return "updateDisk"
	case strings.Contains(msg, "Could not resolve host"), strings.Contains(msg, "Failed to connect to github.com"):
		return "updateNetwork"
	case strings.Contains(msg, "Release refresh failed"):
		return "updateRefreshFailed"
	case strings.Contains(msg, "Already installed:"):
		return "updateSame"
	case strings.HasPrefix(msg, "Updating "):
		return "updateInstalling"
	}
	return ""
}

// Only return known event codes. Journal messages may contain private server data.
func panelEvents(parent context.Context) ([]panelEvent, error) {
	ctx, cancel := context.WithTimeout(parent, 5*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "/usr/bin/journalctl", "--no-pager", "-u", "cleverdrop-panel.service", "-n", "150", "-r", "-o", "json", "--output-fields=MESSAGE")
	out, err := cmd.StdoutPipe()
	if err != nil {
		return nil, err
	}
	if err = cmd.Start(); err != nil {
		return nil, err
	}
	events := []panelEvent{}
	scanner := bufio.NewScanner(out)
	for scanner.Scan() {
		var row struct {
			MESSAGE string
			Stamp   string `json:"__REALTIME_TIMESTAMP"`
		}
		if json.Unmarshal(scanner.Bytes(), &row) != nil {
			continue
		}
		stamp, e := strconv.ParseInt(row.Stamp, 10, 64)
		code := panelCode(row.MESSAGE)
		if e == nil && code != "" && len(events) < 40 {
			events = append(events, panelEvent{stamp / 1000, code})
		}
	}
	if scanner.Err() != nil {
		cancel()
	}
	return events, cmd.Wait()
}
