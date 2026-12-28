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
    (d/'admin.php').write_text(Path("deploy/admin.php").read_text().replace("/opt/cleverdrop/VERSION",d.as_posix()+"/VERSION").replace("@ADMIN@","admin").replace("@HOST@","drop.test").replace("/opt/cleverdrop-panel/",d.as_posix()+"/"))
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
        ref=f'http://127.0.0.1:{port}/'
        (d/'VERSION').write_text('v1.0.2')
        assert 'id="seconds"' in send('/admin.php',cookie,ref=ref).text
        assert 'value="test"' in send('/admin.php',cookie,ref=ref).text
        notes=d/'releases.json'
        notes.write_text('{"v1.0.2":"previous"}')
        same=send('/admin.php',cookie,ref=ref)
        assert 'value="test"' in same.text and 'value="stable"' in same.text and 'id="seconds"' not in same.text
        channel_form=dict(token='test',cd_manage=re.search('name="cd_manage" value="([^"]+)"',same.text)[1],channel='test')
        assert send('/admin.php',cookie,{**channel_form,'token':'invalid'}).status==403
        assert send('/admin.php',cookie,channel_form).status==303
        assert (d/'request').read_text().strip()=='test'
        (d/'status').write_text('done')
        assert 'id="seconds"' in send('/admin.php',cookie,ref=ref).text
        send('/admin.php',cookie,ref=ref)
        notes.write_text('{"v1.0.2":"previous","v1.0.3":"<new>","v1.0.4":"latest"}')
        offer=send('/admin.php',cookie,ref=ref).text
        assert '&lt;new&gt;' in offer and 'latest' in offer and 'previous' in offer and 'previous' not in offer.split('<details>')[0]
        form['cd_manage']=re.search('name="cd_manage" value="([^"]+)"',offer)[1]
        assert send('/admin.php',cookie,form).status==303
        assert (d/'request').read_text().strip()=='v1.0.4'
        (d/'VERSION').write_text('v1.0.4')
        done=send('/admin.php',cookie,ref=ref).text
        assert 'updated=v1.0.4&amp;from=v1.0.2' in done and '<form' not in done
        assert 'id="seconds"' not in send('/admin.php',cookie,ref=ref).text
        assert send('/admin.php',cookie,form).status==403
        (d/'VERSION').write_text('v1.0.2')
        if os.getenv('CD_BROWSER'):
            from playwright.sync_api import sync_playwright
            with sync_playwright() as p:
                browser=p.chromium.launch(channel='chrome',headless=True)
                page=browser.new_page()
                base=f'http://127.0.0.1:{port}'
                page.goto(base+'/auth.php')
                page.goto(base+'/cleverdrop-admin/')
                page.wait_for_selector('form button',timeout=4500)
                page.route('https://drop.test/**',lambda route:route.fulfill(body='returned'))
                page.click('form button')
                (d/'VERSION').write_text('v1.0.4')
                page.wait_for_selector('#seconds',timeout=7000)
                assert page.inner_text('#seconds')=='7'
                page.wait_for_url('https://drop.test/?updated=v1.0.4&from=v1.0.2',timeout=9500)
                print('Chrome: release notes, panel and countdown OK')
                browser.close()
    finally:
        proc.terminate()
        proc.wait()
