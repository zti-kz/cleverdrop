package main

import (
	"bytes"
	"context"
	"database/sql"
	"github.com/go-sql-driver/mysql"
	"io"
	"log"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"time"
)

func sqlLimit() int {
	data, _ := os.ReadFile("/etc/cleverdrop/sql-limit")
	return parseSQLLimit(string(data))
}
func parseSQLLimit(raw string) int {
	switch strings.TrimSpace(raw) {
	case "64", "128", "256", "384", "512":
		n, _ := strconv.Atoi(strings.TrimSpace(raw))
		return n << 20
	}
	return 128 << 20
}

type dumpWriter struct {
	out      io.Writer
	left     int
	overflow bool
}

func (w *dumpWriter) Write(p []byte) (int, error) {
	if len(p) > w.left {
		w.overflow = true
		return 0, tooBig
	}
	n, e := w.out.Write(p)
	w.left -= n
	return n, e
}

const socket = "/run/mysqld/mysqld.sock"

func dump(db string) ([]byte, error) {
	var buf bytes.Buffer
	err := writeDump(db, &buf)
	return buf.Bytes(), err
}
func writeDump(db string, out io.Writer) error {
	if !database.MatchString(db) {
		return invalid
	}
	ctx, cancel := context.WithTimeout(context.Background(), 80*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "/usr/bin/mariadb-dump", "--no-defaults", "--socket="+socket, "--user=root", "--single-transaction", "--skip-comments", "--skip-triggers", "--hex-blob", "--default-character-set=utf8mb4", db)
	b := &dumpWriter{out: out, left: sqlLimit()}
	cmd.Stdout = b
	err := cmd.Run()
	if b.overflow {
		return tooBig
	}
	return err
}
func connect(u, pw, db string, multi bool) (*sql.DB, error) {
	c := mysql.NewConfig()
	c.User = u
	c.Passwd = pw
	c.Net = "unix"
	c.Addr = socket
	c.DBName = db
	c.MultiStatements = multi
	c.Timeout = 5 * time.Second
	c.ReadTimeout = 60 * time.Second
	c.WriteTimeout = 30 * time.Second
	driver, e := mysql.NewConnector(c)
	if e != nil {
		return nil, e
	}
	return sql.OpenDB(driver), nil
}

// Imported SQL never runs as root. Each restore uses a short-lived account
// restricted to one database. Escape LIKE wildcards in database grants.
func restore(target string, b []byte) error {
	return deployDatabase(target, b, func() error { return nil })
}
func deployDatabase(target string, b []byte, publish func() error) error {
	db := "cdstage" + token()[:20]
	if !database.MatchString(target) {
		return invalid
	}
	if !database.MatchString(db) || len(bytes.TrimSpace(b)) == 0 {
		return invalid
	}
	admin, e := connect("root", "", "", false)
	if e != nil {
		return e
	}
	defer admin.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	if _, e = admin.ExecContext(ctx, "CREATE DATABASE "+db+" CHARACTER SET utf8mb4"); e != nil {
		return e
	}
	defer admin.Exec("DROP DATABASE IF EXISTS " + db)
	u := "cd" + token()[:20]
	pw := token()
	who := "'" + u + "'@'localhost'"
	if _, e = admin.ExecContext(ctx, "CREATE USER "+who+" IDENTIFIED BY '"+pw+"'"); e != nil {
		return e
	}
	defer admin.Exec("DROP USER IF EXISTS " + who)
	quote := string(rune(96))
	grant := quote + strings.ReplaceAll(db, "_", "\\_") + quote
	if _, e = admin.ExecContext(ctx, "GRANT SELECT,INSERT,UPDATE,DELETE,CREATE,DROP,INDEX,ALTER,REFERENCES,LOCK TABLES ON "+grant+".* TO "+who); e != nil {
		return e
	}
	conn, e := connect(u, pw, db, true)
	if e != nil {
		return e
	}
	defer conn.Close()
	query := string(b)
	if strings.HasPrefix(query, "/*M!999999\\-") {
		_, query, _ = strings.Cut(query, "\n")
	}
	if strings.TrimSpace(query) == "" {
		return invalid
	}
	_, e = conn.ExecContext(ctx, query)
	if e != nil {
		return e
	}
	return swap(ctx, admin, target, db, publish)
}

func tables(ctx context.Context, a *sql.DB, db string) ([]string, error) {
	var count int
	e := a.QueryRowContext(ctx, "SELECT COUNT(*) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=?", db).Scan(&count)
	if e != nil || count != 1 {
		return nil, invalid
	}
	rows, e := a.QueryContext(ctx, "SELECT TABLE_NAME,TABLE_TYPE,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=? ORDER BY TABLE_NAME", db)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	var list []string
	for rows.Next() {
		var name, kind, engine string
		if rows.Scan(&name, &kind, &engine) != nil || kind != "BASE TABLE" || engine != "InnoDB" || !database.MatchString(name) {
			return nil, invalid
		}
		list = append(list, name)
	}
	return list, rows.Err()
}
func swap(ctx context.Context, a *sql.DB, target, stage string, publish func() error) error {
	old, e := tables(ctx, a, target)
	if e != nil {
		return e
	}
	fresh, e := tables(ctx, a, stage)
	if e != nil {
		return e
	}
	if e = verifyOptions(ctx, a, stage, fresh); e != nil {
		return e
	}
	if len(fresh) == 0 {
		return invalid
	}
	save := "cdold" + token()[:20]
	if _, e = a.ExecContext(ctx, "CREATE DATABASE "+save); e != nil {
		return e
	}
	keep := false
	defer func() {
		if !keep {
			a.Exec("DROP DATABASE IF EXISTS " + save)
		}
	}()
	var parts []string
	q := string(rune(96))
	move := func(from, to, n string) { parts = append(parts, q+from+q+"."+q+n+q+" TO "+q+to+q+"."+q+n+q) }
	for _, n := range old {
		move(target, save, n)
	}
	for _, n := range fresh {
		move(stage, target, n)
	}
	if _, e = a.ExecContext(ctx, "RENAME TABLE "+strings.Join(parts, ", ")); e != nil {
		return e
	}
	if e = publish(); e == nil {
		return nil
	}
	parts = nil
	for _, n := range fresh {
		move(target, stage, n)
	}
	for _, n := range old {
		move(save, target, n)
	}
	undo, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()
	if _, err := a.ExecContext(undo, "RENAME TABLE "+strings.Join(parts, ", ")); err != nil {
		keep = true
		log.Print("manual recovery required for ", target, " from ", save)
		return err
	}
	return e
}
