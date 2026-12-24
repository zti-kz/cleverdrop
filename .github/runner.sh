#!/usr/bin/env bash
# Disposable GitHub runner only. Use actual systemd units with Hestia CLI fixtures.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ! -e /usr/local/hestia && ! -e /etc/cleverdrop ]]
go build -o "$RUNNER_TEMP/cleverdrop" .
sudo install -D "$RUNNER_TEMP/cleverdrop" /opt/cleverdrop/cleverdrop
sudo useradd --system --user-group cleverdrop
sudo useradd -m cdstudent
sudo install -d -o cdstudent -g cdstudent -m 551 /home/cdstudent/web/lesson.test
sudo install -d -o cdstudent -g www-data -m 751 /home/cdstudent/web/lesson.test/public_html
sudo -u cdstudent truncate -s 75M /home/cdstudent/web/lesson.test/public_html/large.bin
echo demo | sudo -u cdstudent tee /home/cdstudent/web/lesson.test/public_html/index.html >/dev/null
sudo install -d /etc/cleverdrop /usr/local/hestia/bin
echo 'CD_HOST=drop.test
CD_PANEL=drop.test:8083' | sudo tee /etc/cleverdrop/server >/dev/null
openssl rand -hex 32 | sudo tee /etc/cleverdrop/key >/dev/null
fixture(){
  printf '#!/bin/sh\necho %s\n' "'$2'" | sudo tee "/usr/local/hestia/bin/v-list-$1" >/dev/null
  sudo chmod +x "/usr/local/hestia/bin/v-list-$1"
}
fixture user '{"admin":{"SUSPENDED":"no","ROLE":"admin"},"cdstudent":{"SUSPENDED":"no","ROLE":"user"}}'
fixture users '{"admin":{"SUSPENDED":"no","ROLE":"admin"},"cdstudent":{"SUSPENDED":"no","ROLE":"user"}}' 
php_backend=$(php -r 'echo "PHP-".PHP_MAJOR_VERSION."_".PHP_MINOR_VERSION;')
test -x "/usr/bin/php$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')"
fixture web-domain-errorlog 'PHP Warning: fixture'
fixture web-domains '{"lesson.test":{"BACKEND":"'"$php_backend"'","SUSPENDED":"no","DOCUMENT_ROOT":"/home/cdstudent/web/lesson.test/public_html/"}}'
fixture databases '{"cdstudent_db":{"SUSPENDED":"no","HOST":"localhost","TYPE":"mysql"}}'
sudo mariadb -e 'CREATE DATABASE cdstudent_db; CREATE TABLE cdstudent_db.lesson(id int); INSERT INTO cdstudent_db.lesson VALUES (1)'
sudo install -m 644 deploy/*.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start cleverdrop
trap 'sudo journalctl -u cleverdrop -u cleverdrop-agent -n 25 --no-pager' ERR
sleep 1
sudo python3 .github/service.py
