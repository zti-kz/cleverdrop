#!/usr/bin/env bash
set -Eeuo pipefail
fail(){ echo "$*" >&2; exit 1; }
cfg=/etc/cleverdrop
CD_CHANNEL=stable
CD_SWITCH=0
case ${1:-install} in
  reinstall|reset|uninstall)
    [[ $EUID == 0 && -s $cfg/server ]] || fail 'Run as root on an installed server'
    if [[ $1 != reinstall ]]; then
      echo "All CleverDrop history and course progress will be archived. Sites and databases stay unchanged."
      if [[ $1 == uninstall ]]; then echo "Remove CleverDrop and restore the default domain proxy."; fi
      read -rp "Type $1 to confirm: " confirm
      [[ $confirm == "$1" ]] || fail 'Cancelled'
    fi
    exec python3 -I /opt/cleverdrop/maintenance.py "$1" ;;
  status) systemctl --no-pager status cleverdrop cleverdrop-agent; exit ;;
  logs) journalctl --no-pager -u cleverdrop -u cleverdrop-agent -n 80; exit ;;
  sql-limit)
    [[ $EUID == 0 && -s $cfg/server ]] || fail 'Run as root on an installed server'
    if [[ $# == 1 ]];then
      if [[ -f $cfg/sql-limit ]]; then cat "$cfg/sql-limit";else echo 128;fi
      exit
    fi
    [[ $# == 2 && $2 =~ ^[1-9][0-9]{1,2}$ ]] && (( $2 >= 64 && $2 <= 512 )) || fail 'Usage: cleverdrop sql-limit [64-512]'
    exec python3 -I /opt/cleverdrop/maintenance.py "sql-limit-$2" ;;
  sessions) exec /usr/bin/python3 -I /opt/cleverdrop/sessions.py "${2:-status}" ;;
  repair)
    [[ $EUID == 0 && -s $cfg/server ]] || fail 'Run as root on an installed server'
    exec 9>/run/cleverdrop-install.lock
    flock -n 9 || fail 'Installation already running'
    result=0
    python3 -I /opt/cleverdrop/repair.py repair || result=1
    python3 -I /opt/cleverdrop/panel_tls.py repair || result=1
    if (( result )); then exit 1; fi
    systemctl enable --now cleverdrop-renewal.timer
    python3 -I /opt/cleverdrop/panel_tls.py monitor || result=1
    exec 9>&-
    exec /usr/local/bin/cleverdrop doctor ;;
  doctor)
    [[ $EUID == 0 ]] || fail 'Run as root'
    failures=0
    if [[ -f /opt/cleverdrop/sessions.py ]]; then
      python3 -I /opt/cleverdrop/sessions.py status || failures=$((failures+1))
    fi
    if [[ -f /opt/cleverdrop/panel_tls.py ]]; then
      systemctl is-active --quiet cleverdrop-renewal.timer || failures=$((failures+1))
      python3 -I /opt/cleverdrop/panel_tls.py audit || failures=$((failures+1))
    fi
    if [[ -f /opt/cleverdrop/repair.py ]]; then
      python3 -I /opt/cleverdrop/repair.py doctor || failures=$((failures+1))
    fi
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
  ssh-check) exec /usr/bin/python3 -I /opt/cleverdrop/ssh_check.py ;;
  version) cat /opt/cleverdrop/VERSION; exit ;;
  test-update) CD_SWITCH=1; CD_CHANNEL=test CD_REINSTALL=1; set -- update ;;
  stable-update) CD_SWITCH=1; CD_CHANNEL=stable CD_REINSTALL=1; set -- update ;;
  update) [[ -s $cfg/server ]] || fail 'CleverDrop configuration not found';;
  install|panel-install|panel-enable) ;;
  *) fail 'Usage: cleverdrop [install|update|reinstall|reset|uninstall|version|doctor|repair|sql-limit|sessions|status|logs|ssh-check|panel-enable DOMAIN]' ;;
