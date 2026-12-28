"""Run only on the disposable CI runner after runner.sh."""
from http.client import HTTPConnection
from http.cookies import SimpleCookie
import hashlib, hmac, io, json, os, socket, zipfile
from pathlib import Path

cookies = {}
def call(op, data=None, headers=None, code=200):
    conn = HTTPConnection("drop.test")
    conn.sock = socket.socket(socket.AF_UNIX)
    conn.sock.settimeout(20)
    conn.sock.connect("/run/cleverdrop-web/web.sock")
    conn.request("GET" if data is None else "POST", "/api/"+op, data, {
        "X-CleverDrop": "1", "Origin": "https://drop.test",
        "Cookie": "; ".join(k+"="+v for k,v in cookies.items()), **(headers or {})})
    res = conn.getresponse()
    content = res.read()
    assert res.status == code, (op, res.status, content[:80])
    for key,value in res.getheaders():
        if key.lower() == "set-cookie":
            cookies.update({k:v.value for k,v in SimpleCookie(value).items()})
    conn.close()
    return json.loads(content) if res.getheader("Content-Type") == "application/json" else content

call("login", code=303)
key = Path("/etc/cleverdrop/key").read_bytes().strip()
sign = hmac.new(key, (cookies["__Host-cdstate"]+".cdstudent").encode(), hashlib.sha256)
call("auth", b"", {"X-CD-User":"cdstudent","X-CD-Signature":sign.hexdigest()})
assert call("sites")["Sites"] == ["lesson.test"]
call("sites?owner=admin",code=403)
call("terminal",b'{"action":"open","user":"root"}',code=403)
call("ai-key",code=403)
call("ai-key",b'{"disconnect":true}',code=403)
call("ai-edit?site=lesson.test",b'{"task":"Change the heading"}',code=403)
call("maintenance",code=403)
call("ai-maintenance",b'{"task":"Check the server"}',code=403)
call("maintenance",b'{"action":"status"}',code=403)
assert not call("sites")["Users"] and "SiteIndex" not in call("sites")
assert not call("sites")["PanelManage"]
def manage(site, action, code=200, **opts):
    return call("manage?site="+site,json.dumps(dict(action=action,**opts)).encode(),code=code)
call("manage?site=lesson.test&owner=admin",b'{"action":"cache"}',code=403)
call("manage?site=lesson.test",code=403)
call("preview?site=unknown.test&path=/",b"",code=403)
for bad in ["drop.test","lesson.test","../outside","bad-.test","panel.test:8083"]:
    manage(bad,"create",403,kind="html")
manage("unknown.test","cert",403)
manage("lesson.test","php",403,php="default")
settings=manage("lesson.test","settings")
assert "PHP" not in settings and settings["Force"],settings
made=manage("fresh.test","create",kind="php")
assert not made["Failed"] and made["Login"]==made["DB"] and made["Password"],made["Failed"]
assert call("metadata?site=fresh.test")["db"]==made["DB"]
folder=Path("/home/cdstudent/web/fresh.test/public_html")
assert (folder/"index.php").owner()=="cdstudent"
assert made["Login"] in (folder/"database.php").read_text()
manage("fresh.test","php",403,php="PHP-8_2")
manage("fresh.test","newDB",403)
assert manage("fresh.test","cache")["Completed"]==["clearCache"]
# The fixture uses the current account, a local HTTP endpoint and a disposable MariaDB.
assert manage("fresh.test","address")["IP"]=="192.0.2.4"
envfile=Path("/home/cdstudent/web/lesson.test/public_html/.env")
envfile.write_text("DB_DATABASE=cdstudent_db\nDB_PASSWORD=private\n")
lookup=call("identify?site=lesson.test",b"")
assert lookup["detected"]=="cdstudent_db" and "private" not in str(lookup)
call("bind?site=lesson.test&db=",b"")
assert not call("identify?site=lesson.test",b"")["db"]
envfile.unlink()
call("bind?site=fresh.test&db=cdstudent_db",b"")
import threading
from http.server import BaseHTTPRequestHandler,HTTPServer
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(500 if (folder/"index.html").exists() else 200)
        self.end_headers()
with HTTPServer(("127.0.0.1",80),Handler) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    orig=call("state?site=fresh.test")["rev"]
    broken=io.BytesIO()
    with zipfile.ZipFile(broken,"w") as z:
        z.writestr("public_html/index.html","broken")
        z.writestr("database.sql","CREATE TABLE lesson(id int); INSERT INTO lesson VALUES (5);")
    params="?site=fresh.test&sql=yes&rev="+orig
    result=call("check"+params,broken.getvalue())
    assert result["fileDetails"]
    outcome=call("publish"+params+"&digest="+result["digest"],broken.getvalue())
    assert outcome["health"]["RolledBack"],outcome["health"]
    assert (folder/"index.php").exists() and not (folder/"index.html").exists()
    assert call("state?site=fresh.test")["rev"]==orig
    server.shutdown()


