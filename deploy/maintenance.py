"""Root-only fixed maintenance jobs. Never interpret shell input."""
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

cli = '/usr/local/bin/cleverdrop'
cfg = Path('/etc/cleverdrop')
data = Path('/var/lib/cleverdrop')
panel = Path('/opt/cleverdrop-panel')
hestia = Path('/usr/local/hestia')
report = Path('/run/cleverdrop-maintenance.json')
simple = {
    'doctor': [cli,'doctor'], 'repair': [cli,'repair'],
    'status': None, 'ssh-check': None, 'logs': None,
    **{'sessions-'+mode:[cli,'sessions',mode] for mode in ('status','inspect','enable','disable','clean')}
}
services = ['cleverdrop.service','cleverdrop-agent.service']
timers = ['cleverdrop-check.timer','cleverdrop-renewal.timer','cleverdrop-sessions.timer','cleverdrop-panel.path']

def run(*args, **kw):
    return subprocess.run(args, check=True, **kw)

def lock(name):
    f = open('/run/cleverdrop-'+name+'.lock','a')
    fcntl.flock(f, fcntl.LOCK_EX|fcntl.LOCK_NB)
    return f

def snapshot():
    backup = Path(tempfile.mkdtemp(prefix='cleverdrop-backup-',dir='/var/lib'))
    print('Backup:',backup,flush=True)
    shutil.copytree(cfg,backup/'config',symlinks=True)
    shutil.copy2('/opt/cleverdrop/VERSION',backup/'VERSION')
    return backup

def reset(backup):
    run('systemctl','stop',*services)
    try:
        data.rename(backup/'state')
        try:
            data.mkdir(mode=0o700)
        except Exception:
            (backup/'state').rename(data)
            raise
        (panel/'status').unlink(missing_ok=True)
    finally:
        run('systemctl','start','cleverdrop')


def uninstall(backup):
    host = next(v[8:] for v in (cfg/'server').read_text().splitlines() if v.startswith('CD_HOST='))
    admin = (cfg/'admin').read_text().strip()
    if not re.fullmatch('[A-Za-z0-9][A-Za-z0-9_-]*',admin) or not re.fullmatch('[a-z0-9][a-z0-9.-]+[.][a-z0-9-]+',host):
        raise ValueError('Invalid installation')
    info=json.loads(subprocess.check_output([hestia/'bin/v-list-web-domain',admin,host,'json']))
    domain=info[host]
    if domain.get('PROXY')=='cleverdrop' or domain.get('PROXY_TEMPLATE')=='cleverdrop':
        change=hestia/'bin/v-change-web-domain-proxy-tpl'
        try:
            run(change,admin,host,'default')
            run('nginx','-t')
            run('systemctl','reload','nginx')
        except Exception:
            run(change,admin,host,'cleverdrop')
            raise
    elif not domain.get('PROXY') or domain.get('PROXY') in ('yes','no'):
        raise ValueError('Cannot verify proxy template')
    run('systemctl','disable','--now',*timers)
    run('systemctl','stop','cleverdrop-panel.service','cleverdrop-check.service',
        'cleverdrop-renewal.service','cleverdrop-sessions.service')
    run('systemctl','disable','--now',*services)
    data.rename(backup/'state')
    units=timers+services+['cleverdrop-'+n+'.service' for n in ('check','renewal','sessions','panel')]
    paths=[cfg,Path('/opt/cleverdrop'),panel,Path(cli),hestia/'web/cleverdrop',
           hestia/'web/cleverdrop-admin',hestia/'web/js/custom_scripts/cleverdrop-menu.php']
    paths.extend(Path('/etc/systemd/system')/name for name in units)
    for path in paths:
        if path.exists() or path.is_symlink():
            dest=backup/'removed'/path.relative_to('/')
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.move(str(path),str(dest))
    run('systemctl','daemon-reload')

def publish(action,state,lines):
    tmp=report.with_suffix('.tmp')
    tmp.touch(mode=0o600)
    tmp.chmod(0o600)
    tmp.write_text(json.dumps(dict(action=action,state=state,lines=lines,request=os.getenv('CD_REQUEST',''))))
    tmp.replace(report)

