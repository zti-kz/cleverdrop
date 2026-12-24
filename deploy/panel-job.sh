#!/usr/bin/env bash
set -Eeuo pipefail
p=/opt/cleverdrop-panel
umask 022
exec 8>/run/cleverdrop-panel.lock
flock -n 8 || exit 0
trap 'echo error > "$p/status"' EXIT
echo running > "$p/status"
export CD_ADMIN="$(cat "$p/admin")"
host=$(cat "$p/host")
if [[ -s /etc/cleverdrop/server ]]; then
  grep -Fxq "CD_HOST=$host" /etc/cleverdrop/server
  "$p/setup" update
else
  export CD_FRESH_ONLY=1
  printf '%s\n%s\n' "$host" "$host" | "$p/setup" panel-install
fi
echo done > "$p/status"
trap - EXIT
