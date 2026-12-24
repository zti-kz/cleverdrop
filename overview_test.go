package main

import "testing"

func TestOverview(t *testing.T) {
	h := site{"public_html/wp-includes/version.php": nil, dumpName: nil}
	if overview(h)["files"] != 1 || stack(h) != "WordPress" || stack(site{"public_html/index.htm": nil}) != "HTML" {
		t.Fatal("overview")
	}
	t.Setenv("CD_PMA_ALIAS", "")
	if databaseURL("ayar_50632") != "/phpmyadmin/index.php?db=ayar_50632&route=%2Fdatabase%2Fstructure" {
		t.Fatal(databaseURL("ayar_50632"))
	}
	t.Setenv("CD_PMA_ALIAS", "pma-custom")
	if databaseURL("user_db") != "/pma-custom/index.php?db=user_db&route=%2Fdatabase%2Fstructure" || databaseURL("../bad") != "" {
		t.Fatal("database route")
	}
}
