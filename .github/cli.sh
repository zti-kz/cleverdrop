#!/usr/bin/env bash
# Exercise the CLI against a temporary tagged repository without touching Hestia.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export TEST_ROOT="$tmp"
mkdir "$tmp/cfg"
echo CD_HOST=panel.example.org > "$tmp/cfg/server"
echo operator > "$tmp/cfg/admin"
git init -q "$tmp/repo"
cp VERSION "$tmp/repo/"
cat > "$tmp/repo/install.sh" <<'STUB'
set -eu
read -r host
read -r confirmation
[[ $CD_UPDATE_ONLY == 1 && $CD_ADMIN == operator && $host == panel.example.org && $confirmation == "$host" ]]
cp VERSION "$TEST_ROOT/installed"
STUB
git -C "$tmp/repo" add .
git -C "$tmp/repo" -c user.name=test -c user.email=test@example.org commit -qm fixture
git -C "$tmp/repo" tag "$(cat VERSION)"
sed -e 's|^cfg=.*|cfg=$TEST_ROOT/cfg|' -e 's|^repo=.*|repo=$TEST_ROOT/repo|' \
  -e 's|^\[\[ $EUID .*|:|' -e 's|^exec 9>.*|:|' -e 's|^flock .*|:|' \
  -e 's|/opt/cleverdrop/VERSION|"$TEST_ROOT/installed"|g' setup.sh > "$tmp/check"
bash "$tmp/check" update
[[ $(bash "$tmp/check" version) == "$(cat VERSION)" ]]
bash "$tmp/check" update | grep -F 'Already installed'
CD_REINSTALL=1 bash "$tmp/check" update | grep -F 'Updating panel.example.org'
echo CD_HOST=invalid > "$tmp/cfg/server"
if bash "$tmp/check" update; then exit 1; fi
rm "$tmp/cfg/server"
if bash "$tmp/check" update; then exit 1; fi
echo 'CLI update and version OK'
