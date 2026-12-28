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
  if [[ -z ${CD_AUTO_TAG:-} && -s /opt/cleverdrop/VERSION ]]; then
    # Only compare against the reviewed tag. setup still resolves the release independently.
    IFS= read -r -n 64 reviewed < "$p/request"
    if [[ $reviewed == test || $reviewed == stable ]]; then
      "$p/setup" "$reviewed-update"
      echo done > "$p/status"
      trap - EXIT
      exit 0
    fi
    [[ $reviewed =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$ ]]
    export CD_PANEL_TAG="$reviewed"
  fi
  result=0
  "$p/setup" update || result=$?
  if [[ $result == 42 && -n ${reviewed:-} ]]; then
    # Refresh release notes only, even during the automatic installation hour.
    python3 -I -c 'import runpy; runpy.run_path("/opt/cleverdrop-panel/auto.py")["check"](-1)' || echo "Release refresh failed" >&2
    echo "changed:$reviewed" > "$p/status"
    trap - EXIT
    exit 0
  fi
  if (( result )); then exit "$result"; fi
else
  export CD_FRESH_ONLY=1
  printf '%s\n%s\n' "$host" "$host" | "$p/setup" panel-install
fi
echo done > "$p/status"
trap - EXIT
