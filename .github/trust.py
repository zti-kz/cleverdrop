"""Use a separate socket, inert action, synthetic log and a disposable jail."""
import importlib.util, os, shutil, tempfile, time
from pathlib import Path
spec=importlib.util.spec_from_file_location("trusted","deploy/trust.py")
t=importlib.util.module_from_spec(spec)
spec.loader.exec_module(t)
with tempfile.TemporaryDirectory() as work:
    d=Path(work)
    (d/'jail.d').mkdir()
    shutil.copy('/etc/fail2ban/fail2ban.conf',d)
    (d/'auth.log').touch()
    (d/'fail2ban.local').write_text('[Definition]\nlogtarget = '+str(d/'debug.log')+'\ndbfile = None\n')
    t.CLIENT+=['-c',work,'-s',str(d/'server.sock'),'-p',str(d/'server.pid')]
    t.TARGET=d/'jail.d'/'test.local'
    for inherit in [False,True]:
        extra='ignoreip = 127.0.0.1/8 192.0.2.25\n' if inherit else ''
        (d/'jail.conf').write_text('[DEFAULT]\n'+extra+'[ssh-iptables]\nenabled = true\nbackend = polling\nlogpath = '+str(d/'auth.log')+'\nfailregex = ^failed <HOST>$\naction =\n')
        t.client('start')
        try:
            time.sleep(.8)
            before=t.configured()
            assert bool(before)==inherit,before
            for bad in ['', '10.0.0.5','0.0.0.0/0','127.0.0.1']:
                os.environ['SSH_CONNECTION']=bad+' 50210 192.0.2.42 22'
                try:t.update(True)
                except ValueError:pass
                else:raise AssertionError('invalid address')
            os.environ['SSH_CONNECTION']='1.1.1.1 50210 192.0.2.42 22'
            t.update(True)
            t.update(True)
            assert t.configured()==before|{'1.1.1.1'}
            t.update(False)
            assert t.configured()==before
            assert '1.1.1.1' not in t.client('get',t.JAIL,'ignoreip')
        finally:
            t.client('stop')
            time.sleep(1)