call("login",code=303)
sign = hmac.new(key, (cookies["__Host-cdstate"]+".admin").encode(), hashlib.sha256)
call("auth", b"", {"X-CD-User":"admin","X-CD-Signature":sign.hexdigest()})
assert "cdstudent" in call("sites")["Users"]
assert call("sites")["SiteIndex"]["cdstudent"]==["lesson.test"]
manage("test.test","address",403)
manage("test.test","create",403,kind="html")
call("maintenance?owner=cdstudent",b'{"action":"status"}',code=403)
call("maintenance",b'{"action":"reboot"}',code=400)
call("maintenance",b'{"action":"reset"}',code=400)
import time
job=call("maintenance",b'{"action":"status"}')
for _ in range(30):
    time.sleep(.3)
    report=call("maintenance")
    if report.get("request")==job["request"] and report.get("state")=="done":
        break
else:
    raise AssertionError(report)
assert "cleverdrop.service · active" in report["lines"],report
assert call("sites")["PanelManage"]=="https://drop.test:8083/cleverdrop-admin/index.php"
call("ai-maintenance",b'{"task":"Check the server"}',code=412)
call("terminal",b'{"action":"open","user":"root@remote"}',code=400)
call("terminal",b'{"action":"read"}',code=410)
switched=call("sites?owner=cdstudent")
assert "SiteIndex" not in switched
assert not switched["PanelManage"] and not switched["Users"] and switched["SwitchFiles"]
assert "cdstudent" in call("sites")["Users"]
call("sites?owner=outsider",code=403)
q = "?site=lesson.test&owner=cdstudent"
call("bind"+q+"&db=cdstudent_db", b"")
call("database"+q+"&db=other_db",b"",code=403)
assert call("database"+q+"&db=cdstudent_db",b"")=="/phpmyadmin/index.php?db=cdstudent_db&route=%2Fdatabase%2Fstructure"
rev = call("state"+q)["rev"]
assert "PHP Warning" in call("logs"+q)["lines"]
call("logs?site=other.test&owner=cdstudent",code=403)
for broken in [False,True]:
    nested=io.BytesIO()
    with zipfile.ZipFile(nested,"w") as z:
        z.writestr("outer/public_html/index.php", "<?php echo ;" if broken else "<?php echo 1;")
    params=q+"&rev="+rev
    result=call("check"+params,nested.getvalue())
    assert result["review"]["prefix"]=="outer/"
    assert result["lint"]["Checked"]==1, result["lint"]
    assert bool(result["lint"]["Failed"])==broken
    if broken:
        call("publish"+params+"&digest="+result["digest"],nested.getvalue(),code=422)
        assert Path("/home/cdstudent/web/lesson.test/public_html/index.html").read_text().strip()=="demo"
source = zipfile.ZipFile(io.BytesIO(call("export"+q)))
assert set(source.namelist()) == {"PROJECT.md","database.sql","public_html/index.html","public_html/large.bin"}
assert b"INSERT INTO" in source.read("database.sql")
only_sql=io.BytesIO()
with zipfile.ZipFile(only_sql,"w",zipfile.ZIP_DEFLATED) as z:
    for name in source.namelist():
        z.writestr(name,source.read(name)+(b"\n-- preview\n" if name=="database.sql" else b""))
for flag in ["no","yes"]:
    preview=call("check"+q+"&rev="+rev+"&sql="+flag,only_sql.getvalue())
    assert preview["database"]["Changed"]
    assert bool(preview["diff"].get("~"))==(flag=="yes")

buf = io.BytesIO()
with zipfile.ZipFile(buf,"w") as z:
    z.writestr("public_html/index.html", "new")
    z.writestr("database.sql","CREATE TABLE lesson (id int); INSERT INTO lesson VALUES (2);")
def publish(params, data):
    r = call("check"+params, data)
    result=call("publish"+params+"&digest="+r["digest"], data)
    assert result["health"]["TLS"]=="unknown" # fixture has no vhost IP
