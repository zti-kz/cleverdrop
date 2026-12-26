#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
H=/usr/local/hestia
export PATH="$H/bin:/usr/local/go/bin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
fail(){ echo "$*" >&2; exit 1; }
[[ $EUID == 0 && -f /etc/hestiacp/hestia.conf ]] || fail 'Run as root on HestiaCP'
python3 -I deploy/sessions.py status
python3 -I deploy/repair.py dependencies
for tool in python3 openssl curl nginx systemctl mariadb mariadb-dump v-list-user v-search-domain-owner v-change-web-domain-proxy-tpl; do command -v "$tool" >/dev/null || fail "Missing $tool"; done
getent passwd hestiaweb >/dev/null || fail 'Panel user hestiaweb missing'
mariadb --no-defaults -uroot --socket=/run/mysqld/mysqld.sock -e 'SELECT VERSION()'
panel=$(hostname -f)
port=$(awk -F"'" '/^BACKEND_PORT=/{print $2}' /etc/hestiacp/hestia.conf)
port=${port:-8083}
pma=$(awk -F"'" '/^DB_PMA_ALIAS=/{print $2}' /etc/hestiacp/hestia.conf)
pma=${pma:-phpmyadmin}
[[ $pma =~ ^[a-zA-Z0-9_-]+$ ]] || fail 'Invalid phpMyAdmin alias'
read -rp "CleverDrop domain [$panel]: " host
host=${host:-$panel}
for n in "$host" "$panel"; do [[ $n =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ ]] || fail 'Invalid FQDN'; done
[[ $port =~ ^[0-9]+$ ]] || fail 'Invalid panel port'
getent hosts "$host" >/dev/null || fail 'Configure DNS first'
owner=$(v-search-domain-owner "$host" web || true)
admin=$(python3 -I deploy/install_check.py admin "$owner")
echo "HestiaCP: $admin · $host"
[[ $admin =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]] || fail 'Invalid owner'
[[ -z $owner || $owner == "$admin" ]] || fail "Domain belongs to $owner"
dir="/home/$admin/web/$host"
if [[ ${CD_FRESH_ONLY:-} == 1 && ( -n $owner || -e $dir || -L $dir ) ]];then fail 'Panel install requires a free domain';fi
cfg=/etc/cleverdrop
if [[ -e $cfg/server ]]; then
  grep -Fxq "CD_HOST=$host" "$cfg/server" || fail 'Existing installation uses a different domain'
  echo 'Update mode. Existing web directory will not be cleared.'
  update=1
fi
if [[ ${CD_UPDATE_ONLY:-} == 1 && ( -z ${update:-} || -z $owner ) ]]; then fail 'Existing domain and configuration required for update'; fi
if [[ -e $H/web/cleverdrop/index.php ]];then grep -q 'CleverDrop SSO' "$H/web/cleverdrop/index.php" || fail 'Panel path in use';fi
# Also applies when the updater was started by an older panel unit.
panel_build_env() {
  export HOME=$1
  export GOPATH="${GOPATH:-$HOME/go}"
  export GOMODCACHE="${GOMODCACHE:-$GOPATH/pkg/mod}"
  export GOCACHE="${GOCACHE:-$HOME/.cache/go-build}"
}
panel_build_env /root
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
if ! command -v go >/dev/null || ! go version | grep -Eq 'go1\.(2[5-9]|[3-9][0-9])\.';then
  arch=$(dpkg --print-architecture)
  python3 - "$tmp" "$arch" <<'PY'
import json, urllib.request, hashlib, pathlib, sys, shutil
p=pathlib.Path(sys.argv[1])/'go.tar.gz'
release=json.load(urllib.request.urlopen("https://go.dev/dl/?mode=json"))[0]
item=next(i for i in release['files'] if i['os']=='linux' and i['arch']==sys.argv[2] and i['kind']=='archive')
with urllib.request.urlopen('https://go.dev/dl/'+item['filename']) as f,p.open('wb') as out: shutil.copyfileobj(f,out)
if hashlib.sha256(p.read_bytes()).hexdigest()!=item['sha256']: raise SystemExit('Invalid Go download')
PY
  tar -xzf "$tmp/go.tar.gz" -C "$tmp"
  export PATH="$tmp/go/bin:$PATH"
fi
CGO_ENABLED=0 go build -mod=readonly -trimpath -o "$tmp/cleverdrop" .
echo "Panel https://$panel:$port  →  CleverDrop https://$host"
if [[ -n $owner ]];then
  python3 -I deploy/install_check.py root "$admin" "$host"
  [[ $(realpath "$dir/public_html") == "$dir/public_html" && -d $dir/public_html ]] || fail 'Unsupported web root'
  if [[ -z ${update:-} ]];then echo 'Existing public_html will be archived and cleared. Databases stay unchanged.';fi
fi
echo "Panel TLS: $panel:$port. If untrusted, HestiaCP may restart panel, mail and FTP."
read -rp "Type $host to continue: " ok
[[ $ok == "$host" ]] || fail 'Cancelled'
sessions=no
if [[ -z ${update:-} && -t 0 && ! -e /etc/cron.d/home-php-sessions ]]; then
  echo 'Очистка /home/*/tmp/sess_* в 03:17: файлы без изменений больше 24 часов. Возможен выход из долгих сеансов.'
  read -rp 'Включить ежедневную очистку PHP-сессий всех пользователей? [y/N] ' sessions || sessions=no
fi
python3 -I deploy/repair.py php
if [[ -z $owner ]];then v-add-web-domain "$admin" "$host"; fi
ssl=$(python3 -I deploy/install_check.py ssl "$admin" "$host")
if [[ $ssl == no ]]; then
  v-add-letsencrypt-domain "$admin" "$host"
