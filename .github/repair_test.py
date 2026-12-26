import runpy
from pathlib import Path
from unittest.mock import patch

m=runpy.run_path('deploy/repair.py')
plan=m['package_plan']
repair=m['check_php']
scope=repair.__globals__
warn="PHP Warning: PHP Startup: Unable to load dynamic library 'apcu.so' (undefined symbol: smart_str_ferealloc)"
assert m['broken'](warn)=={'apcu'}
assert m['broken'](warn.replace('apcu.so','redis.so'))=={'redis'}
assert m['broken']('PHP 8.3.30')==set()
assert plan('Inst curl (1 Ubuntu)\nConf curl (1 Ubuntu)')==['curl']
for text,allowed in [('Remv nginx',None),('Inst nginx [1] (2 Ubuntu)',None),
                     ('Inst php8.5-cli (1 Ubuntu)',{'php8.3-cli'}),('Conf mysql',None)]:
    try:
        plan(text,allowed)
    except RuntimeError:
        continue
    else:
        raise AssertionError(text)

# Reproduce mismatched CLI and APCu packages without modifying the runner.
for compatible in (False,True):
    calls=[]
    def mock(*args,**kwargs):
        calls.append(args)
        if args[1]=='-v':
            return '' if any(c[:2]==('apt-get','-y') for c in calls) else warn
        if 'extension_dir' in args[-1]:
            return '/usr/lib/php/20230831'
        if args[1]=='-n' and 'exit(' in ' '.join(args):
            if not compatible:
                raise RuntimeError('Module probe failed')
            return ''
        if args[1]=='-n':
            return '8.3'
        if args[:2]==('dpkg-query','-S'):
            return 'php8.3-apcu: /usr/lib/php/20230831/apcu.so'
        if args[:2]==('apt-get','-s'):
            return 'Inst php8.3-cli [8.3.30] (8.3.38 repo)\nInst php8.3-common [8.3.30] (8.3.38 repo)'
        return ''
    versions={'php8.3-cli':'8.3.30','php8.3-common':'8.3.30','php8.3-apcu':'5.1.28','php8.3-fpm':'8.3.30'}
    with patch.dict(scope,{'run':mock,'installed':lambda branch:versions,
                           'candidate':lambda p:'5.1.28' if p.endswith('apcu') else '8.3.38'}), \
         patch('shutil.which',return_value='/usr/bin/php8.3'),patch.object(Path,'resolve',lambda p:p):
        try:
            repair(True)
        except RuntimeError as e:
            assert not compatible and str(e)=='Module probe failed',e
        assert any(c[:2]==('apt-get','-y') for c in calls)==compatible
print('Repair checks OK')