lines=call("check"+q+"&rev="+rev,buf.getvalue())
assert any("L1" in text for text in lines["fileDetails"]),lines["fileDetails"]
index = Path("/home/cdstudent/web/lesson.test/public_html/index.html")
original=index.stat().st_ino
preview=call("check"+q+"&rev="+rev,buf.getvalue())
call("publish"+q+"&rev="+rev+"&sql=yes&scope=database&digest="+preview["database"]["Only"],buf.getvalue())
assert index.read_text().strip()=="demo" and index.stat().st_ino==original
state=call("state"+q)
assert state["rev"]!=rev
call("publish"+q+"&sql=yes&scope=database&rev="+state["rev"]+"&version="+state["history"][0]["ID"]+"&digest="+rev,b"")
assert call("state"+q)["rev"]==rev
publish(q+"&sql=yes&rev="+rev, buf.getvalue())
assert index.read_text() == "new" and index.owner()=="cdstudent"
state = call("state"+q)
publish(q+"&sql=yes&rev="+state["rev"]+"&version="+state["history"][0]["ID"], b"")
assert index.read_text().strip()=="demo"
assert call("state"+q)["rev"] == rev
print("Student export, file + SQL publish and rollback verified")

assert b"CleverDrop-Site: lesson.test" in source.read("PROJECT.md")
params=q+"&rev="+rev
call("checkpoint"+params,"Р”Рѕ РїСЂР°РІРєРё".encode())
assert call("state"+q)["history"][0]["Label"]=="Р”Рѕ РїСЂР°РІРєРё"
for domain in ["other.test","lesson.test"]:
    patch=io.BytesIO()
    with zipfile.ZipFile(patch,"w") as z:
        z.writestr("PROJECT.md","CleverDrop-Site: "+domain)
        z.writestr("CHANGES.md","New CSS")
        z.writestr("assets/theme.css","body{}")
    data=patch.getvalue()
    if domain!="lesson.test":
        call("check"+params+"&merge=yes",data,code=421)
        continue
    call("check"+params,data,code=400)
    result=call("check"+params+"&merge=yes",data)
    assert result["summary"]=="New CSS" and not result["diff"].get("в€’")
    publish(params+"&merge=yes",data)
    assert (index.parent/"assets/theme.css").read_text()=="body{}"
    assert index.read_text().strip()=="demo" and not (index.parent/"CHANGES.md").exists()
    state=call("state"+q)
    publish(q+"&rev="+state["rev"]+"&version="+state["history"][1]["ID"],b"")
    assert call("state"+q)["rev"]==rev
print("Live merge, site identity, named checkpoint and restore OK")

blocked=index.parent/os.fsdecode(b'legacy-\xff.html')
blocked.write_text('legacy')
assert call('state'+q,code=422)=={'code':'filenameEncoding','folder':'public_html'}
call('checkpoint'+q+'&dbzip=yes&db=cdstudent_db',b'Before import')
saved=call('state'+q+'&dbzip=yes')
assert saved[0]['Label']=='Before import',saved
with zipfile.ZipFile(io.BytesIO(call('export'+q+'&dbzip=yes&version='+saved[0]['ID']))) as version:
    assert 'database.sql' in version.namelist()
db_archive=call('export'+q+'&dbzip=yes')
with zipfile.ZipFile(io.BytesIO(db_archive)) as only:
    assert set(only.namelist())=={'PROJECT.md','database.sql'}
data=io.BytesIO()
with zipfile.ZipFile(data,'w') as only:
    only.writestr('database.sql','CREATE TABLE lesson (id int); INSERT INTO lesson VALUES (123);')
    only.writestr('public_html/index.html','must not be applied')
payload=data.getvalue()
params=q+'&dbzip=yes&db=cdstudent_db'
review=call('check'+params,payload)
assert not review['diff'] and review['database']['Only'],review
params+='&rev='+review['rev']
call('publish'+params+'&sql=yes&scope=both',payload,code=412)
original=index.read_bytes()
call('publish'+params+'&sql=yes&scope=database&digest='+review['database']['Only'],payload)
assert index.read_bytes()==original and blocked.read_text()=="legacy"
blocked.unlink()
# Real MariaDB export above the former 64 MiB limit on the disposable runner.
import subprocess
subprocess.run(['mariadb','cdstudent_db','-e',
    "CREATE TABLE wp_options_test (n INT, v LONGTEXT); INSERT INTO wp_options_test SELECT seq, REPEAT('x',1048576) FROM seq_1_to_93"],check=True)
assert call('metadata'+q)['sqlMiB']=='128'
assert call('state'+q)['db']=='cdstudent_db'
with zipfile.ZipFile(io.BytesIO(call('export'+q))) as dbzip:
    assert 93<<20 < dbzip.getinfo('database.sql').file_size < 128<<20
Path('/etc/cleverdrop/sql-limit').write_text('64')
call('state'+q,code=413)
call('bind'+q+'&db=foreign_user',b'',code=403)
call('bind'+q+'&db=',b'')
assert not call('state'+q)['db']
Path('/etc/cleverdrop/sql-limit').unlink()
print('93 MiB SQL export, size failure and manual fallback OK')
