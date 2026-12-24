"""Read-only SSH/Fail2Ban diagnostics for the current SSH source, no raw log output."""
from collections import Counter, deque
import ipaddress
import os
import re
import subprocess
import sys
from pathlib import Path

JAILS = {'ssh-iptables':'SSH','hestia-iptables':'PANEL','phpmyadmin-auth':'WEB','recidive':'ALL TCP'}

def status(cmd):
    try:
        return subprocess.check_output(cmd, text=True, timeout=6,stderr=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return None

def tail(filename):
    try:
        with open(filename,'rb') as stream:
            stream.seek(0,2)
            stream.seek(max(0,stream.tell()-8*1024*1024))
            for line in stream:
                yield line.decode(errors='replace')
    except OSError:
        return

def events(ip,logs):
    pattern=re.compile(r'(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d).*?\[([\w-]+)\]\s+(Ban|Unban|Found)\s+'+re.escape(ip)+r'(?=\s|$)')
    result=deque(maxlen=16)
    for line in logs:
        m=pattern.match(line)
        if m and m[2] in JAILS:
            result.append(' '.join(m.groups()))
    return list(result)

def auth(ip,logs):
    counts=Counter()
    for line in logs:
        if not re.search(r'\bsshd(?:-session)?\[\d+\]:',line) or ip not in line.split():
            continue
        for k in ('Failed password','Failed publickey','Accepted password','Accepted publickey','Invalid user','maximum authentication attempts exceeded','Disconnected from','Connection closed'):
            if k in line:
                counts[k]+=1
                break
    return counts

def main():
    parts=os.environ.get('SSH_CONNECTION','').split()
    if len(parts)!=4 or os.geteuid()!=0:
        sys.exit('Run as root in your SSH session')
    ip=str(ipaddress.ip_address(parts[0]))
    print('Current SSH source (address hidden). No changes.')
    for jail,service in JAILS.items():
        listing=status(['/usr/bin/fail2ban-client','get',jail,'banip'])
        state='unknown' if listing is None else 'BANNED' if ip in listing.split() else 'not listed'
        print(service,jail,state)
    rules=status(['/usr/local/hestia/bin/v-list-firewall-ban','plain'])
    if rules is not None:
        for row in rules.splitlines():
            fields=row.split()
            if len(fields)>1:
                try:
                    if ipaddress.ip_address(ip) in ipaddress.ip_network(fields[0],strict=False):
                        print('Hestia ban record',fields[1])
                except ValueError:
                    pass
    print('Recent Fail2Ban events (last 8 MiB per log)')
    data=events(ip,(line for f in ['fail2ban.log.1','fail2ban.log'] for line in tail(Path('/var/log')/f)))
    print('\n'.join(data) or 'No matching events in available logs')
    print('SSH authentication (last 8 MiB of auth.log)')
    counts=auth(ip,tail('/var/log/auth.log'))
    for k,v in counts.items():
        print(k,v)
    if not counts:
        print('No matching authentication entries in available log')
    print('A dynamic IP can be shared or reassigned. Found does not mean Ban.')
if __name__=='__main__':
    main()
