#!/usr/bin/env bash
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ! -e /opt/cleverdrop-panel ]]
sudo useradd --system --user-group hestiaweb
sudo bash deploy/enable-panel.sh drop.test admin
hook=/usr/local/hestia/web/js/custom_scripts/cleverdrop-menu.php
sudo -u hestiaweb php -r '$_SESSION=["userContext"=>"admin","user"=>"admin","VERSION"=>"1"]; include $argv[1];' "$hook" | grep -Fq '/cleverdrop-admin/'
test -z "$(sudo -u hestiaweb php -r '$_SESSION=["userContext"=>"admin","user"=>"admin","VERSION"=>"1","look"=>"student"]; include $argv[1];' "$hook")"
p=/opt/cleverdrop-panel
# Exercise the real path trigger, with a recording installer instead of live DNS.
sudo tee "$p/setup" >/dev/null <<'STUB'
#!/bin/bash
set -eu
if [[ $1 == panel-install ]]; then
 read -r host
 read -r confirm
 [[ $CD_ADMIN == admin && $CD_FRESH_ONLY == 1 && $host == drop.test && $confirm == drop.test ]]
else
 [[ $1 == update && $CD_PANEL_TAG == v1.0.2 ]]
fi
echo "$1" >> /opt/cleverdrop-panel/results
STUB
sudo mv /etc/cleverdrop/server /etc/cleverdrop/server.ci
for mode in panel-install update; do
 if [[ $mode == update ]]; then sudo mv /etc/cleverdrop/server.ci /etc/cleverdrop/server; fi
 sudo rm -f /opt/cleverdrop-panel/status
  if [[ $mode == update ]]; then
    sudo install -d /opt/cleverdrop
    echo v1.0.1 | sudo tee /opt/cleverdrop/VERSION >/dev/null
    echo v1.0.2 | sudo -u hestiaweb tee "$p/request" >/dev/null
  else
    echo start | sudo -u hestiaweb tee "$p/request" >/dev/null
  fi
 for i in {1..40}; do
  if grep -q done "$p/status" 2>/dev/null; then break; fi
  sleep .25
 done
 grep -q done "$p/status" || { sudo journalctl -u cleverdrop-panel -n 20; exit 1; }
 [[ $(tail -1 "$p/results") == "$mode" ]]
done
