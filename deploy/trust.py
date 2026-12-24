"""Admin-only SSH exception. Never called from the web process or during install."""
import ast
import fcntl
import ipaddress
import os
from pathlib import Path
import subprocess
import sys
import tempfile

JAIL = 'ssh-iptables'
TARGET = Path('/etc/fail2ban/jail.d/zz-cleverdrop-ssh.local')
CLIENT = ['/usr/bin/fail2ban-client']
MARK = '# CleverDrop: dedicated SSH client '

def client(*args):
    return subprocess.check_output([*CLIENT, *args], text=True, timeout=35)

def configured():
    ips = set()
    for line in client('-d').splitlines():
        if not line.startswith('['):
            continue
        row = ast.literal_eval(line)
        if row[:3] == ['set', JAIL, 'addignoreip']:
            ips.update(row[3:])
    return ips

def source():
    parts = os.environ.get('SSH_CONNECTION', '').split()
    if len(parts) != 4 or os.environ.get('SSH_ORIGINAL_COMMAND'):
        raise ValueError('Run from your own direct SSH session')
    ip = ipaddress.ip_address(parts[0])
    if not ip.is_global or ip.is_multicast or '%' in parts[0]:
        raise ValueError('A dedicated public IP is required. No gateways or private networks.')
    return str(ip)

def save(data):
    if data is None:
        TARGET.unlink(missing_ok=True)
        return
    with tempfile.NamedTemporaryFile(dir=TARGET.parent,delete=False) as tmp:
        tmp.write(data)
    os.replace(tmp.name,TARGET)

def update(add):
    if TARGET.is_symlink():
        raise ValueError('Unexpected symlink')
    old = TARGET.read_bytes() if TARGET.exists() else None
    if old is not None and not old.startswith(MARK.encode()):
        raise ValueError('Existing file is not managed by CleverDrop')
    client('status',JAIL)
    before = configured()
    if add:
        ip = source()
        if old and old.splitlines()[0].decode() != MARK + ip:
            raise ValueError('A different IP is configured. Run cleverdrop untrust-ssh first.')
        if not old and ip in before:
            print('Already configured outside CleverDrop')
            return
        if old and ip in before:
            print('Already configured:',ip)
            return
        inherit = '%(known/ignoreip)s ' if before else ''
        data = f'{MARK}{ip}\n[{JAIL}]\nignoreip = {inherit}{ip}\n'.encode()
    else:
        if not old:
            print('No CleverDrop exception')
            return
        ip = str(ipaddress.ip_address(old.splitlines()[0].decode()[len(MARK):]))
        data = None
    try:
        save(data)
        client('-t')
        after = configured()
        if (add and after != before | {ip}) or not (before-{ip}) <= after:
            raise ValueError('Cannot preserve existing exceptions')
        client('reload',JAIL)
        if add and ip not in client('get',JAIL,'ignoreip').split():
            raise ValueError('The SSH exception was not applied')
    except BaseException:
        save(old)
        client('reload',JAIL)
        raise
    print('SSH exception enabled:' if add else 'CleverDrop exception removed:',ip)
    if add and ip in client('get',JAIL,'banip').split():
        client('set',JAIL,'unbanip',ip)
        print('Cleared the SSH ban for this IP')
    print('Other jails and firewall rules were not changed.')

if __name__=='__main__':
    if os.geteuid()!=0 or sys.argv[1:] not in (['trust-ssh'],['untrust-ssh']):
        sys.exit('Run cleverdrop trust-ssh or cleverdrop untrust-ssh as root')
    try:
        with open('/run/cleverdrop-trust.lock','a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX)
            update(sys.argv[1]=='trust-ssh')
    except (OSError, ValueError, subprocess.SubprocessError) as e:
        sys.exit(str(e))
