import http.client, pathlib, re, socket, subprocess, tempfile, time, urllib.parse
from pathlib import Path
with tempfile.TemporaryDirectory() as folder:
    d=Path(folder)
    (d/'inc').mkdir()
    (d/'inc/main.php').write_text('<?php session_start();$read_only=false;')
    (d/'auth.php').write_text('<?php session_start();$_SESSION=["user"=>"admin","token"=>"test","VERSION"=>"v","userContext"=>"admin","look"=>$_GET["look"]??""];')
    (d/'admin.php').write_text(Path("deploy/admin.php").read_text().replace("@ADMIN@","admin").replace("@HOST@","drop.test").replace("/opt/cleverdrop-panel/",folder+"/"))
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0))
        port=sock.getsockname()[1]
    proc=subprocess.Popen(['php','-d','session.save_path='+folder,'-S',f'127.0.0.1:{port}','-t',folder])
    try:
        time.sleep(.6)
        def send(path,cookie='',data=None):
            c=http.client.HTTPConnection('127.0.0.1',port,timeout=3)
            c.request('POST' if data else 'GET',path,urllib.parse.urlencode(data) if data else None,{'Cookie':cookie,'Content-Type':'application/x-www-form-urlencoded'})
            res=c.getresponse()
            res.text=res.read().decode()
            c.close()
            return res
        for look in ['user','']:
            cookie=send('/auth.php?look='+look).getheader('Set-Cookie').split(';')[0]
            page=send('/admin.php',cookie)
            if look:
                assert page.status==403
                continue
            assert page.status==200,page.text
            form=dict(confirm='drop.test',token='test',cd_manage=re.search('name="cd_manage" value="([^"]+)"',page.text)[1])
            assert send('/admin.php',cookie,{**form,'token':'invalid'}).status==403
            assert send('/admin.php',cookie,{**form,'confirm':'wrong.test'}).status==403
            assert not (d/'request').exists()
            assert send('/admin.php',cookie,form).status==303
            assert (d/'request').read_text()=="start\n"
            assert send('/admin.php',cookie,form).status==403
    finally:
        proc.terminate()
        proc.wait()
