#!/usr/bin/env bash
set -Eeuo pipefail
host=$1
admin=$2
[[ $EUID == 0 && $host =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ && $admin =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]]
p=/opt/cleverdrop-panel
www=/usr/local/hestia/web/cleverdrop-admin
if [[ -e $www/index.php ]]; then grep -Fq 'CleverDrop management.' "$www/index.php" || exit 1; fi
install -d -m 755 "$p" "$www"
platform=$(. /etc/os-release; printf '%s%s (%s)' "$ID" "$VERSION_ID" "$(dpkg --print-architecture)")
printf '%s\n' "$platform" > "$p/platform"
chmod 644 "$p/platform"
printf '%s\n' "$host" > "$p/host"
printf '%s\n' "$admin" > "$p/admin"
install -m 755 deploy/panel-job.sh "$p/job"
install -m 755 setup.sh "$p/setup"
if [[ ! -f $p/request ]]; then install -o root -g hestiaweb -m 0620 /dev/null "$p/request"; fi
sed -e "s/@HOST@/$host/g" -e "s/@ADMIN@/$admin/g" deploy/admin.php > "$p/page"
# Keep the panel URL available while the browser is polling during an upgrade.
page_tmp=$(mktemp "$www/.cd-XXXXXXXX.php")
install -m 640 -o root -g hestiaweb "$p/page" "$page_tmp"
mv -fT "$page_tmp" "$www/index.php"
custom=/usr/local/hestia/web/js/custom_scripts
if [[ ! -d $custom ]]; then install -d -m 755 "$custom"; fi
sed "s/@ADMIN@/$admin/g" deploy/shortcut.php > "$p/shortcut"
install -m 640 -o root -g hestiaweb "$p/shortcut" "$custom/cleverdrop-menu.php"
install -m 644 deploy/cleverdrop-panel.path /etc/systemd/system/
install -m 644 deploy/panel.unit /etc/systemd/system/cleverdrop-panel.service
install -m 644 deploy/auto.py "$p/auto.py"
install -m 644 deploy/auto.unit /etc/systemd/system/cleverdrop-check.service
install -m 644 deploy/cleverdrop-check.timer /etc/systemd/system/
systemctl daemon-reload
if [[ -s /opt/cleverdrop/VERSION ]]; then
  systemctl enable --now cleverdrop-check.timer
fi
systemctl enable cleverdrop-panel.path
if ! systemctl is-active --quiet cleverdrop-panel.path; then systemctl start cleverdrop-panel.path; fi
echo 'HestiaCP: /cleverdrop-admin/'
