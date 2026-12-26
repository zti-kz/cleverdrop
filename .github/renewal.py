"""Renewal tests use a temporary mock Hestia tree and no live accounts."""
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch, Mock
from subprocess import CompletedProcess

m=runpy.run_path('deploy/panel_tls.py')
monitor=m['monitor']
scope=monitor.__globals__
now=1800000000
day=86400
host='panel.example.org'
level=m['level']
assert level(now+14*day+1,now)==''
assert level(now+14*day,now)=='warning'
assert level(now+3*day,now)=='urgent'
assert level(now,now)=='expired'
assert not m['scheduled']('# 0 0 * * * sudo '+m['RENEW'])
assert m['scheduled']('37 2 * * * sudo '+m['RENEW']+' > /dev/null')
with TemporaryDirectory() as tmp:
    root=Path(tmp)
    conf=root/'nginx/conf/nginx.conf'
    conf.parent.mkdir(parents=True)
    def layout(cert,key):
        conf.write_text(f'  ssl_certificate {cert};\n ssl_certificate_key {key};')
    def standard():
        layout(root/'ssl/certificate.crt',root/'ssl/certificate.key')
    def direct():
        base=str(Path('/home/Almas/conf/web')/host/'ssl'/host)
        layout(base+'.crt',base+'.key')
    standard()
    cmd=Mock()
    report=root/'report'
    def check(fix=True):
        return monitor(host,8083,'Almas',fix)
    def notices():
        return sum(Path(c.args[0]).name=='v-add-user-notification' for c in cmd.call_args_list)
    with patch.dict(scope,{'H':root,'REPORT':report,'command':cmd,
                     'served':Mock(return_value=b'old'),'source':Mock(return_value=b'old'),
                     'managed':Mock(return_value={'LETSENCRYPT':'yes'}),'configure':Mock(),
                     'ensure':Mock(),'expiry':lambda der:(now+(14 if der==b'old' else 80)*day,True)}), \
            patch('time.time',return_value=now),patch('time.sleep'):
        assert check(False)['Level']=='warning' and not report.exists()
        assert check()['Level']=='warning' and notices()==1
        check()
        assert notices()==1
        scope['source'].return_value=b'new'
        scope['served'].side_effect=[b'old',b'new']
        assert check()['Level']==''
        scope['ensure'].assert_called_once_with(host,8083,'Almas',replace=b'old')
        direct()
        scope['served'].side_effect=[b'old',b'new']
        assert check()['Level']==''
        assert scope['ensure'].call_count==1
        assert cmd.call_args.args[-1]=='reload'
        scope['served'].side_effect=None
        scope['source'].return_value=b'old'
        scope['managed'].return_value={'LETSENCRYPT':'no'}
        check()
        check()
        assert sum(Path(c.args[0]).name=='v-add-letsencrypt-domain' for c in cmd.call_args_list)==1
        scope['served'].side_effect=ConnectionRefusedError()
        assert check()['Level']=='unavailable'
    # Check missing policy and cron entry, retaining other crontab lines.
    policy=root/'conf/hestia.conf'
    policy.parent.mkdir()
    policy.write_text("UPDATE_HOSTNAME_SSL='no'\n")
    job=root/'renew'
    job.touch()
    cron=[b'30 1 * * * other-task\n']
    def fake(args,**kw):
        if args[-1]=='-':
            cron[0]=kw['input']
        return CompletedProcess(args,0,cron[0],b'')
    def change(*args):
        if args[-1]=='yes':
            policy.write_text("UPDATE_HOSTNAME_SSL='yes'\n")
    with patch.dict(scope,{'H':root,'RENEW':str(job),'command':change}),patch('subprocess.run',fake):
        m['configure'](True)
        m['configure'](True)
        assert m['policy_enabled']() and cron[0].count(b'sudo ')==1 and b'other-task' in cron[0]
print('TLS renewal policy, cron, deadlines, deduplication, recovery and both panel layouts OK')
