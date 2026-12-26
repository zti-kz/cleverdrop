"""Install a trusted hostname certificate using Hestia's own certificate command."""
import json
from pathlib import Path
import re
import socket
import ssl
import subprocess
import sys
import tempfile
import time

H = Path('/usr/local/hestia')
HOME_BASE = Path('/home')
CONFIG = Path('/etc/cleverdrop/server')
BACKUPS = Path('/var/lib/cleverdrop')
FILES = ('certificate.crt', 'certificate.key')


def command(*args, timeout=60):
    return subprocess.run(args, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          check=True, timeout=timeout).stdout


def served(host, port):
    # Always reach the local panel. SNI and peer validation use its real hostname.
    with socket.create_connection(('127.0.0.1', port), timeout=5) as conn:
        with ssl.create_default_context().wrap_socket(conn, server_hostname=host) as peer:
            return peer.getpeercert(binary_form=True)


def source(admin, host):
    folder = HOME_BASE / admin / 'conf/web' / host / 'ssl'
    pem = folder / (host + '.pem')
    key = folder / (host + '.key')
    if not pem.is_file() or not key.is_file():
        raise RuntimeError(f'Missing web certificate for {host}. Check DNS and SSL in HestiaCP.')
    command('openssl', 'verify', '-purpose', 'sslserver', '-verify_hostname', host,
            '-untrusted', pem, pem)
    pub = command('openssl', 'x509', '-in', pem, '-pubkey', '-noout')
    if pub != command('openssl', 'pkey', '-in', key, '-pubout'):
        raise RuntimeError('Hostname certificate and private key do not match')
    return command('openssl', 'x509', '-in', pem, '-outform', 'DER')


def restore(saved):
    for name in FILES:
        command('cp', '-p', saved / name, H / 'ssl' / name)
    command(H / 'nginx/sbin/hestia-nginx', '-t')
    command(H / 'bin/v-restart-service', 'hestia')
    for service in ('v-restart-mail', 'v-restart-ftp'):
        command(H / 'bin' / service)
    print('HestiaCP: previous certificate restored', file=sys.stderr)


def ensure(host, port, admin, check=False):
    if not re.fullmatch(r'[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+', host) or not 1 <= port <= 65535:
        raise RuntimeError('Invalid panel address')
    try:
        served(host, port)
        print(f'OK    HestiaCP TLS {host}:{port}')
        return
    except ssl.SSLCertVerificationError:
        if check:
            raise
    if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}', admin):
        raise RuntimeError('Invalid panel owner')
    if command('hostname','-f').decode().strip() != host:
        raise RuntimeError('Panel name differs from server hostname')
    owner = command(H / 'bin/v-search-domain-owner', host, 'web').decode().strip()
    if owner != admin:
        raise RuntimeError(f'Cannot replace panel TLS: {host} must be a web domain of {admin}')
    # Accept only an active Hestia administrator, including during CLI repair.
    profile = json.loads(command(H / 'bin/v-list-user', admin, 'json'))[admin]
    if profile.get('ROLE') != 'admin' or profile.get('SUSPENDED') != 'no':
        raise RuntimeError('Inactive or non-administrator hostname owner')
    expected = source(admin, host)
    for name in FILES:
        path = H / 'ssl' / name
        if path.is_symlink() or not path.is_file():
            raise RuntimeError('Custom panel certificate location; automatic replacement skipped')
    BACKUPS.mkdir(mode=0o700, parents=True, exist_ok=True)
    saved = Path(tempfile.mkdtemp(prefix='panel-tls-',dir=BACKUPS))
    for name in FILES:
        command('cp','-p',H / 'ssl' / name,saved / name)
    print(f'HestiaCP TLS backup: {saved}',flush=True)
    try:
        command(H / 'bin/v-update-host-certificate',admin,host,timeout=180)
        command(H / 'nginx/sbin/hestia-nginx','-t')
        for delay in (0,1,2,4):
            time.sleep(delay)
            try:
                if served(host,port) == expected:
                    print(f'OK    HestiaCP TLS installed: {host}:{port}')
                    return
            except OSError as exc:
                if delay==4:
                    raise RuntimeError(f"TLS verification failed: {exc}") from exc
        raise RuntimeError('Panel did not serve the expected certificate')
    except BaseException:
        restore(saved)
        raise


if __name__ == '__main__':
    try:
        if len(sys.argv)==4:
            ensure(sys.argv[1],int(sys.argv[2]),sys.argv[3])
        else:
            cfg=dict(line.split('=',1) for line in CONFIG.read_text().splitlines() if '=' in line)
            host,port=cfg['CD_PANEL'].rsplit(':',1)
            ensure(host,int(port),cfg['CD_ADMIN'],check=sys.argv[1]=='check')
    except (OSError, RuntimeError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(f'HestiaCP TLS: {exc}')

