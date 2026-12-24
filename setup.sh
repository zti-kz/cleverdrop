#!/usr/bin/env bash
set -Eeuo pipefail
fail(){ echo "$*" >&2; exit 1; }
cfg=/etc/cleverdrop
case ${1:-install} in
  status) systemctl --no-pager status cleverdrop cleverdrop-agent; exit ;;
  logs) journalctl --no-pager -u cleverdrop -u cleverdrop-agent -n 80; exit ;;
  doctor)
    [[ $EUID == 0 ]] || fail 'Run as root'
    failures=0
    check() {
      local label=$1
      shift
      if "$@" >/dev/null 2>&1; then echo "OK    $label"; else echo "FAIL  $label"; failures=$((failures+1)); fi
    }
    check 'HestiaCP configuration' test -s /etc/hestiacp/hestia.conf
    check 'CleverDrop configuration' test -s "$cfg/server"
    check 'SSO key' test -s "$cfg/key"
    check 'HestiaCP bridge' test -s /usr/local/hestia/web/cleverdrop/index.php
    check 'phpMyAdmin Nginx include' test -s /etc/nginx/conf.d/phpmyadmin.inc
    if [[ ! -s /usr/share/phpmyadmin/hestia-sso.php ]]; then echo 'INFO  phpMyAdmin uses standard login'; fi
    check 'CLI' test -x /usr/local/bin/cleverdrop
    check 'Web service' systemctl is-active --quiet cleverdrop
    check 'Agent service' systemctl is-active --quiet cleverdrop-agent
    check 'Agent socket' test -S /run/cleverdrop/agent.sock
    check 'Nginx configuration' nginx -t
    check 'MariaDB socket' mariadb --no-defaults -uroot --socket=/run/mysqld/mysqld.sock -e 'SELECT 1'
    host=$(sed -n 's/^CD_HOST=//p' "$cfg/server" 2>/dev/null || true)
    if [[ $host =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ ]]; then
      check 'Local web socket' curl -fsS --max-time 5 --unix-socket /run/cleverdrop-web/web.sock "http://$host/"
      check 'HTTPS' curl -fsS --max-time 8 "https://$host/"
    else
      echo 'FAIL  Installed domain'; failures=$((failures+1))
    fi
    echo "Failed checks: $failures"
    exit "$((failures>0))" ;;
  trust-ssh|untrust-ssh)
    [[ $EUID == 0 ]] || fail 'Run as root'
    exec /usr/bin/python3 -I /opt/cleverdrop/trust.py "$1" ;;
  preview-enable)
    [[ $EUID == 0 ]] || fail 'Run as root'
    [[ -x /usr/bin/docker ]] || fail 'Docker Engine required for preview'
    exec /usr/bin/docker build --pull -t cleverdrop-preview:1 /opt/cleverdrop/preview ;;
  version) cat /opt/cleverdrop/VERSION; exit ;;
  update) [[ -s $cfg/server ]] || fail 'CleverDrop configuration not found';;
  install) ;;
  *) fail 'Usage: cleverdrop [install|update|version|doctor|status|logs|preview-enable|trust-ssh|untrust-ssh]' ;;
esac
[[ $EUID == 0 && -s /etc/hestiacp/hestia.conf ]] || fail 'Run as root on HestiaCP'
command -v git >/dev/null || fail 'Install git first'
exec 9>/run/cleverdrop-install.lock
flock -n 9 || fail 'Installation already running'
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
repo=https://github.com/zti-kz/cleverdrop.git
# Track published version tags, including beta releases.
tag=$(git ls-remote --tags --refs "$repo" 'v*' | sed 's|.*refs/tags/||' |
  grep -E '^v[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$' | sort -V | tail -1)
[[ -n $tag ]] || fail 'No CleverDrop release found'
echo "CleverDrop $tag"
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$tag" "$repo" "$tmp/src"
cd "$tmp/src"
[[ $(cat VERSION) == "$tag" ]] || fail 'Release version mismatch'
export GOMEMLIMIT=230MiB GOMAXPROCS=1 GOGC=40
if [[ -e $cfg/server ]]; then
  host=$(sed -n 's/^CD_HOST=//p' "$cfg/server")
  [[ $host =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ ]] || fail 'Invalid installed domain'
  if [[ -s $cfg/admin ]]; then export CD_ADMIN="$(cat "$cfg/admin")"; fi
  echo "Updating $host"
  CD_UPDATE_ONLY=1 bash install.sh <<< "$host"$'\n'"$host"
else
  [[ ${1:-install} == install ]] || fail 'Missing installation'
  bash install.sh </dev/tty
fi
