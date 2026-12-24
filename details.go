package main

import (
	"bytes"
	"sort"
	"strconv"
	"strings"
)

type rowDelta struct {
	Table                   string
	Added, Changed, Removed int
	Keys                    []string
}

// Compare standard extended INSERT tuples with unique numeric first columns.
// Unknown syntax, duplicate keys or excessive rows suppress row-level claims.
func tuples(table *dumpTable) (map[uint64][]byte, bool) {
	out := make(map[uint64][]byte)
	if table == nil {
		return out, true
	}
	for _, line := range table.inserts {
		head := insertHeader.Find(line)
		if head == nil {
			return nil, false
		}
		b := bytes.TrimSpace(line[len(head):])
		if len(b) < 4 || b[len(b)-1] != ';' {
			return nil, false
		}
		b = b[:len(b)-1]
		for len(b) > 0 {
			if b[0] != '(' || len(out) >= 75000 {
				return nil, false
			}
			i := 1
			for i < len(b) && b[i] >= '0' && b[i] <= '9' {
				i++
			}
			if i >= len(b) || (b[i] != ',' && b[i] != ')') {
				return nil, false
			}
			key, e := strconv.ParseUint(string(b[1:i]), 10, 64)
			if e != nil || out[key] != nil {
				return nil, false
			}
			quote := false
			for ; i < len(b); i++ {
				if quote && b[i] == '\\' {
					i++
					continue
				}
				if b[i] == '\'' {
					quote = !quote
					continue
				}
				if !quote && b[i] == '(' {
					return nil, false
				}
				if !quote && b[i] == ')' {
					break
				}
			}
			if i >= len(b) {
				return nil, false
			}
			out[key] = b[:i+1]
			b = b[i+1:]
			if len(b) == 0 {
				break
			}
			if b[0] != ',' {
				return nil, false
			}
			b = b[1:]
		}
	}
	return out, true
}
func rowChanges(names []string, a, b map[string]*dumpTable) []rowDelta {
	var ds []rowDelta
	for _, n := range names {
		// Absence of INSERT statements may indicate a different dump format.
		if a[n] == nil || b[n] == nil {
			continue
		}
		old, ok := tuples(a[n])
		if !ok {
			continue
		}
		next, ok := tuples(b[n])
		if !ok {
			continue
		}
		d := rowDelta{Table: n}
		var ids []uint64
		for k, v := range old {
			if !bytes.Equal(v, next[k]) {
				ids = append(ids, k)
				if next[k] == nil {
					d.Removed++
				} else {
					d.Changed++
				}
			}
		}
		for k := range next {
			if old[k] == nil {
				ids = append(ids, k)
				d.Added++
			}
		}
		sort.Slice(ids, func(i, j int) bool { return ids[i] < ids[j] })
		for _, id := range ids[:min(8, len(ids))] {
			op := "~"
			if old[id] == nil {
				op = "+"
			} else if next[id] == nil {
				op = "−"
			}
			d.Keys = append(d.Keys, op+strconv.FormatUint(id, 10))
		}
		if len(ids) > 0 {
			ds = append(ds, d)
		}
	}
	return ds
}

func fileSummary(diff map[string][]string, old, next manifest, spans map[string]lineSpan) []string {
	var lines []string
	for _, op := range []string{"~", "+", "−"} {
		for _, n := range diff[op] {
			if n == dumpName {
				continue
			}
			line := op + " " + strings.TrimPrefix(n, "public_html/") + "  ·  " + strconv.FormatInt(old.Sizes[n], 10) + " → " + strconv.FormatInt(next.Sizes[n], 10) + " B"
			if op == "~" {
				if item, ok := spans[n]; ok && bytes.Equal(item.Old[:], old.Hashes[n]) && bytes.Equal(item.New[:], next.Hashes[n]) {
					line += "  ·  " + item.Range
				}
				line += "  ·  " + fingerprint(old.Hashes[n]) + " → " + fingerprint(next.Hashes[n])
			}
			lines = append(lines, line)
			if len(lines) >= 300 {
				return lines
			}
		}
	}
	return lines
}
func fingerprint(h []byte) string {
	if len(h) < 6 {
		return "?"
	}
	const digits = "0123456789abcdef"
	var b strings.Builder
	for _, v := range h[:6] {
		b.WriteByte(digits[v>>4])
		b.WriteByte(digits[v&15])
	}
	return b.String()
}
