from pathlib import Path
from tempfile import TemporaryDirectory
import os
import runpy
import subprocess
from unittest.mock import patch

check = runpy.run_path("deploy/install_check.py")
admin = check["admin"]
domain = check["domain"]


def reject(fn):
    try:
        fn()
    except SystemExit as exc:
        assert "HestiaCP" in str(exc) and "private" not in str(exc)
        return
    raise AssertionError("Unexpected success")


with TemporaryDirectory() as tmp, patch.dict(os.environ, {"CD_ADMIN": ""}), patch("subprocess.run") as run:
    root = Path(tmp)
    admin.__globals__["ROOT"] = root
    (root / "conf").mkdir()
    (root / "conf/hestia.conf").write_text("ROOT_USER='Almas'\n")
    def response(data, code=0):
        run.return_value = subprocess.CompletedProcess([], code, data)
    response(b'{"Almas":{"ROLE":"admin","SUSPENDED":"no"}}')
    assert admin() == "Almas"
    assert run.call_args.args[0][-2:] == ["Almas", "json"]
    os.environ["CD_ADMIN"] = "custom"
    response(b'{"custom":{"ROLE":"admin","SUSPENDED":"no"}}')
    assert admin() == "custom"
    for data in (b"", b"private", b"[]", b'{"custom":{"ROLE":"user","SUSPENDED":"no"}}', b'{"custom":{"ROLE":"admin","SUSPENDED":"yes"}}'):
        response(data)
        reject(admin)
    response(b"private", 2)
    reject(admin)
    reject(lambda: domain("ssl", "Almas", "example.com"))
    response(b'{"example.com":{"SUSPENDED":"no","SSL":"yes","DOCUMENT_ROOT":"/home/Almas/web/example.com/public_html/","IP":"192.0.2.1"}}')
    domain("root", "Almas", "example.com")
    assert domain("ssl", "Almas", "example.com") == "yes"
    assert domain("ip", "Almas", "example.com") == "192.0.2.1"


    os.environ['CD_ADMIN'] = ''
    response(b'{"Other":{"ROLE":"admin","SUSPENDED":"no"}}')
    assert admin('Other') == 'Other'
    response(b'{"client":{"ROLE":"user","SUSPENDED":"no"}}')
    reject(lambda: admin('client'))
    with patch.dict(admin.__globals__, {'configured_admin':lambda: ''}):
        response(b'{"admin":{"ROLE":"admin","SUSPENDED":"no"}}')
        assert admin() == 'admin'
        response(b'{"Manager":{"ROLE":"admin","SUSPENDED":"no"},"client":{"ROLE":"user","SUSPENDED":"no"}}')
        assert admin() == 'Manager'
        response(b'{"A":{"ROLE":"admin","SUSPENDED":"no"},"B":{"ROLE":"admin","SUSPENDED":"no"}}')
        with patch('sys.stdin.isatty', return_value=False):
            reject(admin)
        with patch('sys.stdin.isatty',return_value=True), patch('sys.stdin.readline',return_value='B'):
            assert admin() == 'B'

print("Installer checks OK")
