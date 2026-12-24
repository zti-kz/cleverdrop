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
    m.installed.write_text('v0.1.0-beta.27')
    with patch.object(m,'newest',return_value='v0.1.0-beta.28'),patch.object(subprocess,'check_output') as policy,patch.object(subprocess,'run') as run:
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
