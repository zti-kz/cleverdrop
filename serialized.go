package main

import (
	"context"
	"database/sql"
	"strconv"
	"strings"
)

// Validate common WordPress serialized options without instantiating PHP objects.
// All lengths are bytes, including for UTF-8 strings.
type phpValue string

func (v *phpValue) take(s string) bool {
	if !strings.HasPrefix(string(*v), s) {
		return false
	}
	*v = (*v)[len(s):]
	return true
}
func (v *phpValue) number() (int, bool) {
	raw, rest, ok := strings.Cut(string(*v), ":")
	n, e := strconv.ParseUint(raw, 10, 31)
	if !ok || e != nil || int(n) > len(rest) {
		return 0, false
	}
	*v = phpValue(rest)
	return int(n), true
}
func (v *phpValue) item(depth int) bool {
	if depth > 128 || len(*v) < 2 {
		return false
	}
	if v.take("N;") {
		return true
	}
	kind := (*v)[0]
	*v = (*v)[1:]
	if !v.take(":") {
		return false
	}
	switch kind {
	case 's', 'E', 'O', 'C':
		n, ok := v.number()
		if !ok || !v.take("\"") || len(*v) < n {
			return false
		}
		*v = (*v)[n:]
		if kind == 's' || kind == 'E' {
			return v.take("\";")
		}
		if !v.take("\":") {
			return false
		}
		if kind == 'C' {
			size, ok := v.number()
			if !ok || !v.take("{") || len(*v) < size {
				return false
			}
			*v = (*v)[size:]
			return v.take("}")
		}
		fallthrough
	case 'a':
		n, ok := v.number()
		if !ok || !v.take("{") {
			return false
		}
		for i := 0; i < n; i++ {
			if !v.item(depth+1) || !v.item(depth+1) {
				return false
			}
		}
		return v.take("}")
	case 'b', 'i', 'd', 'R', 'r':
		val, tail, ok := strings.Cut(string(*v), ";")
		if !ok {
			return false
		}
		*v = phpValue(tail)
		if kind == 'b' {
			return val == "0" || val == "1"
		}
		if kind == 'd' {
			_, e := strconv.ParseFloat(val, 64)
			return e == nil
		}
		_, e := strconv.ParseInt(val, 10, 64)
		return e == nil
	}
	return false
}
func validOption(s string) bool {
	v := phpValue(s)
	return v.item(0) && len(v) == 0
}
func verifyOptions(ctx context.Context, a *sql.DB, db string, tables []string) error {
	for _, table := range tables {
		if !strings.HasSuffix(table, "_options") {
			continue
		}
		var n int
		if err := a.QueryRowContext(ctx, "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND COLUMN_NAME IN ('option_value','option_name','option_id')", db, table).Scan(&n); err != nil {
			return err
		}
		if n != 3 {
			continue
		}
		rows, err := a.QueryContext(ctx, "SELECT option_value FROM "+db+"."+table+" WHERE option_value REGEXP '^[as]:[0-9]+:'")
		if err != nil {
			return err
		}
		for rows.Next() {
			var value string
			if rows.Scan(&value) != nil || !validOption(value) {
				rows.Close()
				return invalid
			}
		}
		if err = rows.Err(); err != nil {
			return err
		}
		rows.Close()
	}
	return nil
}
