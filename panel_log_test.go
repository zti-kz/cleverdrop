package main

import "testing"

func TestPanelEventPrivacy(t *testing.T) {
	if panelCode("Release changed. Review the new version in CleverDrop.") != "updateChanged" || panelCode("sensitive diagnostic") != "" || panelCode("Updating private.example") != "updateInstalling" {
		t.Fatal("unexpected journal mapping")
	}
}
