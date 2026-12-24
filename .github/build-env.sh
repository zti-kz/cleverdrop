#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
sed -n '/^panel_build_env() {$/,/^}$/p' install.sh > "$tmp/env.sh"
source "$tmp/env.sh"
# Match a system service with no login environment.
unset HOME GOPATH GOMODCACHE GOCACHE
panel_build_env "$tmp/home"
test "$(go env GOMODCACHE)" = "$tmp/home/go/pkg/mod"
test "$(go env GOCACHE)" = "$tmp/home/.cache/go-build"
CGO_ENABLED=0 go build -modcacherw -mod=readonly -trimpath -o "$tmp/cleverdrop" .
test -x "$tmp/cleverdrop"