esac
[[ $EUID == 0 && -s /etc/hestiacp/hestia.conf ]] || fail 'Run as root on HestiaCP'
bootstrap=()
for cmd in git python3; do command -v "$cmd" >/dev/null || bootstrap+=("$cmd"); done
if (( ${#bootstrap[@]} )); then
  command -v apt-get >/dev/null || fail "Missing ${bootstrap[*]}"
  export DEBIAN_FRONTEND=noninteractive
  apt-get -o Acquire::Retries=2 update
  apt-get -y --no-remove --no-upgrade --no-install-recommends install "${bootstrap[@]}"
fi
exec 9>/run/cleverdrop-install.lock
flock -n 9 || fail 'Installation already running'
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
repo=https://github.com/zti-kz/cleverdrop.git
# Track published version tags, including beta releases.
tag=$(git ls-remote --tags --refs "$repo" 'v*' | sed 's|.*refs/tags/||' |
  grep -E '^v[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$' | sort -V | tail -1)
if [[ ${CD_REINSTALL:-} == 1 && $CD_SWITCH == 0 ]]; then
  tag=$(cat /opt/cleverdrop/VERSION)
  [[ $tag =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$ ]] || fail 'Invalid installed version'
fi
[[ -n $tag ]] || fail 'No CleverDrop release found'
if [[ -n ${CD_AUTO_TAG:-} ]]; then
  [[ $1 == update && $tag == "$CD_AUTO_TAG" ]] || fail 'Release changed, automatic update deferred'
  [[ $(/usr/local/hestia/bin/v-list-sys-hestia-autoupdate plain) == Enabled ]] || fail 'Automatic updates disabled'
fi
if [[ -n ${CD_PANEL_TAG:-} ]]; then
  [[ $tag == "$CD_PANEL_TAG" ]] || { echo 'Release changed. Review the new version in CleverDrop.' >&2; exit 42; }
fi
if [[ "$CD_CHANNEL" == test ]]; then tag=main; fi
echo "CleverDrop $tag"
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$tag" "$repo" "$tmp/src"
cd "$tmp/src"
[[ $tag == main || $(cat VERSION) == "$tag" ]] || fail 'Release version mismatch'
export GOMEMLIMIT=230MiB GOMAXPROCS=1 GOGC=40
if [[ ${1:-} == panel-enable ]]; then
  [[ ! -e $cfg/server && -n ${2:-} ]] || fail 'Use update for existing installations or provide a free domain'
  admin=$(python3 -I deploy/install_check.py admin)
  bash deploy/enable-panel.sh "$2" "$admin"
elif [[ ${1:-} == panel-install ]]; then
  [[ ! -e $cfg/server && ${CD_FRESH_ONLY:-} == 1 ]] || fail 'Requires panel bootstrap'
  bash install.sh
elif [[ -e $cfg/server ]]; then
  host=$(sed -n 's/^CD_HOST=//p' "$cfg/server")
  [[ $host =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ ]] || fail 'Invalid installed domain'
  if [[ -s $cfg/admin ]]; then export CD_ADMIN="$(cat "$cfg/admin")"; fi
  if [[ ${CD_REINSTALL:-} != 1 && -s /opt/cleverdrop/VERSION && $(cat /opt/cleverdrop/VERSION) == "$tag" ]]; then
    echo "Already installed: $tag"
    exit 0
  fi
  echo "Updating $host"
  if [[ $CD_SWITCH == 1 ]]; then
  backup=$(mktemp -d /var/lib/cleverdrop-install-XXXXXXXX)
  chmod 700 "$backup"
  cp -a /opt/cleverdrop "$backup/app"
  cp -a /etc/cleverdrop "$backup/config"
  echo "Installation backup $backup"
  fi
  CD_UPDATE_ONLY=1 bash install.sh <<< "$host"$'\n'"$host"
  if [[ $CD_SWITCH == 1 ]]; then
  printf '%s\n' "$CD_CHANNEL" > /opt/cleverdrop/CHANNEL
  git rev-parse HEAD > /opt/cleverdrop/COMMIT
  chmod 644 /opt/cleverdrop/CHANNEL /opt/cleverdrop/COMMIT
  fi
else
  [[ ${1:-install} == install ]] || fail 'Missing installation'
  bash install.sh </dev/tty
fi
