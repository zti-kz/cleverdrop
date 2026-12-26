import fcntl
import os
import runpy
import tempfile
import time
from pathlib import Path
from unittest.mock import patch

s=runpy.run_path('deploy/sessions.py')
assert s['usage'](80,20)=='WARN 80%'
assert s['usage'](95,5)=='CRITICAL 95%'
with tempfile.TemporaryDirectory() as name:
    root=Path(name)
    home=root/'home'
    tmp=home/'User'/'tmp'
    tmp.mkdir(parents=True)
    outside=root/'outside'
    outside.mkdir()
    (outside/'sess_safe').touch()
    (tmp/'sess_link').symlink_to(outside/'sess_safe')
    (home/'Other').mkdir()
    (home/'Other/tmp').symlink_to(outside)
    (home/'Symlink').symlink_to(home/'User')
    (tmp/'sess_dir').mkdir()
    (tmp/'sess_dir/sess_child').touch()
    (tmp/'sess_doc.txt').touch()
    (tmp/'sess_hard').hardlink_to(outside/'sess_safe')
    (tmp/'sess_old').touch()
    (tmp/'sess_busy').touch()
    os.mkfifo(tmp/'sess_fifo')
    now=time.time()
    later=now+90000
    (tmp/'sess_fresh').touch()
    os.utime(tmp/'sess_fresh',(later,later))
    assert s['scan'](home,True,now)==(4,0,0,0)
    assert s['scan'](home,False,later)==(4,2,0,0)
    with (tmp/'sess_busy').open() as f:
        fcntl.flock(f,fcntl.LOCK_EX)
        assert s['scan'](home,True,later)==(4,2,1,0)
    assert not (tmp/'sess_old').exists()
    for safe in ('sess_link','sess_dir/sess_child','sess_doc.txt','sess_hard','sess_busy','sess_fresh','sess_fifo'):
        assert (tmp/safe).exists()
    assert (outside/'sess_safe').exists()
    with patch.dict(s['main'].__globals__,{'LEGACY':str(outside)}),patch('os.geteuid',return_value=0),patch('subprocess.run') as call:
        for mode in ('enable','clean'):
            try:
                s['main'](mode)
            except SystemExit:
                pass
            else:
                raise AssertionError(mode)
        call.assert_not_called()
print('Inodes, inspection, locked files, links and duplicate schedule OK')
