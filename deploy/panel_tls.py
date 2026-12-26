"""Install a trusted hostname certificate using Hestia's own certificate command."""
import json
import os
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


def ensure(host, port, admin, check=False, replace=None):
    if not re.fullmatch(r'[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+', host) or not 1 <= port <= 65535:
        raise RuntimeError('Invalid panel address')
    try:
        actual=served(host, port)
        if replace is None or actual!=replace:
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


# The system timer and repair command use the same installation lock.
DAY = 86400
REPORT = BACKUPS / 'panel-renewal.json'
RENEW = str(H / 'bin/v-update-letsencrypt-ssl')
FAILURES = (OSError, RuntimeError, ValueError, KeyError, subprocess.SubprocessError)


def expiry(der):
    result = subprocess.run(['openssl','x509','-inform','DER','-noout','-enddate','-issuer',
                             '-nameopt','RFC2253'], input=der, stdout=subprocess.PIPE, check=True)
    date, issuer = result.stdout.decode().splitlines()
    return int(ssl.cert_time_to_seconds(date.split('=',1)[1])), "O=Let's Encrypt" in issuer.split(',')


def panel_layout(host,admin):
    text=(H/'nginx/conf/nginx.conf').read_text()
    def paths(name):
        return [p.strip(chr(39)+chr(34)) for p in re.findall(r'(?m)^\s*'+name+r'\s+([^;\s]+)\s*;',text)]
    cert,key=paths('ssl_certificate'),paths('ssl_certificate_key')
    base=HOME_BASE/admin/'conf/web'/host/'ssl'/host
    if cert in ([str(base)+'.crt'],[str(base)+'.pem']) and key==[str(base)+'.key']:
        return 'direct'
    if cert==[str(H/'ssl/certificate.crt')] and key==[str(H/'ssl/certificate.key')]:
        return 'standard'
    return 'custom'


def policy_enabled():
    return re.search(r"""(?m)^UPDATE_HOSTNAME_SSL=['"]?yes['"]?\s*$""",
                     (H/'conf/hestia.conf').read_text()) is not None


def scheduled(cron):
    return any(re.search(r'(?:^|\s)'+re.escape(RENEW)+r'(?:\s|$)', line.split('#',1)[0])
               for line in cron.splitlines())


def configure(fix,direct=False):
    if not direct and not policy_enabled():
        if not fix:
            raise RuntimeError('UPDATE_HOSTNAME_SSL not enabled')
        command(H/'bin/v-change-sys-config-value','UPDATE_HOSTNAME_SSL','yes')
        if not policy_enabled():
            raise RuntimeError('UPDATE_HOSTNAME_SSL not saved')
    if not Path(RENEW).is_file():
        raise RuntimeError('Missing Hestia renewal command')
    # Keep Hestia jobs intact. Install only a missing entry via crontab, never a spool edit.
    def read():
        args=['crontab','-u','hestiaweb','-l']
        proc=subprocess.run(args, env={**os.environ,'LC_ALL':'C'},capture_output=True,timeout=15)
        if proc.returncode and not (proc.returncode==1 and b'no crontab for hestiaweb' in proc.stderr):
            raise RuntimeError('Cannot inspect hestiaweb crontab')
        return proc.stdout
    original=read()
    if not scheduled(original.decode()):
        if not fix or original!=read():
            raise RuntimeError('Hestia renewal job missing or changed')
        entry=f'37 2 * * * sudo {RENEW}\n'.encode()
        subprocess.run(['crontab','-u','hestiaweb','-'],input=original+b'\n'+entry,
                       timeout=15,check=True)
        if not scheduled(read().decode()):
            raise RuntimeError('Renewal entry missing')
    if fix and subprocess.run(['systemctl','is-active','--quiet','cron']).returncode:
        command('systemctl','enable','--now','cron')
    command('systemctl','is-active','--quiet','cron')


def managed(host, admin):
    if command('hostname','-f').decode().strip()!=host:
        raise RuntimeError('Hostname mismatch')
    if command(H/'bin/v-search-domain-owner',host,'web').decode().strip()!=admin:
        raise RuntimeError('Panel hostname not managed by selected administrator')
    user=json.loads(command(H/'bin/v-list-user',admin,'json'))[admin]
    row=json.loads(command(H/'bin/v-list-web-domain',admin,host,'json'))[host]
    if user.get('ROLE')!='admin' or user.get('SUSPENDED')!='no' or row.get('SUSPENDED')!='no' or row.get('SSL')!='yes':
        raise RuntimeError('Inactive administrator, domain or SSL')
    return row


def level(end, now):
    if not end:
        return 'unavailable'
    if end<=now:
        return 'expired'
    if end-now<=3*DAY:
        return 'urgent'
    if end-now<=14*DAY:
        return 'warning'
    return ''


