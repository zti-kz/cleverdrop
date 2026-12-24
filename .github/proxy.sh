#!/usr/bin/env bash
set -Eeuo pipefail
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
host=example.test
ip=127.0.0.1
sed -n '/^verify_proxy() {$/,/^}$/p' install.sh > "$tmp/verify.sh"
source "$tmp/verify.sh"
curl() {
  while [[ $# -gt 0 && $1 != -o ]]; do shift; done
  [[ $1 == -o ]] || return 1
  cat "$tmp/response" > "$2"
  return "${status:-0}"
}
cat web/index.html > "$tmp/response"
head -c 524288 /dev/zero >> "$tmp/response"
verify_proxy
status=23
if verify_proxy; then exit 1; fi
status=0
sed 's/data-i="installed"/data-i="previous"/' web/index.html > "$tmp/response"
if verify_proxy; then exit 1; fi
echo 'Proxy verification OK'