def main(action):
    size_match = re.fullmatch(r'sql-limit-([1-9][0-9]{1,2})', action)
    sql_limit = size_match is not None and 64 <= int(size_match[1]) <= 512
    if os.geteuid()!=0 or (not sql_limit and action not in (*simple,'reset','uninstall','reinstall')):
        sys.exit('Unknown action or insufficient privileges')
    os.umask(0o022)
    lines=[]
    with lock('maintenance'):
        publish(action,'running',lines)
        try:
            if sql_limit:
                size=action.rsplit('-',1)[1]
                with lock('install'), lock('projects'):
                    tmp=cfg/'sql-limit.tmp'
                    tmp.write_text(size+'\n')
                    tmp.replace(cfg/'sql-limit')
                lines.append('SQL · '+size+' MiB')
                print(lines[-1])
            elif action=='ssh-check':
                run('systemctl','is-active','--quiet','fail2ban')
                for jail in ('ssh-iptables','hestia-iptables','phpmyadmin-auth','recidive'):
                    result=subprocess.run(['fail2ban-client','status',jail],capture_output=True,text=True,timeout=8,env=dict(os.environ,LC_ALL='C'))
                    count=re.search(r'Currently banned:\s*(\d+)',result.stdout)
                    lines.append(jail+' · '+(count[1] if count else '—'))
            elif action=='status':
                size=(cfg/'sql-limit').read_text().strip() if (cfg/'sql-limit').exists() else '128'
                lines.append('SQL · '+size+' MiB')
                for name in services+timers:
                    state=subprocess.run(['systemctl','is-active',name],capture_output=True,text=True).stdout.strip()
                    lines.append(name+' · '+state)
            elif action=='logs':
                result=run('journalctl','--no-pager','-r','-n','40','-u','cleverdrop','-u','cleverdrop-agent','-u','cleverdrop-maintenance','-o','json','--output-fields=PRIORITY,_SYSTEMD_UNIT,MESSAGE',capture_output=True,text=True)
                import datetime
                for row in result.stdout.splitlines():
                    entry=json.loads(row)
                    stamp=datetime.datetime.fromtimestamp(int(entry['__REALTIME_TIMESTAMP'])/1e6)
                    name=entry.get('_SYSTEMD_UNIT','')
                    priority=entry.get('PRIORITY','6')
                    if name not in services+['cleverdrop-maintenance.service'] or not isinstance(priority,str) or not re.fullmatch('[0-7]',priority):
                        continue
                    level=['emergency','alert','critical','error','warning','notice','info','debug'][int(priority)]
                    msg=entry.get('MESSAGE','')
                    detail=msg if isinstance(msg,str) and re.fullmatch(r'(?:OK    |FAIL  |Failed checks: )[a-zA-Z0-9 .:/_-]{1,100}',msg) else ''
                    lines.append(f'{stamp:%Y-%m-%d %H:%M:%S} {name} · {level} {detail}')
            elif action in simple:
                result=subprocess.run(simple[action],stdout=subprocess.PIPE,text=True,errors='replace')
                print(result.stdout,flush=True)
                lines.extend(s for s in result.stdout.splitlines() if re.fullmatch(
                    r'(?:OK    |FAIL  |Failed checks: |Disk |Inodes |PHP sessions: |CleverDrop session cleanup: )[a-zA-Z0-9 .:/,%_()-]{1,150}|active|inactive|failed',s))
                result.check_returncode()
            else:
                with lock('panel'), lock('projects'):
                    backup=snapshot()
                    lines.append(str(backup))
                    if action=='uninstall':
                        with lock('install'):
                            uninstall(backup)
                    else:
                        run(cli,'update',env=dict(os.environ,CD_REINSTALL='1'))
                        if action=='reset':
                            with lock('install'):
                                reset(backup)
                            run('systemctl','start','cleverdrop-renewal.service')
            publish(action,'done',lines)
        except Exception:
            if isinstance(sys.exc_info()[1],BlockingIOError):
                lines.append('Busy: active project or installation')
            publish(action,'error',lines)
            raise

if __name__=='__main__':
    main(sys.argv[1])
