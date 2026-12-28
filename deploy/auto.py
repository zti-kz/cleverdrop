"""Read Hestia's policy at execution time. Never install from an unknown state."""
import datetime
import sys
import json
import os
from pathlib import Path
import re
import subprocess
import urllib.request

root=Path('/opt/cleverdrop-panel')
installed=Path('/opt/cleverdrop/VERSION')
policy='/usr/local/hestia/bin/v-list-sys-hestia-autoupdate'

def version(tag):
    m=re.fullmatch(r'v(\d{1,8})\.(\d{1,8})\.(\d{1,8})(?:-beta\.(\d{1,8}))?',tag)
    if not m:
        return ()
    major,minor,patch,beta=m.groups()
    return int(major),int(minor),int(patch),beta is None,int(beta or 0)

def newest():
    url='https://api.github.com/repos/zti-kz/cleverdrop/releases?per_page=100'
    notes={}
    page=1
    while True:
        with urllib.request.urlopen(f'{url}&page={page}',timeout=20) as r:
            releases=json.loads(r.read(8<<20))
        if not isinstance(releases,list):
            raise ValueError('Unexpected GitHub response')
        notes.update({r['tag_name']:(r.get('body') or r.get('name') or '')[:6000]
                      for r in releases if not r.get('draft') and r.get('published_at') and version(r['tag_name'])})
        if len(releases)<100:
            break
        page+=1
    latest=max(notes,key=version)
    tmp=root/'releases.tmp'
    tmp.write_text(json.dumps(notes,ensure_ascii=False),encoding='utf-8')
    tmp.chmod(0o644)
    tmp.replace(root/'releases.json')
    return latest

def enabled():
    try:
        return subprocess.check_output([policy,'plain'],timeout=15,text=True).strip()=='Enabled'
    except (OSError,subprocess.SubprocessError):
        return False

def check(hour):
    if not installed.exists():
        return
    channel=installed.with_name('CHANNEL')
    if hour==4 and channel.exists() and channel.read_text().strip()=='test':
        return
    current=installed.read_text().strip()
    if not version(current):
        raise ValueError('Unknown installed version')
    latest=newest()
    tmp=root/'available.tmp'
    tmp.write_text((latest if version(latest)>=version(current) else '')+'\n')
    tmp.chmod(0o644)
    tmp.replace(root/'available')
    if hour!=4 or version(latest)<=version(current) or not enabled():
        return
    if (root/'status').exists() and (root/'status').read_text().strip()=='running':
        return
    subprocess.run([str(root/'job')],env=dict(os.environ,CD_AUTO_TAG=latest),check=True)

if __name__=='__main__':
    import fcntl
    with (root/'releases.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        check(-1 if sys.argv[1:] == ['refresh'] else datetime.datetime.now().hour)