def announce(admin, host, port, status, previous):
    severity=status['Level']
    if not severity:
        return
    key=f"{admin}:{host}:{port}:{status['Expires']}:{severity}"
    if previous.get('notice')!=key:
        if severity=='unavailable':
            text=f'Cannot verify HTTPS on {host}:{port}. Check the HestiaCP certificate.'
        else:
            date=time.strftime('%Y-%m-%d %H:%M UTC',time.gmtime(status['Expires']))
            if not status['Expires']:
                date='expired'
            text=f'HestiaCP {host}:{port}. Certificate expiry: {date}. Check DNS and Lets Encrypt renewal.'
        command(H/'bin/v-add-user-notification',admin,'CleverDrop SSL',text,'system')
    status['notice']=key


def monitor(host,port,admin,fix=True):
    if not re.fullmatch(r'[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+',host) or not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}',admin):
        raise RuntimeError('Invalid host or administrator')
    now=int(time.time())
    try:
        prev=json.loads(REPORT.read_text())
    except (FileNotFoundError,ValueError):
        prev={}
    if prev.get('Host')!=host:
        prev={}
    status={'Host':host,'Checked':now,'Expires':0,'Issue':'connection','attempt':prev.get('attempt',0)}
    try:
        current=served(host,port)
        end,le=expiry(current)
        status.update(Expires=end,Issue='external')
        if le:
            status['Issue']='configuration'
            row=managed(host,admin)
            layout=panel_layout(host,admin)
            if layout=='custom':
                raise RuntimeError('Custom certificate paths; not modified')
            configure(fix,layout=='direct')
            # Restore disabled LE only for an existing, verified LE hostname.
            if row.get('LETSENCRYPT') in ('no',''):
                status['Issue']='disabled'
                last=prev.get('attempt',0)
                status['attempt']=last
                if fix and now-last>=DAY and source(admin,host)==current:
                    status['attempt']=now
                    command(H/'bin/v-add-letsencrypt-domain',admin,host,row.get('ALIAS') or '',
                            '',row.get('SSL_KEY_ALGO') or 'rsa',timeout=600)
                    row=managed(host,admin)
            if row.get('LETSENCRYPT')=='yes':
                status['Issue']='source'
                candidate=source(admin,host)
                newer,managed_cert=expiry(candidate)
                if candidate==current:
                    status['Issue']=''
                elif managed_cert and newer>end and fix:
                    if layout=='direct':
                        nginx=H/'nginx/sbin/hestia-nginx'
                        command(nginx,'-t')
                        command(nginx,'-s','reload')
                        time.sleep(2)
                    else:
                        ensure(host,port,admin,replace=current)
                    if served(host,port)==candidate:
                        status.update(Expires=newer,Issue='')
    except FAILURES as exc:
        print('Panel renewal check:',exc,file=sys.stderr)
        if isinstance(exc,ssl.SSLCertVerificationError) and exc.verify_code==10:
            status['Issue']='expired'
    # Preserve the last known expiry for a panel that has just expired.
    if status['Issue']=='expired' and 0<prev.get('Expires',0)<=now:
        status['Expires']=prev['Expires']
    status['Level']='expired' if status['Issue']=='expired' else level(status['Expires'],now)
    if status['Expires']:
        print('Panel TLS expiry:',time.strftime('%Y-%m-%d %H:%M UTC',time.gmtime(status['Expires'])))
    print('Panel renewal:',status['Issue'] or 'OK',status['Level'])
    if fix:
        try:
            announce(admin,host,port,status,prev)
        except FAILURES as exc:
            print('Hestia notification:',exc,file=sys.stderr)
        with tempfile.NamedTemporaryFile('w',dir=REPORT.parent,delete=False) as f:
            json.dump(status,f)
        os.replace(f.name,REPORT)
    return status



if __name__ == '__main__':
    try:
        if len(sys.argv)==4:
            ensure(sys.argv[1],int(sys.argv[2]),sys.argv[3])
        else:
            cfg=dict(line.split('=',1) for line in CONFIG.read_text().splitlines() if '=' in line)
            host,port=cfg['CD_PANEL'].rsplit(':',1)
            mode=sys.argv[1]
            if mode in ('monitor','audit'):
                result=monitor(host,int(port),cfg['CD_ADMIN'],mode=='monitor')
                if result['Issue'] not in ('','external') or (mode=='audit' and result['Level']):
                    sys.exit(1)
            else:
                ensure(host,int(port),cfg['CD_ADMIN'],check=mode=='check')
    except (OSError, RuntimeError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(f'HestiaCP TLS: {exc}')

