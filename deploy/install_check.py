"""Validate Hestia installation inputs without logging private CLI responses."""
import ipaddress
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path('/usr/local/hestia')


def read_cli(kind, *args):
    cmd = 'v-list-' + kind
    try:
        result = subprocess.run([str(ROOT / 'bin' / cmd), *args, 'json'],
                                capture_output=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        raise SystemExit(f'HestiaCP: {cmd} недоступна или не ответила за 30 с.')
    label = ' '.join([cmd, *args, 'json'])
    if result.returncode:
        raise SystemExit(f'HestiaCP: {label} — код ошибки {result.returncode}.')
    try:
        obj = json.loads(result.stdout)
    except (ValueError, UnicodeError):
        msg = 'некорректный JSON' if result.stdout.strip() else 'пустой ответ'
        raise SystemExit(f'HestiaCP: {label} — {msg}.')
    if not isinstance(obj, dict):
        raise SystemExit(f'HestiaCP: {label} — ожидался объект JSON.')
    return obj


def configured_admin():
    for file in (ROOT / 'conf/hestia.conf', Path('/etc/hestiacp/hestia.conf')):
        if not file.exists():
            continue
        for line in file.read_text().splitlines():
            if re.match(r'^\s*ROOT_USER\s*=', line):
                value = line.split('=', 1)[1].strip().strip("'\"")
                if value:
                    return value
    return ''


def active(row):
    return isinstance(row, dict) and row.get('ROLE') == 'admin' and row.get('SUSPENDED') == 'no'


def select_admin(owner):
    explicit = os.environ.get('CD_ADMIN')
    if explicit:
        if owner and owner != explicit:
            raise SystemExit('HestiaCP: выбранный администратор не владеет доменом.')
        return explicit
    if owner:
        return owner
    configured = configured_admin()
    if configured:
        return configured
    users = read_cli('users')
    names = sorted(k for k, v in users.items() if active(v)
                   and re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}', k))
    if len(names) == 1:
        return names[0]
    if not names:
        raise SystemExit('HestiaCP: нет активных администраторов.')
    if sys.stdin.isatty():
        print('Администраторы HestiaCP: ' + ', '.join(names), file=sys.stderr)
        print('Введите логин администратора: ', end='', file=sys.stderr, flush=True)
        name = sys.stdin.readline().strip()
        if name in names:
            return name
    raise SystemExit('HestiaCP: требуется однозначный выбор администратора.')


def admin(owner=''):
    name = select_admin(owner)
    if not re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}', name):
        raise SystemExit('Недопустимый логин администратора HestiaCP.')
    user = read_cli('user', name).get(name)
    if not active(user):
        raise SystemExit(f'HestiaCP: {name} не найден или не является активным администратором.')
    return name


def domain(action, user, host):
    row = read_cli('web-domains', user).get(host)
    if not isinstance(row, dict) or row.get('SUSPENDED') != 'no':
        raise SystemExit(f'HestiaCP: нет активного сайта {host} у {user}.')
    if action == 'root':
        if str(row.get('DOCUMENT_ROOT')).rstrip('/') != f'/home/{user}/web/{host}/public_html':
            raise SystemExit('Нестандартный каталог сайта. Установка остановлена.')
    elif action == 'ssl':
        if row.get('SSL') not in ('yes', 'no'):
            raise SystemExit('HestiaCP: неизвестное состояние SSL.')
        return row['SSL']
    elif action == 'ip':
        try:
            return str(ipaddress.ip_address(str(row.get('IP'))))
        except ValueError:
            raise SystemExit('HestiaCP: некорректный IP сайта.')


if __name__ == '__main__':
    if sys.argv[1] == 'admin':
        try:
            print(admin(sys.argv[2] if len(sys.argv)>2 else ''))
        except SystemExit as error:
            raise SystemExit(f'{error}\nПроверьте логин через /usr/local/hestia/bin/v-list-users plain. '
                             'Для выбора администратора выполните export CD_ADMIN=LOGIN и повторите установку.')
    else:
        value = domain(*sys.argv[1:])
        if value:
            print(value)

