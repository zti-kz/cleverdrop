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
CD_ADMIN=admin
CD_PANEL=drop.test:8083' | sudo tee /etc/cleverdrop/server >/dev/null
openssl rand -hex 32 | sudo tee /etc/cleverdrop/key >/dev/null
fixture(){
  printf '#!/bin/sh\necho %s\n' "'$2'" | sudo tee "/usr/local/hestia/bin/v-list-$1" >/dev/null
  sudo chmod +x "/usr/local/hestia/bin/v-list-$1"
}
fixture user '{"admin":{"SUSPENDED":"no","ROLE":"admin"},"cdstudent":{"SUSPENDED":"no","ROLE":"user"}}'
sudo install -d /usr/local/hestia/data/users/cdstudent
echo "DOMAIN='lesson.test' CUSTOM_DOCROOT='' SUSPENDED='no'
DOMAIN='hidden.test' CUSTOM_DOCROOT='' SUSPENDED='yes'" | sudo tee /usr/local/hestia/data/users/cdstudent/web.conf >/dev/null
fixture users '{"admin":{"SUSPENDED":"no","ROLE":"admin"},"cdstudent":{"SUSPENDED":"no","ROLE":"user"}}' 
php_backend=$(php -r 'echo "PHP-".PHP_MAJOR_VERSION."_".PHP_MINOR_VERSION;')
test -x "/usr/bin/php$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')"
fixture web-domain-errorlog 'PHP Warning: fixture'
fixture web-domains '{"lesson.test":{"BACKEND":"'"$php_backend"'","SUSPENDED":"no","DOCUMENT_ROOT":"/home/cdstudent/web/lesson.test/public_html/"}}'
fixture databases '{"cdstudent_db":{"SUSPENDED":"no","HOST":"localhost","TYPE":"mysql"}}'
fixture user-ips $'10.0.0.1\tuser\tshared\thost\t192.0.2.4'
fixture web-templates-backend '["PHP-8_2","default","other"]'
fixture web-domain '{"lesson.test":{"SSL_FORCE":"yes","SSL":"yes"}}'
sudo tee /usr/local/hestia/bin/v-add-web-domain >/dev/null <<'CMD'
#!/bin/bash
set -eu
[[ "$1" == cdstudent && "$2" == fresh.test && "$5" == none ]]
install -d -o cdstudent -g cdstudent -m 551 /home/cdstudent/web/fresh.test
install -d -o cdstudent -g www-data -m 751 /home/cdstudent/web/fresh.test/public_html
php_backend=$(php -r 'echo "PHP-".PHP_MAJOR_VERSION."_".PHP_MINOR_VERSION;')
cat >/usr/local/hestia/bin/v-list-web-domains <<SITES
#!/bin/bash
echo '{"lesson.test":{"BACKEND":"$php_backend","SUSPENDED":"no","DOCUMENT_ROOT":"/home/cdstudent/web/lesson.test/public_html/"},"fresh.test":{"IP":"127.0.0.1","BACKEND":"PHP-8_2","SUSPENDED":"no","DOCUMENT_ROOT":"/home/cdstudent/web/fresh.test/public_html/"}}'
SITES
CMD
sudo tee /usr/local/hestia/bin/v-add-database >/dev/null <<'CMD'
#!/bin/bash
set -eu
[[ "$1" == cdstudent && "$2" == "$3" && "$2" =~ ^cd[a-f0-9]+$ && "$6" == localhost ]]
cat >/usr/local/hestia/bin/v-list-databases <<DB
#!/bin/bash
echo '{"cdstudent_db":{"SUSPENDED":"no","HOST":"localhost","TYPE":"mysql"},"cdstudent_$2":{"SUSPENDED":"no","HOST":"localhost","TYPE":"mysql"}}'
DB
CMD
sudo tee /usr/local/hestia/bin/v-change-web-domain-backend-tpl >/dev/null <<'CMD'
#!/bin/bash
[[ "$*" == "cdstudent fresh.test PHP-8_2" ]]
CMD
sudo tee /usr/local/hestia/bin/v-purge-nginx-cache >/dev/null <<'CMD'
#!/bin/bash
[[ "$*" == "cdstudent fresh.test no" ]]
CMD
sudo chmod +x /usr/local/hestia/bin/v-{add-web-domain,add-database,change-web-domain-backend-tpl,purge-nginx-cache}
sudo mariadb -e 'CREATE DATABASE cdstudent_db; CREATE TABLE cdstudent_db.lesson(id int); INSERT INTO cdstudent_db.lesson VALUES (1)'
sudo install -m 644 deploy/*.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start cleverdrop
trap 'sudo journalctl -u cleverdrop -u cleverdrop-agent -n 25 --no-pager' ERR
sleep 1
sudo install -m 644 deploy/maintenance.py /opt/cleverdrop/maintenance.py
sudo python3 .github/service.py
