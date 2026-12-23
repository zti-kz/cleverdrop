const $=s=>document.querySelector(s)
const strings={
title:['Создавай с ИИ. Публикуй в один клик.','ЖИ көмегімен жаса. Бір шерту арқылы жарияла.','Create with AI. Publish in one click.'],
login:['Войти через HestiaCP','HestiaCP арқылы кіру','Sign in with HestiaCP'],
hint:['Используйте учётную запись HestiaCP. Если нужен пароль, панель откроется в отдельном окне.','HestiaCP тіркелгісін пайдаланыңыз. Құпиясөз қажет болса, панель бөлек терезеде ашылады.','Use your HestiaCP account. If a password is needed, the panel opens in a separate window.'],
pick:['Выберите пользователя, чтобы открыть его сайты.','Сайттарды көру үшін пайдаланушыны таңдаңыз.','Choose an account to view its sites.'],
projects:['Мои сайты','Менің сайттарым','My sites'],
account:['Пользователь','Пайдаланушы','Account'],
download:['Скачать проект','Жобаны жүктеп алу','Download project'],
upload:['Обновить сайт','Сайтты жаңарту','Update website'],
files:['Файлы сайта','Сайт файлдары','Website files'],
cancel:['Отмена','Бас тарту','Cancel'],
export:['Скачать ZIP','ZIP жүктеп алу','Download ZIP'],
drop:['Перетащите ZIP сюда. Перед публикацией вы увидите список изменений.','ZIP файлын осында сүйреңіз. Жариялау алдында өзгерістерді көресіз.','Drop a ZIP here to review changes before publishing.'],
zip:['Загрузить ZIP','ZIP жүктеу','Upload ZIP'],
403:['Нет прав на этот проект. Войдите снова.','Жобаға қолжетімділік жоқ. Қайта кіріңіз.','Access denied. Sign in again.'],
422:['Не удалось прочитать или записать файлы. Проверьте права, ссылки и свободное место.','Файлдарға қатынасты, сілтемелерді және бос орынды тексеріңіз.','Check file permissions, symbolic links and free space.'],
424:['Не удалось обработать базу. Проверьте выбор базы и SQL. Для работы с файлами выберите «Без базы».','Дерекқорды және SQL файлын тексеріңіз. Тек файлдар үшін «Дерекқорсыз» таңдаңыз.','Check your database and SQL. Choose No database for files only.'],
507:['Недостаточно места для резервной копии.','Сақтық көшірмеге орын жеткіліксіз.','Not enough storage for a backup.'],
logout:['Выйти','Шығу','Sign out'],site:['Сайт','Сайт','Site'],db:['База данных','Дерекқор','Database'],
none:['Без базы','Дерекқорсыз','No database'],demo:['Демо · данные до перезапуска','Демо · қайта іске қосқанға дейін','Demo · resets on restart'],
warn:['ZIP включает все файлы и выбранную базу. Проверьте пароли и личные данные перед отправкой ИИ.','ZIP ішінде барлық файлдар мен таңдалған дерекқор бар. ЖИ-ге жібермес бұрын құпиясөздер мен жеке деректерді тексеріңіз.','ZIP contains all files and the selected database. Check credentials and personal data before sharing with AI.'],
review:['+ Добавить · ~ Изменить · − Удалить','+ Қосу · ~ Өзгерту · − Жою','+ Add · ~ Change · − Delete'],
sql:['Выполнить SQL с заменой данных','Деректерді SQL арқылы ауыстыру','Run SQL and replace data'],
publish:['Опубликовать','Жариялау','Publish'],history:['История изменений','Өзгерістер тарихы','Change history'],
restore:['Восстановить','Қалпына келтіру','Restore'],
confirm:['Заменить файлы сайта','Сайт файлдарын ауыстыру','Replace site files'],
confirmDB:['Данные выбранной базы будут перезаписаны!','Таңдалған дерекқор қайта жазылады!','Selected database will be overwritten!'],
wait:['Обработка…','Өңделуде…','Working…'],done:['Опубликовано','Жарияланды','Published'],
same:['Нет изменений','Өзгерістер жоқ','No changes'],noSites:['У этой учётной записи нет доступных сайтов с каталогом public_html.','Қолжетімді сайттар жоқ','No eligible sites'],
400:['Проверьте ZIP и наличие index.html или index.php','ZIP және index.html немесе index.php файлын тексеріңіз','Check ZIP and index.html or index.php'],
409:['Проект изменился. Обновите страницу.','Жоба өзгерді. Бетті жаңартыңыз.','Project changed. Reload.'],
412:['Проверьте выбор базы и database.sql','Дерекқор мен database.sql файлын тексеріңіз','Check database selection and database.sql'],
413:['Лимит проекта — 512 МиБ и 50 000 файлов. SQL — до 64 МиБ.','Жоба тым үлкен','Project too large'],
error:['Ошибка. Проверьте сайт и журнал службы.','Қате. Сайт пен қызмет журналын тексеріңіз.','Error. Check the site and service log.']
}
$('#lang').value=localStorage.lang||'RU'
const t=k=>(strings[k]||strings.error)[$('#lang').selectedIndex]
document.documentElement.lang=$('#lang').value.toLowerCase()
document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i))
$('#lang').onchange=()=>{localStorage.lang=$('#lang').value;location.reload()}
document.body.classList.toggle('dark',localStorage.theme!=='light')
$('#theme').onclick=()=>localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'
let current,pending,digest,locked=false
const message=(s,error=false)=>{
 $('#message').textContent=s
 $('#message').classList.toggle('error',error)
}
const url=(op,q={})=>'/api/'+op+'?'+new URLSearchParams({owner:$('#owner').value,site:$('#site').value,...q})
async function api(op,q={},body,headers={}){
 const r=await fetch(url(op,q),body===undefined?{}:{method:'POST',headers:{'X-CleverDrop':'1',...headers},body})
 if(!r.ok)throw Error(String(r.status))
 return op==='export'?r.blob():r.json()
}
async function run(fn){
 if(locked)return
 locked=true;$('#selectors').inert=$('#project').inert=true;message(t('wait'))
 try{
   await fn()
   if($('#message').textContent===t('wait'))message('')
 }catch(e){
   $('#publish').disabled=true
   if(e.message==='401'){
     document.body.classList.add('signed-out');$('#welcome').hidden=false
     $('#dashboard').hidden=$('#project').hidden=$('#logout').hidden=true
     message('')
   }else message(t(e.message),true)
 }finally{locked=false;$('#selectors').inert=$('#project').inert=false}
}
function reset(){
 $('#review').hidden=true;$('#sql').checked=false;pending=null;digest=null
}
function fill(selector,list){
 $(selector).replaceChildren(...list.map(n=>new Option(n,n)))
}
async function sites(){
 reset();current=null;$('#project').hidden=true
 $('#siteBox').hidden=$('#dbBox').hidden=true
 const c=await api('sites')
 document.body.classList.remove('signed-out');$('#welcome').hidden=true;$('#dashboard').hidden=false
 $('#logout').hidden=c.Demo
 $('#user').textContent=c.Demo?t('demo'):c.User
 $('#account').hidden=!c.Users?.length
 fill('#owner',c.Users||[])
 $('#owner').value=c.User
 fill('#site',c.Sites)
 fill('#db',c.Databases)
 $('#db').add(new Option(t('none'),''),0)
 if(!c.Sites.length){message(t(c.Users?.length>1?'pick':'noSites'));return}
 $('#siteBox').hidden=$('#dbBox').hidden=$('#project').hidden=false
 await load()
}
async function load(){
 reset();current=null
 $('#changes').open=false
 $('#changes').hidden=true
 $('#versions').replaceChildren()
 $('#info').textContent=t('files')
 $('#choose').disabled=true
 $('#db').value=''
 const meta=await api('metadata')
 $('#db').value=meta.db
 $('#info').textContent=t('files')+(meta.db?' + '+meta.db:'')
 current=await api('state')
 $('#choose').disabled=false
 if(current.bytes)$('#info').textContent+=' · '+(current.bytes/1048576).toFixed(1)+' MiB'
 $('#changes').hidden=!current.history.length
 for(const v of current.history){
   const b=document.createElement('button'),row=document.createElement('div')
   row.className='row'
   row.textContent=new Date(v.Date).toLocaleString(document.documentElement.lang)+' · '+(v.DB||t('none'))
   b.textContent=t('restore')
   b.onclick=()=>run(()=>check({id:v.ID,name:row.firstChild.textContent}))
   row.append(b);$('#versions').append(row)
 }
}
function params(){return {rev:current.rev,version:pending.id||'',sql:$('#sql').checked?'yes':'no',digest:digest||''}}
async function check(data){
 if(!current)throw Error('409')
 if(data){reset();pending=data}
 $('#publish').disabled=true
 const r=await api('check',params(),pending.file||'')
 digest=r.digest
 const lines=Object.entries(r.diff).flatMap(([s,a])=>a.map(n=>s+' '+n))
 $('#filename').textContent=pending.name+' → '+$('#site').value
 $('pre').textContent=lines.join('\n')||t('same')
 $('#sqlLabel').hidden=!r.sql||!current.db
 $('#changes').open=false
 $('#review').hidden=false;$('#publish').disabled=!lines.length
 $('#review').scrollIntoView({block:'nearest'})
}
$('#owner').onchange=()=>run(sites)
$('#site').onchange=()=>run(load)
$('#db').onchange=()=>run(async()=>{
 reset();current=null
 await api('bind',{db:$('#db').value},'');await load()
})
$('#export').onclick=()=>run(async()=>{
 const blob=await api('export')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=$('#site').value+'.zip'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
})
$('#cancel').onclick=reset
$('#sql').onchange=()=>run(()=>check())
$('#publish').onclick=()=>run(async()=>{
 if(!confirm(t('confirm')+' '+$('#site').value+'?'+($('#sql').checked?'\n'+t('confirmDB')+' '+current.db:'')))return
 await api('publish',params(),pending.file||'');await load();message(t('done'))
})
$('#choose').onclick=()=>$('#file').click()
function selectFile(files){
 run(async()=>{
   reset()
   if(files.length!==1||!files[0].name.toLowerCase().endsWith('.zip'))throw Error('400')
   if(files[0].size>530*1048576)throw Error('413')
   await check({file:files[0],name:files[0].name})
 })
}
$('#file').onchange=e=>{selectFile([...e.target.files]);e.target.value=''}
const drop=$('#drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.ondragleave();selectFile([...e.dataTransfer.files])}
async function authenticate(user,signature){
 await api('auth',{},'',{'X-CD-User':user,'X-CD-Signature':signature})
 sessionStorage.removeItem('signedOut')
}
async function silentLogin(){
 const {url}=await api('probe',{},'')
 const response=await fetch(url,{credentials:'include',redirect:'error',signal:AbortSignal.timeout(6500)})
 if(!response.ok)throw Error('401')
 const {user,signature}=await response.json()
 await authenticate(user,signature)
}
let panelWindow
$('#login').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 panelWindow=window.open('/api/login','cleverdropLogin','popup,width=720,height=700')
 if(panelWindow){e.preventDefault();panelWindow.focus()}
}
window.addEventListener('message',e=>{
 if(!panelWindow||e.origin!==location.origin||e.source!==panelWindow||e.data!=='cleverdrop-login')return
 sessionStorage.removeItem('signedOut')
 location.reload()
})
$('#logout').onclick=()=>run(async()=>{
 await api('logout',{},'')
 sessionStorage.signedOut='yes'
 location.reload()
})
run(async()=>{
 const hash=location.hash.slice(1);history.replaceState(null,'','/')
 if(hash){
   const [user,signature]=hash.split('.')
   await authenticate(user,signature)
   if(window.opener&&!window.opener.closed){
     window.opener.postMessage('cleverdrop-login',location.origin)
     window.close()
   }
 }
 try{await sites()}catch(err){
   if(err.message!=='401'||sessionStorage.signedOut||hash)throw err
   try{await silentLogin()}catch{throw Error('401')}
   await sites()
 }
})
