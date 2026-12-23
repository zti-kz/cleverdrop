const $=s=>document.querySelector(s)
const strings={
title:['Создавай с ИИ. Публикуй в один клик.','ЖИ көмегімен жаса. Бір шерту арқылы жарияла.','Create with AI. Publish in one click.'],
login:['Войти через HestiaCP','HestiaCP арқылы кіру','Sign in with HestiaCP'],
hint:['Если открылась панель, войдите и повторно нажмите кнопку здесь.','Панельге кірген соң осы батырманы қайта басыңыз.','If the panel opens, sign in and click here again.'],
logout:['Выйти','Шығу','Sign out'],site:['Сайт','Сайт','Site'],db:['База данных','Дерекқор','Database'],
none:['Без базы','Дерекқорсыз','No database'],demo:['Демо · данные до перезапуска','Демо · қайта іске қосқанға дейін','Demo · resets on restart'],
export:['Скачать проект ↓','Жобаны жүктеп алу ↓','Download project ↓'],
warn:['ZIP включает все файлы и выбранную базу. Проверьте пароли и личные данные перед отправкой ИИ.','ZIP ішінде барлық файлдар мен таңдалған дерекқор бар. ЖИ-ге жібермес бұрын құпиясөздер мен жеке деректерді тексеріңіз.','ZIP contains all files and the selected database. Check credentials and personal data before sharing with AI.'],
drop:['Перетащите ZIP сюда','ZIP файлын осында сүйреңіз','Drop a ZIP here'],zip:['Выбрать ZIP','ZIP таңдау','Choose ZIP'],folder:['Выбрать папку','Қалтаны таңдау','Choose folder'],
review:['+ Добавить · ~ Изменить · − Удалить','+ Қосу · ~ Өзгерту · − Жою','+ Add · ~ Change · − Delete'],
sql:['Выполнить SQL с заменой данных','Деректерді SQL арқылы ауыстыру','Run SQL and replace data'],
publish:['Опубликовать','Жариялау','Publish'],history:['Предыдущие версии','Алдыңғы нұсқалар','Previous versions'],
empty:['Пока нет версий','Нұсқалар жоқ','No versions yet'],restore:['Восстановить','Қалпына келтіру','Restore'],
confirm:['Заменить файлы сайта','Сайт файлдарын ауыстыру','Replace site files'],
confirmDB:['Данные выбранной базы будут перезаписаны!','Таңдалған дерекқор қайта жазылады!','Selected database will be overwritten!'],
wait:['Обработка…','Өңделуде…','Working…'],done:['Опубликовано','Жарияланды','Published'],
same:['Нет изменений','Өзгерістер жоқ','No changes'],noSites:['Нет доступных сайтов','Қолжетімді сайттар жоқ','No eligible sites'],
400:['Проверьте ZIP и наличие index.html или index.php','ZIP және index.html немесе index.php файлын тексеріңіз','Check ZIP and index.html or index.php'],
409:['Проект изменился. Обновите страницу.','Жоба өзгерді. Бетті жаңартыңыз.','Project changed. Reload.'],
412:['Проверьте выбор базы и database.sql','Дерекқор мен database.sql файлын тексеріңіз','Check database selection and database.sql'],
413:['Превышен размер проекта','Жоба тым үлкен','Project too large'],
error:['Ошибка. Проверьте сайт и журнал службы.','Қате. Сайт пен қызмет журналын тексеріңіз.','Error. Check the site and service log.']
}
$('#lang').value=localStorage.lang||'RU'
const t=k=>(strings[k]||strings.error)[$('#lang').selectedIndex]
document.documentElement.lang=$('#lang').value.toLowerCase()
document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i))
$('#lang').onchange=()=>{localStorage.lang=$('#lang').value;location.reload()}
document.body.classList.toggle('dark',localStorage.theme==='dark')
$('#theme').onclick=()=>localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'
let current,pending,digest,locked=false
const message=s=>$('#message').textContent=s
const url=(op,q={})=>'/api/'+op+'?'+new URLSearchParams({site:$('#site').value,...q})
async function api(op,q={},body,headers={}){
 const res=await fetch(url(op,q),body===undefined?{}:{method:'POST',headers:{'X-CleverDrop':'1',...headers},body})
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
async function run(fn){
 if(locked)return
 locked=true;$('#project').inert=true;message(t('wait'))
 try{await fn();if($('#message').textContent===t('wait'))message('')}
 catch(e){
   $('#publish').disabled=true
   if(e.message==='401'){ $('#login').hidden=$('#hint').hidden=false;$('#project').hidden=true;message('') }
   else message(t(e.message))
 }finally{locked=false;$('#project').inert=false}
}
function reset(){
 $('#review').hidden=true;$('#sql').checked=false;pending=null;digest=null
}
async function load(){
 reset();current=null;$('#versions').replaceChildren();$('#export').removeAttribute('href')
 current=await api('state')
 $('#db').value=current.db
 $('#export').href=url('export',{rev:current.rev})
 $('#info').textContent=current.files+' · '+current.rev.slice(0,8)
 if(!current.history.length)$('#versions').textContent=t('empty')
 for(const v of current.history){
   const b=document.createElement('button')
   b.textContent=t('restore')+' · '+new Date(v.Date).toLocaleString()+' '+v.DB
   b.onclick=()=>run(()=>check({id:v.ID}))
   $('#versions').append(b)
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
 $('pre').textContent=lines.join('\n')||t('same')
 $('#sqlLabel').hidden=!r.sql||!current.db
 $('#review').hidden=false;$('#publish').disabled=!lines.length
 $('#review').scrollIntoView({block:'nearest'})
}
$('#site').onchange=()=>run(load)
$('#db').onchange=()=>run(async()=>{reset();current=null;await api('bind',{db:$('#db').value},'');await load()})
$('#sql').onchange=()=>run(()=>check())
$('#publish').onclick=()=>run(async()=>{
 if(!confirm(t('confirm')+' '+$('#site').value+'?'+($('#sql').checked?'\n'+t('confirmDB')+' '+current.db:'')))return
 await api('publish',params(),pending.file||'');await load();message(t('done'))
})
$('#choose').onclick=()=>$('#file').click()
$('#folder').onclick=()=>$('#dir').click()
$('#file').onchange=e=>run(async()=>{const file=e.target.files[0];e.target.value='';await check({file})})
$('#dir').onchange=e=>run(async()=>{reset();const files=Array.from(e.target.files);e.target.value='';await check({file:await pack(files)})})
const drop=$('#drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.ondragleave();const file=e.dataTransfer.files[0];if(file)run(()=>check({file}))}
$('#logout').onclick=()=>run(async()=>{await api('logout',{},'');location.reload()})
run(async()=>{
 const hash=location.hash.slice(1);history.replaceState(null,'','/')
 if(hash){const [u,s]=hash.split('.');await api('auth',{},'',{'X-CD-User':u,'X-CD-Signature':s})}
 const c=await api('sites')
 $('#user').textContent=c.Demo?t('demo'):c.User
 $('#logout').hidden=c.Demo
 if(!c.Sites.length){message(t('noSites'));return}
 for(const n of c.Sites)$('#site').add(new Option(n,n))
 $('#db').add(new Option(t('none'),''))
 for(const n of c.Databases)$('#db').add(new Option(n,n))
 $('#project').hidden=false;await load()
})
