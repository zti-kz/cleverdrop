import runpy
import ssl
from pathlib import Path
from unittest.mock import patch, Mock
from tempfile import TemporaryDirectory

m = runpy.run_path('deploy/panel_tls.py')
ensure = m['ensure']
host = 'server.example.org'
invalid = ssl.SSLCertVerificationError('untrusted')
calls = []


def command(*args, **kw):
    exe = Path(args[0]).name
    calls.append(exe)
    return {'hostname': host.encode(), 'v-search-domain-owner': b'Almas',
            'v-list-user': b'{"Almas":{"ROLE":"admin","SUSPENDED":"no"}}'}.get(exe,b'')


with TemporaryDirectory() as tmp:
    root=Path(tmp)
    (root/'ssl').mkdir()
    for name in m['FILES']:
        (root/'ssl'/name).touch()
    with patch.dict(ensure.__globals__, {'H':root,'BACKUPS':root,'command':command,
                                        'source':lambda *args:b'valid'}), patch('time.sleep'):
        def exercise(responses, error=None, user='Almas', check=False):
            calls.clear()
            with patch.dict(ensure.__globals__,{'served':Mock(side_effect=responses)}):
                try:
                    ensure(host,8443,user,check)
                except Exception as exc:
                    if error is None or not isinstance(exc,error):
                        raise
                else:
                    assert error is None

        exercise([b'existing'])
        assert not calls
        exercise([invalid],ssl.SSLCertVerificationError,check=True)
        assert not calls
        exercise([ConnectionRefusedError()],ConnectionRefusedError)
        assert not calls
        exercise([invalid],RuntimeError,user='other')
        assert 'v-update-host-certificate' not in calls
        exercise([invalid,ConnectionRefusedError(),b'valid'])
        assert calls.count('v-update-host-certificate')==1 and calls.count('cp')==2
        exercise([invalid]+[b'wrong']*4,RuntimeError)
        assert calls.count('cp')==4 and 'v-restart-service' in calls
print('Panel TLS: trusted, audit, wrong owner, retry and rollback OK')

# Real local TLS: a test CA, an untrusted panel, a mock Hestia command and rollback.
import os
import socket
import subprocess
import threading
import shutil

with TemporaryDirectory() as tmp:
    root=Path(tmp)
    dest=root/'ssl'
    dest.mkdir()
    home=root/'home'
    src=home/'Almas/conf/web'/host/'ssl'
    src.mkdir(parents=True)
    key=src/(host+'.key')
    pem=src/(host+'.pem')
    crt=dest/'certificate.crt'
    private=dest/'certificate.key'
    ca=root/'ca.crt'
    def openssl(*args):
        subprocess.run(['openssl',*args],cwd=root,check=True,stderr=subprocess.PIPE)
    def req(cn,k,c,mode):
        openssl('req','-new','-newkey','ec','-pkeyopt','ec_paramgen_curve:P-256',
                '-nodes','-keyout',k,'-out',c,'-subj','/CN='+cn,*mode)
    req('TestCA','ca.key',ca,['-x509','-days','1','-addext','basicConstraints=critical,CA:TRUE','-addext','keyUsage=critical,keyCertSign,cRLSign','-addext','subjectKeyIdentifier=hash'])
    req(host,key,'site.csr',[])
    (root/'extensions').write_text('subjectAltName=DNS:'+host+'\nauthorityKeyIdentifier=keyid:always\n')
    openssl('x509','-req','-in','site.csr','-CA',ca,'-CAkey','ca.key','-CAcreateserial',
            '-days','1','-extfile','extensions','-out',pem)
    pem.write_bytes(pem.read_bytes()+ca.read_bytes())
    req(host,private,crt,['-x509','-days','1'])
    old=(crt.read_bytes(),private.read_bytes())
    actual=m['command']
    def local(*args,**kwargs):
        exe=Path(args[0]).name
        if exe=='v-update-host-certificate':
            shutil.copyfile(key,private)
            shutil.copyfile(pem,crt)
        if exe in ('openssl','cp'):
            return actual(*args,**kwargs)
        return command(*args,**kwargs)

    with socket.socket() as listener:
        listener.bind(('127.0.0.1',0))
        port=listener.getsockname()[1]
        listener.listen()
        listener.settimeout(.2)
        stop=threading.Event()
        def serve():
            while not stop.is_set():
                try:
                    conn,_=listener.accept()
                except socket.timeout:
                    continue
                with conn:
                    context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
                    context.load_cert_chain(crt,private)
                    try:
                        context.wrap_socket(conn,server_side=True).close()
                    except OSError:
                        pass
        thread=threading.Thread(target=serve,daemon=True)
        thread.start()
        try:
            with patch.dict(os.environ,{'SSL_CERT_FILE':str(ca)}),patch.dict(ensure.__globals__,{
                    'H':root,'HOME_BASE':home,'BACKUPS':root,'command':local}):
                calls.clear()
                ensure(host,port,'Almas')
                ensure(host,port,'Almas')
                assert calls.count('v-update-host-certificate')==1
                saved=next(root.glob('panel-tls-*'))
                m['restore'](saved)
                assert (crt.read_bytes(),private.read_bytes())==old
                key.write_bytes(private.read_bytes())
                try:
                    ensure(host,port,'Almas')
                except RuntimeError as err:
                    assert 'match' in str(err)
                else:
                    raise AssertionError('Mismatched key accepted')
        finally:
            stop.set()
            thread.join(2)
print('Local TLS, key matching, backup and restore OK')
