package main

import "testing"

func TestDumpReview(t *testing.T) {
	head := "INSERT INTO \x60demo_options\x60 VALUES (1,'other','don\\'t','yes'),(53,'widget_media_video','"
	tail := "','yes');\n"
	old := []byte(head + "a:2:{i:7;a:0:{}s:12:\"_multiwidget\";i:1;}" + tail)
	next := []byte(head + "a:1:{s:12:\"_multiwidget\";i:1;}" + tail)
	r := compareDumps(old, next)
	if !r.Changed || len(r.Tables) != 1 || len(r.Videos) != 1 || r.Videos[0].Removed != "media_video-7" || r.Videos[0].ID != "53" {
		t.Fatal(r)
	}
	if compareDumps(old, old).Changed || len(compareDumps(old, []byte("UPDATE demo_options SET x=1;")).Videos) > 0 {
		t.Fatal("invalid comparison")
	}
}
