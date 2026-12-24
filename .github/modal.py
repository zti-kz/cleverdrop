import hmac
import subprocess,tempfile,pathlib,shutil,http.client,time,socket
class Session:
 cookie=''
 def get(self,url,origin="",**kw):
  c=http.client.HTTPConnection('127.0.0.1',port)
  c.request("GET",url.split(str(port),1)[1],headers={"Cookie":self.cookie,"Origin":origin})
  r=c.getresponse()
  if r.headers.get('Set-Cookie'): self.cookie=r.headers['Set-Cookie'].split(';')[0]
  r.body=r.read()
  return r
with tempfile.TemporaryDirectory() as folder:
 p=pathlib.Path(folder)
 (p/'inc').mkdir();(p/'cleverdrop').mkdir()
 (p/'inc/main.php').write_text('<?php session_start(); $read_only=false;')
 (p/'login.php').write_text('''<?php session_start();$_SESSION["user"]="admin";$_SESSION["VERSION"]="1";$_SESSION["FILE_MANAGER"]="true";$_SESSION["token"]="fixture-token";$_SESSION["userContext"]="admin";unset($_SESSION["look"]);if(isset($_GET["switch"]))$_SESSION["look"]="student";session_regenerate_id(true);header("Location: ".$_SESSION["request_uri"]);''')
 (p/'cleverdrop/index.php').write_text(pathlib.Path('deploy/index.php').read_text().replace('@HOST@','example.test').replace('@KEY@','fixture'))
 (p/'cleverdrop/modal.php').write_text(pathlib.Path("deploy/modal.php").read_text().replace("@HOST@","example.test"))
 with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
 proc=subprocess.Popen(['php','-d','session.save_path='+str(p.resolve()),'-S',f'127.0.0.1:{port}','-t',folder],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  time.sleep(.5)
  for who in ['admin','student']:
   c=Session();base=f'http://127.0.0.1:{port}';path='/cleverdrop/?state='+'a'*64
   assert c.get(base+path+"&probe=1",origin="https://other.test").status==403
   assert c.get(base+path+"&probe=1",origin="https://example.test").status==401
   modal=c.get(base+path+"&modal=1")
   assert modal.status==200 and b'<dialog ' in modal.body and b'src="/login/"' in modal.body
   assert b'<header' not in modal.body and b'height:100dvh' in modal.body
   assert b'max-width:none' in modal.body and b'max-height:none' in modal.body
   assert "frame-ancestors 'none'" in modal.headers['Content-Security-Policy']
   assert c.get(base+'/login.php'+('?switch=1' if who=='student' else ''),allow_redirects=False).headers['Location']==path+"&finish=1"
   assert b'cleverdrop-ready' in c.get(base+path+'&finish=1').body
   assert c.get(base+path,allow_redirects=False).headers['Location'].startswith('https://example.test/#'+who+'.')
   probe=c.get(base+path+"&probe=1",origin="https://example.test")
   assert probe.status==200 and probe.headers["Access-Control-Allow-Origin"]=="https://example.test"
   assert c.get(base+'/cleverdrop/?files='+who).headers['Location']=='/fm/'
   assert c.get(base+'/cleverdrop/?files=another').status==403
   target='admin' if who=='student' else 'student'
   def ticket(until):
    job='b'*64
    sig=hmac.digest(b'fixture',f'files:admin:{target}:{until}:{job}:lesson.test'.encode(),'sha256').hex()
    return f'{base}/cleverdrop/?files={target}&actor=admin&expires={until}&id={job}&site=lesson.test&sig={sig}'
   link=ticket(int(time.time())+25)
   assert c.get(ticket(int(time.time())-1)).status==403
   assert c.get(link+'1').status==403
   assert c.get(link.replace('files='+target,'files=another')).status==403
   assert c.get(link.replace('lesson.test','different.test')).status==403
   assert c.get(link.replace('lesson.test','../other')).status==403
   page=c.get(link)
   assert page.status==200 and (b'loginas=student' if target=='student' else b'logout') in page.body
   assert c.get(link).status==403
   assert c.get(base+'/cleverdrop/?files='+target+'&checked=1').status==403
   c.get(base+'/login.php'+('?switch=1' if target=='student' else ''))
   finish=base+'/cleverdrop/?files='+target+'&checked='+'b'*64
   opened=c.get(finish)
   assert opened.status==200 and b'/web/lesson.test/public_html' in opened.body and b'/changedir' in opened.body
   assert c.get(finish).status==403
   exp=int(time.time())+25
   job='d'*64
   db=target+'_db'
   sig=hmac.digest(b'fixture',f'files:admin:{target}:{exp}:{job}:lesson.test:{db}'.encode(),'sha256').hex()
   address=f'{base}/cleverdrop/?files={target}&actor=admin&expires={exp}&id={job}&site=lesson.test&database={db}&sig={sig}'
   assert c.get(address.replace(db,'other_db')).status==403
   dbpage=c.get(address)
   assert dbpage.status==200 and db.encode() in dbpage.body and b'hestia-sso.php' in dbpage.body
   assert c.get(address).status==403
   print('SSO fixture OK',who)
 finally:proc.terminate();proc.wait()

