"""CleverDrop preflight. Repair only known Ubuntu dependencies and packaged PHP modules."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ENV = dict(os.environ, LC_ALL='C', DEBIAN_FRONTEND='noninteractive',
           NEEDRESTART_MODE='l', PATH='/usr/sbin:/usr/bin:/sbin:/bin')
TOOLS = {'git':'git', 'curl':'curl', 'openssl':'openssl', 'tar':'tar',
         'mariadb':'mariadb-client', 'mariadb-dump':'mariadb-client',
         'runuser':'util-linux', 'getent':'libc-bin'}
FLAGS = ['--no-remove','--no-install-recommends','-o','DPkg::Lock::Timeout=45',
         '-o','Dpkg::Options::=--force-confold']


def run(*args, check=True, cwd=None):
    result = subprocess.run(args, env=ENV, text=True, errors='replace', cwd=cwd,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            stdin=subprocess.DEVNULL, timeout=360)
    if check and result.returncode:
        raise RuntimeError(f'{args[0]} {args[1]}: exit {result.returncode}. '+result.stdout[-400:])
    return result.stdout


def package_plan(text, allowed=None):
    actions = []
    for line in text.splitlines():
        if line.startswith(('Remv ', 'Purg ')):
            raise RuntimeError('Removal refused')
        if not line.startswith(('Inst ', 'Conf ')):
            continue
        name = line.split()[1].split(':')[0]
        if allowed is not None and name not in allowed:
            raise RuntimeError('Additional package refused: '+name)
        if allowed is None and (line.startswith('Conf ') and name not in actions or
                                line.startswith('Inst ') and ' [' in line.split(' (')[0]):
            raise RuntimeError('Unexpected package change: '+name)
        if line.startswith('Inst '):
            actions.append(name)
    if not actions:
        raise RuntimeError('No safe package repair available')
    return actions


def packages(names, allowed=None):
    args = [*FLAGS, 'install', *names]
    if allowed is not None:
        args.insert(0, '--reinstall')
    plan = run('apt-get','-s',*args)
    actions = package_plan(plan, allowed)
    print('CleverDrop: APT → '+', '.join(actions), flush=True)
    run('apt-get','-y',*args)


def dependencies(fix):
    missing = {pkg for tool,pkg in TOOLS.items() if not shutil.which(tool,path=ENV['PATH'])}
    if not Path('/etc/ssl/certs/ca-certificates.crt').is_file():
        missing.add('ca-certificates')
    if missing:
        if not fix:
            raise RuntimeError('Missing: '+', '.join(sorted(missing)))
        run('apt-get','update','-o','Acquire::Retries=2')
        packages(sorted(missing))
        dependencies(False)


def broken(text):
    return set(re.findall(r"Unable to load dynamic library ['\"]([a-zA-Z0-9_]+)(?:\.so)?['\"]",text))


def installed(branch):
    data=run('dpkg-query','-W','-f=${binary:Package} ${db:Status-Abbrev} ${Version}\\n','php'+branch+'-*')
    return {parts[0].split(':')[0]:parts[2] for line in data.splitlines()
            if len(parts:=line.split())==3 and parts[1]=='ii'}


def candidate(pkg):
    match=re.search(r'^\s*Candidate:\s+(\S+)',run('apt-cache','policy',pkg),re.M)
    if not match or match[1]=='(none)':
        raise RuntimeError('No candidate for '+pkg)
    return match[1]


def check_php(fix):
    php=shutil.which('php',path=ENV['PATH'])
    if not php:
        return
    branch=run(php,'-n','-r','echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;').strip()
    if not re.fullmatch(r'\d+\.\d+',branch):
        raise RuntimeError('Unknown PHP version')
    prefix='php'+branch+'-'
    cli=prefix+'cli'
    fpm=Path('/usr/sbin/php-fpm'+branch)
    def probe():
        output=run(php,'-v')
        if fpm.is_file():
            output+='\n'+run(str(fpm),'-t')
        return broken(output)
    errors=probe()
    if not errors:
        print('OK    PHP '+branch+' startup')
        return
    print('WARN  PHP '+branch+' modules: '+', '.join(sorted(errors)),flush=True)
    if not fix:
        raise RuntimeError('Run cleverdrop repair')
    pkgs=installed(branch)
    if cli not in pkgs or Path(php).resolve()!=Path('/usr/bin/php'+branch):
        raise RuntimeError('Custom PHP installation; not modified')
    ext=Path(run(php,'-n','-r','echo ini_get("extension_dir");').strip())
    if ext.parent!=Path('/usr/lib/php') or not ext.name.isdigit():
        raise RuntimeError('Unsupported PHP module directory')
    modules=set()
    missing=set()
    for name in errors:
        owner=run('dpkg-query','-S',str(ext/(name+'.so'))).split(':')[0]
        if not owner.startswith(prefix) or owner not in pkgs:
            raise RuntimeError('Unmanaged extension: '+name)
        modules.add(owner)
        if not (ext/(name+'.so')).is_file():
            missing.add(owner)
    run('apt-get','update','-o','Acquire::Retries=2')
    new=candidate(cli)
    if not new.split(':')[-1].startswith(branch+'.'):
        raise RuntimeError('PHP branch change refused')
    targets={name:new for name,ver in pkgs.items() if ver==pkgs[cli] and new!=ver}
    for name in modules:
        version=candidate(name)
        if pkgs[name]!=version or name in missing:
            targets[name]=version
    if not targets:
        raise RuntimeError('No newer compatible packages available')
    specs=[]
    for name,version in sorted(targets.items()):
        run('dpkg','--compare-versions',version,'ge' if name in missing else 'gt',pkgs[name])
        specs.append(name+'='+version)
    # Probe the actual candidate binaries with the affected modules before installing.
    with tempfile.TemporaryDirectory(prefix='cd-php-') as folder:
        root=Path(folder)
        stage=root/'stage'
        for pkg in sorted(({cli}|modules)&targets.keys()):
            run('apt-get','download',pkg+'='+targets[pkg],cwd=root)
        for deb in root.glob('*.deb'):
            run('dpkg-deb','-x',str(deb),str(stage))
        binary=stage/'usr/bin'/('php'+branch) if cli in targets else Path(php)
        for name in errors:
            module=ext/(name+'.so')
            staged=stage/module.relative_to('/')
            if staged.is_file():
                module=staged
            run(str(binary),'-n','-d','apc.enable_cli=1','-d','extension='+str(module),'-r',
                'exit(extension_loaded($argv[1]) ? 0 : 1);',name)
    if fpm.is_file() and prefix+'fpm' not in targets and cli in targets:
        raise RuntimeError('PHP-FPM version mismatch; automatic change refused')
    packages(specs,set(targets))
    if probe():
        raise RuntimeError('PHP startup still reports module errors')
    if fpm.is_file() and run('systemctl','is-active',prefix+'fpm',check=False).strip()=='active':
        run('systemctl','reload',prefix+'fpm')
    print('OK    PHP '+branch+' modules repaired')


def services():
    for name in ('cleverdrop-agent.service','cleverdrop.service','cleverdrop-panel.path','cleverdrop-check.timer'):
        if run('systemctl','is-active',name,check=False).strip()!='active':
            run('systemctl','start',name)
            run('systemctl','is-active',name)
            print('OK    Started '+name)


def main(mode):
    if mode=='repair' and not Path('/etc/cleverdrop/server').is_file():
        raise RuntimeError('CleverDrop is not installed')
    if mode not in ('doctor','dependencies','repair','php'):
        raise RuntimeError('Unknown mode')
    if mode!='php':
        dependencies(mode!='doctor')
    if mode=='dependencies':
        return 0
    try:
        check_php(mode!='doctor')
    except (RuntimeError,OSError,subprocess.TimeoutExpired) as exc:
        print('WARN  PHP: '+str(exc),file=sys.stderr)
        if mode=='repair':
            services()
            return 1
        if mode=='doctor':
            return 1
    if mode=='repair':
        services()
    return 0


if __name__=='__main__':
    try:
        sys.exit(main(sys.argv[1]))
    except (RuntimeError,OSError,subprocess.TimeoutExpired) as exc:
        sys.exit('CleverDrop: '+str(exc))