fi
if ! python3 -I deploy/panel_tls.py "$panel" "$port" "$admin"; then
  echo "WARNING: Panel HTTPS requires attention. Check DNS and certificate for $panel, then run cleverdrop repair." >&2
fi
id cleverdrop >/dev/null 2>&1 || useradd --system --user-group --home-dir /nonexistent --shell /usr/sbin/nologin cleverdrop
[[ $(id -u cleverdrop) -lt 1000 && $(id -u cleverdrop) -ne 0 ]] || fail 'Reserved service username already used'
install -d -m 700 "$cfg" /var/lib/cleverdrop
install -d -m 755 /opt/cleverdrop "$H/web/cleverdrop"
umask 077
openssl rand -hex 32 > "$cfg/key"
printf 'CD_HOST=%s\nCD_PANEL=%s:%s\nCD_PMA_ALIAS=%s\nCD_ADMIN=%s\n' "$host" "$panel" "$port" "$pma" "$admin" > "$cfg/server"
python3 - "$host" > "$tmp/index.php" <<'PYTHON'
from pathlib import Path
import sys
print(Path("deploy/index.php").read_text().replace("@HOST@",sys.argv[1]).replace("@KEY@",Path("/etc/cleverdrop/key").read_text().strip()))
PYTHON
sed "s/@HOST@/$host/g" deploy/modal.php > "$tmp/modal.php"
install -m 640 -o root -g hestiaweb "$tmp/modal.php" "$H/web/cleverdrop/modal.php"
install -m 640 -o root -g hestiaweb "$tmp/index.php" "$H/web/cleverdrop/index.php"
install -m 755 "$tmp/cleverdrop" /opt/cleverdrop/cleverdrop
install -m 644 deploy/cleverdrop.*tpl "$H/data/templates/web/nginx/"
install -m 644 deploy/sessions.py /opt/cleverdrop/sessions.py
install -m 644 deploy/cleverdrop-renewal.timer /etc/systemd/system/
install -m 644 deploy/cleverdrop-sessions.timer /etc/systemd/system/
install -m 644 deploy/*.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable cleverdrop-agent cleverdrop
systemctl restart cleverdrop-agent
systemctl restart cleverdrop
sleep 1
systemctl is-active --quiet cleverdrop
systemctl is-active --quiet cleverdrop-agent
curl --fail --silent --unix-socket /run/cleverdrop-web/web.sock "http://$host/" >/dev/null
if [[ -n $owner ]];then
  archive="/var/lib/cleverdrop/before-$host-$(date +%s).tar.gz"
  runuser -u "$admin" -- tar -czf - -C "$dir" public_html > "$archive"
  tar -tzf "$archive" >/dev/null
  echo "Backup $archive"
fi
umask 022
v-change-web-domain-proxy-tpl "$admin" "$host" cleverdrop
nginx -t
systemctl reload nginx
ip=$(python3 -I deploy/install_check.py ip "$admin" "$host")
# Read the entire response before matching. An early grep exit breaks curl under pipefail.
verify_proxy() {
  local page="$tmp/proxy.html" version
  version=$(cat VERSION) || return 1
  curl --resolve "$host:443:$ip" --max-time 30 -fsS -o "$page" "https://$host/" || return 1
  grep -Fq 'CleverDrop for HestiaCP' "$page" &&
    grep -Fq ">$version</a> · <span data-i=\"installed\">" "$page"
}
verified=0
for delay in 1 2 4; do
  if verify_proxy; then verified=1; break; fi
  sleep "$delay"
done
[[ ${verified:-} == 1 ]] || verify_proxy || fail 'HTTPS verification failed. Check the domain, certificate and proxy response. CLI and VERSION were not updated.'
if [[ -n $owner && -z ${update:-} ]]; then
  runuser -u "$admin" -- find "$dir/public_html" -xdev -mindepth 1 -delete
fi
printf '%s\n' "$admin" > "$cfg/admin"
install -m 644 deploy/panel_tls.py /opt/cleverdrop/panel_tls.py
install -m 644 deploy/maintenance.py /opt/cleverdrop/maintenance.py
install -m 644 deploy/repair.py /opt/cleverdrop/repair.py
install -m 644 deploy/ssh_check.py /opt/cleverdrop/ssh_check.py
install -m 755 setup.sh /usr/local/bin/cleverdrop
install -m 644 VERSION /opt/cleverdrop/VERSION
bash deploy/enable-panel.sh "$host" "$admin"
systemctl enable --now cleverdrop-renewal.timer
python3 -I /opt/cleverdrop/panel_tls.py monitor || echo 'WARNING: Check HestiaCP certificate renewal with cleverdrop doctor.' >&2
case "$sessions" in
  y|Y|yes|Yes|да|Да) python3 -I /opt/cleverdrop/sessions.py enable || echo 'Session timer not enabled' >&2 ;;
esac
if [[ -f /etc/nginx/conf.d/phpmyadmin.inc ]]; then
  code=$(curl --resolve "$host:443:$ip" --max-time 10 -sS -o /dev/null -w '%{http_code}' "https://$host/$pma/") || code=000
  echo "phpMyAdmin HTTPS: $code"
  if [[ ! -f /usr/share/phpmyadmin/hestia-sso.php ]]; then echo 'phpMyAdmin: standard login (SSO not installed)'; fi
fi
if [[ -f /opt/cleverdrop-panel/status ]] && grep -Fxq error /opt/cleverdrop-panel/status; then
  echo done > /opt/cleverdrop-panel/status
fi
echo "CleverDrop $(cat VERSION) https://$host"

