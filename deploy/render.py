"""One render per container. All writable data is discarded on exit."""
import os, pathlib, re, shutil, subprocess, sys, tarfile, time
from pathlib import Path
host, route, width, db = sys.argv[1:]
quiet = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
os.umask(0o077)
with tarfile.open(fileobj=sys.stdin.buffer,mode="r|") as bundle:
    for item in bundle:
        name = Path(item.name)
        if not item.isfile() or name.is_absolute() or '..' in name.parts:
            raise ValueError('invalid entry')
        name.parent.mkdir(parents=True,exist_ok=True)
        with name.open('xb') as out:
            shutil.copyfileobj(bundle.extractfile(item),out)
sys.stdin.buffer.read()
if not db or not re.fullmatch('[A-Za-z0-9_]+',db):
    db='preview'
if Path('database.sql').exists():
    subprocess.run(['mariadb-install-db','--no-defaults','--datadir=/tmp/db','--auth-root-authentication-method=normal','--skip-test-db'],check=True,**quiet)
    server=subprocess.Popen(['mariadbd','--no-defaults','--datadir=/tmp/db','--socket=/tmp/mysql.sock','--pid-file=/tmp/mysql.pid','--skip-networking','--innodb-buffer-pool-size=32M','--max-allowed-packet=64M','--local-infile=0'],**quiet)
    for _ in range(150):
        if Path('mysql.sock').exists():break
        time.sleep(.1)
    client=['mariadb','--no-defaults','--socket=/tmp/mysql.sock','--binary-mode','--local-infile=0','--max-allowed-packet=64M']
    subprocess.run(client+['-uroot','-e',f"CREATE DATABASE {db} CHARACTER SET utf8mb4; CREATE USER 'preview'@'localhost' IDENTIFIED BY 'temporary'; GRANT ALL ON {db}.* TO 'preview'@'localhost'"],check=True,**quiet)
    with open('database.sql','rb') as data:
        subprocess.run(client+['-upreview','-ptemporary',db],stdin=data,check=True,**quiet)
    Path('database.sql').unlink()
    wp=Path('site/wp-config.php')
    if wp.exists():
        text=wp.read_text()
        for k,v in [('DB_NAME',db),('DB_USER','preview'),('DB_PASSWORD','temporary'),('DB_HOST','localhost')]:
            text=re.sub(r"""define\s*\(\s*['"]"""+k+r"""['"]\s*,[^;]*;""",f"define('{k}','{v}');",text)
        wp.write_text(text.replace('<?php',"<?php define('WP_HOME','http://127.0.0.1:8080');define('WP_SITEURL',WP_HOME);define('DISABLE_WP_CRON',true);",1))
    for file in ('site/.env','site/database.php'):
        p=Path(file)
        if not p.exists():continue
        text=p.read_text()
        if file.endswith('.env'):
            for k,v in [('DB_HOST','localhost'),('DB_DATABASE',db),('DB_USERNAME','preview'),('DB_PASSWORD','temporary'),('DB_SOCKET','/tmp/mysql.sock')]:
                text=re.sub('(?m)^'+k+'=.*$',k+'='+v,text)
        elif text.startswith("<?php\n$db=new PDO('mysql:host=localhost;dbname="):
            text="<?php\n$db=new PDO('mysql:host=localhost;dbname="+db+";charset=utf8mb4','preview','temporary');"
        p.write_text(text)
php=subprocess.Popen(['php','-d','pdo_mysql.default_socket=/tmp/mysql.sock','-d','mysqli.default_socket=/tmp/mysql.sock','-d','display_errors=0','-S','127.0.0.1:8080','-t','site'],**quiet)
time.sleep(.4)
subprocess.run(['chromium','--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--user-data-dir=/tmp/browser','--window-size='+width+',1000','--screenshot=/tmp/result.png','--virtual-time-budget=3000','http://127.0.0.1:8080'+route],check=True,timeout=45,**quiet)
with open('/tmp/result.png','rb') as image:
    shutil.copyfileobj(image,sys.stdout.buffer)
