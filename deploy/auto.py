"""Read Hestia's policy at execution time. Never install from an unknown state."""
import datetime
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
    url='https://api.github.com/repos/zti-kz/cleverdrop/releases?per_page=50'
    with urllib.request.urlopen(url,timeout=20) as r:
        releases=json.loads(r.read(4<<20))
    notes={r['tag_name']:(r.get('body') or r.get('name') or '')[:6000]
           for r in releases if not r.get('draft') and r.get('published_at') and version(r['tag_name'])}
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
    check(datetime.datetime.now().hour)
