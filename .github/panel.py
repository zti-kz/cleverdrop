import shutil, http.client, pathlib, re, socket, subprocess, tempfile, time, urllib.parse
from pathlib import Path
with tempfile.TemporaryDirectory() as folder:
    d=Path(folder)
    (d/'inc').mkdir()
    import os
    guard=os.getenv('CD_CSRF_TEST')
    if guard: shutil.copyfile(guard,d/'inc/prevent_csrf.php')
    (d/'inc/main.php').write_text('''<?php session_start(); $read_only=false;
    $_SESSION["POLICY_CSRF_STRICTNESS"]=1;
    $_SERVER["DOCUMENT_URI"]="/cleverdrop-admin/index.php";
    if(file_exists(__DIR__."/prevent_csrf.php")) require __DIR__."/prevent_csrf.php";
    if($_SERVER["REQUEST_METHOD"]==="GET" && empty($_SERVER["HTTP_REFERER"])) {http_response_code(400);exit;}
    ''')
    (d/'auth.php').write_text('<?php session_start();$_SESSION=["user"=>"admin","token"=>"test","VERSION"=>"v","userContext"=>"admin","look"=>$_GET["look"]??""];')
    (d/'admin.php').write_text(Path("deploy/admin.php").read_text().replace("@ADMIN@","admin").replace("@HOST@","drop.test").replace("/opt/cleverdrop-panel/",d.as_posix()+"/"))
    (d/'cleverdrop-admin').mkdir()
    shutil.copyfile(d/'admin.php',d/'cleverdrop-admin/index.php')
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0))
        port=sock.getsockname()[1]
    proc=subprocess.Popen(['php','-d','session.save_path='+folder,'-S',f'127.0.0.1:{port}','-t',folder])
    try:
        time.sleep(.6)
        def send(path,cookie='',data=None,ref=''):
            c=http.client.HTTPConnection('127.0.0.1',port,timeout=3)
            c.request('POST' if data else 'GET',path,urllib.parse.urlencode(data) if data else None,{'Cookie':cookie,'Origin':f'http://127.0.0.1:{port}',**({'Referer':ref} if ref else {}),'Content-Type':'application/x-www-form-urlencoded'})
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
            assert page.status==200 and 'location.replace' in page.text and '<form' not in page.text
            direct=send('/admin.php?panel=1',cookie)
            assert 'location.replace' not in direct.text and '<form' not in direct.text
            external=send('/admin.php',cookie,ref='https://external.test/')
            assert 'location.replace' in external.text and '<form' not in external.text
            page=send('/admin.php?panel=1',cookie,ref=f'http://127.0.0.1:{port}/cleverdrop-admin/')
            assert page.status==200,page.text
            (d/'status').write_text('running')
            busy=send('/admin.php',cookie,ref=f'http://127.0.0.1:{port}/')
            assert 'role="progressbar"' in busy.text and '<form' not in busy.text
            (d/'status').write_text('done')
            assert 'role="progressbar"' not in page.text
            assert 'name="confirm"' not in page.text
            form=dict(token='test',cd_manage=re.search('name="cd_manage" value="([^"]+)"',page.text)[1])
            assert send('/admin.php',cookie,{**form,'token':'invalid'}).status==403
            assert send('/admin.php',cookie,{**form,'cd_manage':'invalid'}).status==403
            assert not (d/'request').exists()
            assert send('/admin.php',cookie,form).status==303
            assert (d/'request').read_text()=="start\n"
            assert send('/admin.php',cookie,form).status==403
        if os.getenv('CD_BROWSER'):
            from playwright.sync_api import sync_playwright
            with sync_playwright() as p:
                browser=p.chromium.launch(channel='chrome',headless=True)
                page=browser.new_page()
                base=f'http://127.0.0.1:{port}'
                page.goto(base+'/auth.php')
                page.goto(base+'/cleverdrop-admin/')
                page.wait_for_selector('form button',timeout=4500)
                print('Chrome: direct admin entry OK')
                browser.close()
    finally:
        proc.terminate()
        proc.wait()
