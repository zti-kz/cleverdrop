"""Filesystem fixtures only. All service and Hestia calls are replaced."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch


with TemporaryDirectory() as tmp:
    root=Path(tmp)
    src=Path('deploy/maintenance.py').read_text()
    for prefix in ('/opt/','/etc/','/usr/','/var/','/run/'):
        src=src.replace("'"+prefix,"'"+tmp+prefix)
    src=src.replace("path.relative_to('/')","path.relative_to("+repr(tmp)+")")
    ns={'__name__':'test'}
    exec(compile(src,'fixture','exec'),ns)
    calls=[]
    ns['run']=lambda *args,**kw:calls.append(args)
    for key in ('cfg','data','panel'):
        ns[key].mkdir(parents=True)
    (root/'opt/cleverdrop').mkdir()
    (root/'opt/cleverdrop/VERSION').write_text('v1.1.7')
    (ns['cfg']/'admin').write_text('owner')
    (ns['cfg']/'server').write_text('CD_HOST=drop.test')
    (ns['data']/'.courses').mkdir()
    backup=ns['snapshot']()
    ns['reset'](backup)
    assert (backup/'state/.courses').is_dir() and not list(ns['data'].iterdir())
    assert (ns['cfg']/'server').exists()
    backup=ns['snapshot']()
    with patch('subprocess.check_output',return_value=b'{"drop.test":{"PROXY":"cleverdrop"}}'):
        ns['uninstall'](backup)
    assert not ns['cfg'].exists() and (backup/'state').is_dir()
    assert any(c[1:]==('owner','drop.test','default') for c in calls)
    assert (backup/'config/server').read_text()=='CD_HOST=drop.test'
print('Maintenance backup, reset and uninstall fixtures OK')
