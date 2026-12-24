import runpy
m=runpy.run_path('deploy/ssh_check.py')
ip='192.0.2.5'
lines=['2026-12-24 19:00:00,001 test [ssh-iptables] Ban 192.0.2.51',
       '2026-12-24 19:01:00,001 test [ssh-iptables] Ban 192.0.2.5',
       '2026-12-24 19:01:00,002 test [recidive] Found 192.0.2.5 - 2026',
       '2026-12-24 19:11:00,001 test [ssh-iptables] Unban 192.0.2.5']
data=m['events'](ip,lines)
assert len(data)==3 and ip not in str(data)
assert data[1].endswith('recidive Found')
assert m['auth'](ip,['host sshd[15]: Failed password for user from 192.0.2.5 port 45678 ssh2',
    'host sshd[15]: Accepted password for user from 192.0.2.51 port 45678 ssh2'])=={'Failed password':1}
assert m['events']('2001:db8::1',['2026-12-24 19:00:00 [recidive] Ban 2001:db8::1'])
print('SSH diagnostics OK')
