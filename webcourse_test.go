package main

import (
	"encoding/json"
	"fmt"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCourse(t *testing.T) {
	prev := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = prev }()
	s := &server{demo: true}
	call := func(body string, status int) courseReply {
		method := "POST"
		if body == "" {
			method = "GET"
		}
		r := httptest.NewRequest(method, "/api/course", strings.NewReader(body))
		r.Header.Set("X-CleverDrop", "1")
		w := httptest.NewRecorder()
		s.api(w, r)
		if w.Code != status {
			t.Fatalf("%s: %d", body, w.Code)
		}
		var v courseReply
		if status == 200 && json.Unmarshal(w.Body.Bytes(), &v) != nil {
			t.Fatal(w.Body.String())
		}
		return v
	}
	call(`{"Lesson":2}`, 400)
	call(`{"Answers":"0101010101"}`, 400)
	for i := 1; i <= 10; i++ {
		call(fmt.Sprintf(`{"Lesson":%d}`, i), 200)
	}
	if v := call(`{"Answers":"1011010101"}`, 200); v.Passed != "" || v.Score != 7 {
		t.Fatal(v)
	}
	if v := call(`{"Answers":"1001010101"}`, 200); v.Passed == "" || v.Score != 8 {
		t.Fatal(v)
	}
	if v := call("", 200); v.Passed == "" || v.Completed != 10 || v.Name != "" {
		t.Fatal(v)
	}
	call(`{"Answers":"0101010101"}`, 409)
}
