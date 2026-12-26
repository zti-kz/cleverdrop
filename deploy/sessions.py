"""Inode diagnostics and the 24-hour cleanup policy from server-session-tool."""
import fcntl
import math
import os
import re
import stat
import subprocess
import sys
import time
from contextlib import contextmanager
from pathlib import Path

SESSION = re.compile(r'sess_[A-Za-z0-9,-]+')
LEGACY = '/etc/cron.d/home-php-sessions'
TIMER = 'cleverdrop-sessions.timer'


def usage(used, free):
    percent = math.ceil(100*used/(used+free)) if used+free else 100
    label = 'CRITICAL' if percent >= 95 else 'WARN' if percent >= 80 else 'OK'
    return f'{label} {percent}%'


def status():
    seen=set()
    for path in ('/', '/home'):
        dev=os.stat(path).st_dev
        if dev in seen:
            continue
        seen.add(dev)
        fs=os.statvfs(path)
        print(f'Disk {path}: {usage(fs.f_blocks-fs.f_bfree,fs.f_bavail)}, '
              f'{fs.f_bavail*fs.f_frsize/1024**3:.1f} GiB free')
        if fs.f_files:
            print(f'Inodes {path}: {usage(fs.f_files-fs.f_ffree,fs.f_ffree)}, {fs.f_ffree} free')
        else:
            print(f'Inodes {path}: no counters')
    if os.path.lexists(LEGACY):
        print('Existing cron file:',LEGACY)
    running=subprocess.run(['systemctl','is-active','--quiet',TIMER]).returncode==0
    print('CleverDrop session cleanup:', '03:17 local time' if running else 'off')


@contextmanager
def directory(name, parent=None):
    fd=os.open(name,os.O_DIRECTORY|os.O_NOFOLLOW|os.O_RDONLY,dir_fd=parent)
    try:
        yield fd
    finally:
        os.close(fd)


def eligible(info, cutoff):
    return (stat.S_ISREG(info.st_mode) and info.st_nlink==1
            and max(info.st_ctime,info.st_mtime)<cutoff)


def remove(fd,name,cutoff):
    file=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=fd)
    try:
        try:
            fcntl.flock(file,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            return False
        current=os.fstat(file)
        if not eligible(current,cutoff) or not os.path.samestat(
                current,os.stat(name,dir_fd=fd,follow_symlinks=False)):
            return False
        os.unlink(name,dir_fd=fd)
        return True
    finally:
        os.close(file)


def scan(home,clean,now):
    cutoff=now-86400
    total=old=removed=errors=0
    with directory(home) as base, os.scandir(base) as users:
        for user in users:
            if not user.is_dir(follow_symlinks=False):
                continue
            try:
                with directory(user.name,base) as account, directory('tmp',account) as fd, os.scandir(fd) as entries:
                    for entry in entries:
                        if not SESSION.fullmatch(entry.name):
                            continue
                        try:
                            info=entry.stat(follow_symlinks=False)
                            if not stat.S_ISREG(info.st_mode):
                                continue
                            total+=1
                            if eligible(info,cutoff):
                                old+=1
                                if clean and remove(fd,entry.name,cutoff):
                                    removed+=1
                        except FileNotFoundError:
                            pass
                        except OSError:
                            errors+=1
            except (FileNotFoundError,NotADirectoryError):
                continue
            except OSError:
                errors+=1
    print(f'PHP sessions: {total}, older than 24h: {old}, removed: {removed}, errors: {errors}')
    return total,old,removed,errors


def main(mode):
    if os.geteuid()!=0:
        sys.exit('Run as root')
    if mode in ('enable','disable'):
        if mode=='enable' and os.path.lexists(LEGACY):
            sys.exit('Existing session cron detected. No duplicate timer installed.')
        subprocess.run(['systemctl',mode,'--now',TIMER],check=True)
    elif mode in ('inspect','clean'):
        if mode=='clean' and os.path.lexists(LEGACY):
            sys.exit('Existing session cron detected. Skipping duplicate cleanup.')
        with open('/run/cleverdrop-sessions.lock','a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            errors=scan('/home',mode=='clean',time.time())[-1]
            if errors:
                sys.exit('Some entries could not be checked')
    elif mode!='status':
        sys.exit('Usage: cleverdrop sessions [status|inspect|enable|disable|clean]')
    status()


if __name__=='__main__':
    try:
        main(sys.argv[1] if len(sys.argv)>1 else 'status')
    except (OSError,subprocess.SubprocessError) as exc:
        sys.exit('Session maintenance: '+str(exc))

