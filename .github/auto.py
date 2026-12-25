import importlib.util, tempfile, subprocess
from pathlib import Path
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('cd_auto','deploy/auto.py')
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
assert m.version('v0.1.0')>m.version('v0.1.0-beta.30')>m.version('v0.1.0-beta.9')
assert not m.version('other')
with tempfile.TemporaryDirectory() as d:
    m.root=Path(d)
    m.installed=m.root/'VERSION'
    with patch.object(m.urllib.request,'urlopen') as url:
        url.return_value.__enter__.return_value.read.return_value=b'[{"tag_name":"v1.0.1","published_at":"now","body":"notes"},{"tag_name":"v1.0.2","draft":true}]'
        assert m.newest()=='v1.0.1'
        assert m.json.loads((m.root/'releases.json').read_text())=={'v1.0.1':'notes'}
    m.installed.write_text('v0.1.0-beta.27')
    with patch.object(m.urllib.request,'urlopen') as url:
        first=[dict(tag_name=f'v1.0.{i}',published_at='now') for i in range(100)]
        url.return_value.__enter__.return_value.read.side_effect=[m.json.dumps(first).encode(),b'[{"tag_name":"v0.1.0-beta.1","published_at":"then"}]']
        assert m.newest()=='v1.0.99'
        assert len(m.json.loads((m.root/'releases.json').read_text()))==101
    with patch.object(m,'newest' ,return_value='v0.1.0-beta.28'),patch.object(subprocess,'check_output') as policy,patch.object(subprocess,'run') as run:
        policy.return_value='Disabled'
        m.check(4)
        policy.side_effect=OSError
        m.check(4)
        policy.side_effect=None
        policy.return_value='Enabled\n'
        m.check(14)
        run.assert_not_called()
        m.check(4)
        assert run.call_args.kwargs['env']['CD_AUTO_TAG']=='v0.1.0-beta.28'
        m.installed.write_text('v0.1.0-beta.28')
        m.check(4)
        m.installed.write_text('v0.1.0')
        m.check(4)
        run.assert_called_once()
print('Hestia automatic updates OK')
