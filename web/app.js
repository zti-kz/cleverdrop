const $=s=>document.querySelector(s)
const strings={
releaseEight:['Ссылка разработчика ведёт на страницу CleverDrop.','Әзірлеуші сілтемесі CleverDrop бетіне апарады.','The developer link opens the CleverDrop page.'],
releaseSix:['Исправлена проверка HTTPS при обновлении приложения и команд управления.','Қолданба мен басқару командаларын жаңартудағы HTTPS тексерісі түзетілді.','Fixed HTTPS verification when updating the app and CLI.'],
releaseFive:['Проверка ZIP и PHP, предупреждения об удалении файлов и диагностика после публикации.','ZIP және PHP тексеру, жойылатын файлдар мен жариялау нәтижесі туралы ақпарат.','ZIP and PHP checks, deletion warnings and post-publish diagnostics.'],
added:['Добавлено','Қосылады','Added'],modified:['Изменено','Өзгертіледі','Changed'],removed:['Будет удалено','Жойылады','Will delete'],
unpacked:['После распаковки','Архивтен кейін','Uncompressed'],
nested:['Убрана внешняя папка','Сыртқы қалта алынды','Outer folder removed'],
important:['Будут удалены важные файлы','Маңызды файлдар жойылады','Important files will be deleted'],
many:['Будет удалено больше половины файлов сайта. Проверьте, что ZIP содержит весь проект.','Сайт файлдарының жартысынан көбі жойылады. ZIP толық екенін тексеріңіз.','More than half the site files will be removed. Check that the ZIP is complete.'],
checkedPHP:['Проверено изменённых PHP-файлов','Тексерілген PHP файлдары','Changed PHP files checked'],
noLint:['Часть файлов не проверена. Проверьте PHP вручную.','Кейбір файлдар тексерілмеді. PHP кодын тексеріңіз.','Not all files were checked. Review PHP manually.'],
badPHP:['PHP не прошёл проверку. Исправьте файлы и загрузите ZIP заново.','PHP тексеруден өтпеді. Файлдарды түзетіп, ZIP қайта жүктеңіз.','PHP check failed. Fix the files and upload again.'],
copyError:['Скопировать сводку для ИИ','ЖИ үшін қорытындыны көшіру','Copy summary for AI'],
errorCopied:['Сводка скопирована без содержимого журнала.','Журнал мәтінінсіз қорытынды көшірілді.','Summary copied without raw logs.'],
healthy:['Опубликовано. Главная страница отвечает.','Жарияланды. Басты бет жауап берді.','Published. Home page responded.'],
attention:['Опубликовано. Проверьте сайт.','Жарияланды. Сайтты тексеріңіз.','Published. Check the site.'],
unknown:['Не удалось проверить','Тексеру мүмкін болмады','Could not verify'],
redirect:['Перенаправление не проверялось дальше','Қайта бағыттау әрі қарай тексерілмеді','Redirect not followed'],
noErrors:['Новых типовых ошибок в журнале не обнаружено','Жаңа типтік қателер анықталмады','No new recognized errors in the log'],
noLog:['Журнал недоступен','Журнал қолжетімсіз','Log unavailable'],
fixPrompt:['Помоги разобраться с результатом проверки сайта после публикации. Дай пошаговый план диагностики.','Сайт жарияланғаннан кейінгі тексеруді түсіндіріп, қадамдар ұсын.','Explain these post-deployment checks and suggest diagnostic steps.'],
publishing:['Публикуем и проверяем сайт…','Сайтты жариялап, тексеріп жатырмыз…','Publishing and checking the site…'],
refreshFailed:['Публикация завершена. Обновите страницу для получения актуальных данных.','Жарияланды. Бетті жаңартыңыз.','Published. Reload the page to refresh the project.'],
releaseFour:['Сведения о сайте, быстрые действия и диагностика установки.','Сайт туралы ақпарат, жылдам әрекеттер және орнатуды тексеру.','Site details, shortcuts and installation checks.'],
visit:['Открыть сайт ↗','Сайтты ашу ↗','Open site ↗'],
releaseSeven:['Открытие выбранной базы в phpMyAdmin и поддержка Nginx HestiaCP 1.10.11.','Таңдалған дерекқорды phpMyAdmin жүйесінде ашу және HestiaCP 1.10.11 Nginx қолдауы.','Open the selected database in phpMyAdmin with HestiaCP 1.10.11 Nginx support.'],
errors:['Журнал ошибок','Қате журналы','Error log'],
emptyLog:['Нет записей','Жазба жоқ','No entries'],
fileCount:['Файлов','Файлдар','Files'],
logNote:['Последние 40 строк. Не передавайте журнал целиком сторонним сервисам.','Соңғы 40 жол. Журналды толықтай бөгде қызметтерге жібермеңіз.','Last 40 lines. Do not share the raw log with third parties.'],
503:['Данные HestiaCP недоступны. Проверьте настройки панели.','HestiaCP деректері қолжетімсіз. Панель баптауларын тексеріңіз.','HestiaCP data unavailable. Check panel settings.'],
guideRelease:['Три шага публикации, переход в public_html и короткие команды обновления.','Жариялаудың үш қадамы, public_html және қысқа жаңарту командалары.','Three publishing steps, direct access to public_html and shorter update commands.'],
ai:['Обработайте с ИИ','ЖИ көмегімен өңдеңіз','Edit with AI'],
instructions:['Прикрепите ZIP к чату с ИИ, опишите изменения и скачайте готовый ZIP.','ZIP файлын ЖИ чатына тіркеңіз, өзгерістерді сипаттап, дайын ZIP файлын жүктеп алыңыз.','Attach the ZIP to your AI chat, describe your changes and download the updated ZIP.'],
copyPrompt:['Скопировать запрос для ИИ','ЖИ сұрауын көшіру','Copy AI prompt'],
copied:['Запрос скопирован. Вставьте его в чат и добавьте описание изменений.','Сұрау көшірілді. Чатқа қойып, өзгерістерді сипаттаңыз.','Prompt copied. Paste it into the chat and describe your changes.'],
prompt:["Изучи PROJECT.md и структуру проекта. Внеси необходимые изменения в сайт согласно моей задаче. Разрешается изменять файлы сайта (public_html/) и базу данных (database.sql). Самостоятельно определи, какие изменения необходимы для выполнения задачи.\n\nСохрани работоспособность сайта, настройки подключения, кодировку, корректную сериализацию и данные, не относящиеся к задаче.\n\nВерни полный ZIP-архив с исходной структурой, готовый для загрузки через CleverDrop. Кратко перечисли выполненные изменения.\n\nМоя задача: ", "PROJECT.md файлын және жобаның құрылымын зертте. Менің тапсырмама сай сайтқа қажетті өзгерістер енгіз. Сайт файлдарын (public_html/) және дерекқорды (database.sql) өзгертуге болады. Қандай өзгерістер қажет екенін өзің анықта.\n\nСайттың жұмысын, қосылым параметрлерін, кодтауды, дұрыс сериализацияны және тапсырмаға қатысы жоқ деректерді сақта.\n\nБастапқы құрылымы сақталған, CleverDrop арқылы жүктеуге дайын толық ZIP архивін қайтар. Енгізілген өзгерістерді қысқаша тізіп шық.\n\nМенің тапсырмам: ", "Read PROJECT.md and review the project structure. Update the website to accomplish my task. You may edit the website files (public_html/) and the database (database.sql). Decide which changes are necessary.\n\nKeep the site working and preserve connection settings, encoding, valid serialization and unrelated data.\n\nReturn the complete ZIP with its original structure, ready to upload through CleverDrop. Briefly list the changes.\n\nMy task: "],
releaseEleven:['ИИ сам определяет, какие файлы и данные нужно изменить для вашей задачи.','ЖИ тапсырмаға сай қандай файлдар мен деректерді өзгерту керегін өзі анықтайды.','The AI decides which files and data need changes for your task.'],
releaseNine:['Отдельный просмотр изменений базы и правки SQL с ИИ.','Дерекқор өзгерістерін бөлек көру және ЖИ арқылы SQL өңдеу.','Separate database preview and AI-assisted SQL edits.'],
siteFilesLabel:['Файлы сайта','Сайт файлдары','Website files'],
dumpDiff:['Дамп отличается от текущей базы','Дамп ағымдағы дерекқордан өзгеше','Dump differs from the current database'],
dumpSame:['Дамп совпадает с текущей базой','Дамп ағымдағы дерекқормен сәйкес','Dump matches the current database'],
insertDiff:['Различия в INSERT (до 12 таблиц)','INSERT айырмашылықтары (12 кестеге дейін)','INSERT differences (up to 12 tables)'],
releaseTen:['Файлы и базу можно загрузить отдельно или вместе.','Файлдар мен дерекқорды бөлек немесе бірге жүктеуге болады.','Publish files and database separately or together.'],
filesOnly:['Загрузить файлы','Файлдарды жүктеу','Upload files'],
databaseOnly:['Загрузить базу данных','Дерекқорды жүктеу','Upload database'],
both:['Загрузить всё','Барлығын жүктеу','Upload both'],
keepFiles:['Файлы сайта не изменятся.','Сайт файлдары өзгермейді.','Site files will stay unchanged.'],
keepDB:['База данных не изменится.','Дерекқор өзгермейді.','The database will stay unchanged.'],
dbSkip:['Выберите соответствующую базу для импорта SQL.','SQL импорттау үшін тиісті дерекқорды таңдаңыз.','Select the matching database to import SQL.'],
dbReplace:['При загрузке базы все её данные будут заменены.','Дерекқорды жүктегенде барлық деректер ауыстырылады.','Uploading the database replaces all its data.'],
videoRemoved:['Удалён виджет','Виджет жойылды','Widget removed'],
updates:['Релизы CleverDrop','CleverDrop шығарылымдары','CleverDrop releases'],
installed:['Установленная версия','Орнатылған нұсқа','Installed version'],
latest:['Добавили FileGator и индикатор подготовки ZIP. Уведомления больше не сдвигают карточки.','FileGator және ZIP дайындау индикаторы қосылды. Хабарландырулар енді карталарды жылжытпайды.','Added FileGator access and ZIP progress. Notifications no longer move the cards.'],
milestones:['История развития','Даму тарихы','Project history'],
design:['Тёмная тема, новый логотип и единое оформление входа с HestiaCP.','Қараңғы тақырып, жаңа логотип және HestiaCP стиліндегі кіру беті.','Dark theme, new logo and login layout aligned with HestiaCP.'],
integration:['Вход через HestiaCP, переключение пользователей и экспорт сайта с базой данных.','HestiaCP арқылы кіру, пайдаланушыны ауыстыру және сайтты дерекқормен экспорттау.','HestiaCP sign-in, account switching and site exports with a database.'],
start:['Первый прототип. Проверка ZIP, резервные копии и восстановление сайта.','Алғашқы үлгі. ZIP тексеру, сақтық көшірме және сайтты қалпына келтіру.','First prototype with ZIP review, backups and site recovery.'],
installGuide:['Установка и обновление ↗','Орнату және жаңарту ↗','Installation and updates ↗'],
allReleases:['Все релизы на GitHub ↗','GitHub-тағы барлық шығарылымдар ↗','All releases on GitHub ↗'],
closeDialog:['Закрыть','Жабу','Close'],
manager:['Файлы','Файлдар','Files'],
switchRelease:['Администратор может открыть файлы выбранного пользователя одним нажатием. Во время операции кнопки блокируются, а уведомления появляются по центру экрана.','Әкімші таңдалған пайдаланушының файлдарын бір рет басып аша алады. Операция кезінде батырмалар бұғатталып, хабарлама экран ортасында көрсетіледі.','Administrators can open the selected user’s files in one click. Controls lock during operations and notifications appear in the center.'],
switchPanel:['HestiaCP переключится на этого пользователя во всех вкладках','HestiaCP барлық қойындыда осы пайдаланушыға ауысады','HestiaCP will switch to this user in all tabs'],
popup:['Разрешите открытие новой вкладки для FileGator.','FileGator үшін жаңа қойынды ашуға рұқсат беріңіз.','Allow a new tab for FileGator.'],
title:['Создавай с ИИ. Публикуй в один клик.','ЖИ көмегімен жаса. Бір шерту арқылы жарияла.','Create with AI. Publish in one click. Controls lock during operations and notifications appear in the center.'],
login:['Войти через HestiaCP','HestiaCP арқылы кіру','Sign in with HestiaCP'],
hint:['Войдите с учётной записью панели управления.','Басқару тақтасындағы тіркелгіңізбен кіріңіз.','Sign in with your control panel account.'],
pick:['Выберите пользователя, чтобы открыть его сайты.','Сайттарды көру үшін пайдаланушыны таңдаңыз.','Choose an account to view its sites.'],
projects:['Мои сайты','Менің сайттарым','My sites'],
account:['Пользователь','Пайдаланушы','Account'],
download:['Скачайте архив','Жобаны жүктеп алу','Download the ZIP'],
upload:['Загрузите на сервер','Сайтты жаңарту','Upload to server'],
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
preparing:['Готовим ZIP…','ZIP дайындап жатырмыз…','Preparing ZIP…'],
dumping:['Копируем базу данных…','Дерекқорды көшіріп жатырмыз…','Backing up the database…'],
packing:['Упаковываем файлы сайта…','Сайт файлдарын мұрағаттап жатырмыз…','Compressing site files…'],
verifying:['Проверяем архив…','Мұрағатты тексеріп жатырмыз…','Verifying the archive…'],
receiving:['Получаем ZIP','ZIP жүктелуде','Receiving ZIP'],
ready:['Архив готов. Скачивание началось.','Мұрағат дайын. Жүктеу басталды.','Archive ready. Download started.'],
please:['Пожалуйста, подождите','Күте тұрыңыз','Please wait'],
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
$('#updates').title=$('#updates').ariaLabel=t('updates')
$('#dismiss').ariaLabel=t('closeDialog')
$('#updates').onclick=()=>$('#releases').showModal()
$('#lang').onchange=()=>{localStorage.lang=$('#lang').value;location.reload()}
let current,pending,digest,locked=false
let hideTimer,waitTimer,working=false
$('#hideNotice').ariaLabel=t('closeDialog')
$('#hideNotice').onclick=()=>{if(!locked)message('')}
function setBusy(value){
 locked=value
 document.body.classList.toggle('busy',value)
 for(const node of document.querySelectorAll('header,main,footer')){
   node.inert=value
   node.setAttribute('aria-busy',String(value))
 }
 $('#hideNotice').hidden=value||$('#notice').hidden
}
for(const type of ['dragover','drop']){
 document.addEventListener(type,event=>{
   if(locked){event.preventDefault();event.stopImmediatePropagation()}
 },true)
}
function message(s,error=false,busy=false){
 clearTimeout(hideTimer)
 clearTimeout(waitTimer)
 working=busy
 $('#notice').hidden=!s
 $('#hideNotice').hidden=locked||!s
 $('#notice').classList.toggle('error',error)
 $('#message').textContent=s
 $('#meter').hidden=!busy
 $('#meter').removeAttribute('value')
 if(s&&!busy)hideTimer=setTimeout(()=>message(''),5000)
}
function progress(stage,percent){
 message(t('please')+'\n'+t(stage)+(percent==null?'':' · '+percent+'%'),false,true)
 if(percent!=null)$('#meter').value=percent
}
async function archive(){
 const headers={'X-CD-Job':crypto.randomUUID()}
 let polling=true,timer
 progress('preparing')
 async function poll(){
   try{
     const r=await fetch(url('progress'),{headers})
     const stage=r.ok?await r.json():null
     if(polling&&stage)progress(stage)
   }catch{} // A failed status request must not interrupt the ZIP.
   if(polling)timer=setTimeout(poll,650)
 }
 timer=setTimeout(poll,350)
 let response
 try{response=await fetch(url('export'),{headers})}
 finally{polling=false;clearTimeout(timer)}
 if(!response.ok)throw Error(String(response.status))
 const total=Number(response.headers.get('Content-Length'))
 progress('receiving',total?0:null)
 if(!total||!response.body||!window.TransformStream)return response.blob()
 let received=0,last=0
 const stream=response.body.pipeThrough(new TransformStream({
   transform(chunk,controller){
     received+=chunk.length
     const percent=Math.min(100,Math.floor(received*100/total))
     if(percent!==last){last=percent;progress('receiving',percent)}
     controller.enqueue(chunk)
   }
 }))
 return new Response(stream,{headers:{'Content-Type':'application/zip'}}).blob()
}
const url=(op,q={})=>'/api/'+op+'?'+new URLSearchParams({owner:$('#owner').value,site:$('#site').value,...q})
async function api(op,q={},body,headers={}){
 const r=await fetch(url(op,q),body===undefined?{}:{method:'POST',headers:{'X-CleverDrop':'1',...headers},body})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
async function run(fn){
 if(locked)return
 setBusy(true);message('')
 waitTimer=setTimeout(()=>message(t('wait'),false,true),300)
 try{
   await fn()
   clearTimeout(waitTimer)
   if(working)message('')
 }catch(e){
   $('#publish').disabled=$('#publishDB').disabled=$('#publishBoth').disabled=true
   if(e.message==='401'){
     document.body.classList.add('signed-out');$('#welcome').hidden=false
     $('#dashboard').hidden=$('#project').hidden=$('#logout').hidden=true
     message('')
   }else message(t(e.message),true)
 }finally{setBusy(false)}
}
function reset(){
 $('#review').hidden=true;pending=null;digest=null
}
function fill(selector,list){
 $(selector).replaceChildren(...list.map(n=>new Option(n,n)))
}
async function sites(){
 $('#health').hidden=true
 reset();current=null;$('#project').hidden=true
 $('#siteBox').hidden=$('#dbBox').hidden=true
 const c=await api('sites')
 document.body.classList.remove('signed-out');$('#welcome').hidden=true;$('#dashboard').hidden=false
 $('#logout').hidden=c.Demo
 const files=$('#files')
 files.hidden=c.Demo||!c.Sites.length
 files.title=(c.SwitchFiles?t('switchPanel'):t('manager'))+' · '+c.User
 files.onclick=()=>openTool('files')
 $('#panelDB').onclick=()=>openTool('database')
 function openTool(tool){return run(async()=>{
   const tab=window.open('about:blank','_blank')
   if(!tab)throw Error('popup')
   tab.opener=null
   try{
     const link=await api(tool,{owner:c.User,db:tool==='database'?$('#db').value:''},'')
     tab.location.replace(link)
     if(c.SwitchFiles&&link.startsWith('https://'))message(t('switchPanel')+' · '+c.User)
   }catch(e){tab.close();throw e}
 })}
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
$('#closeLogs').ariaLabel=t('closeDialog')
$('#logs').onclose=()=>$('#logText').textContent=''
$('#errors').onclick=()=>run(async()=>{
 const result=await api('logs')
 $('#logDomain').textContent=$('#site').value+' · '+t('logNote')
 $('#logText').textContent=result.lines||t('emptyLog')
 $('#logs').showModal()
})
$('#rollback').onclick=()=>{
 $('#changes').open=true
 $('#changes').scrollIntoView({block:'nearest'})
}
let metadata={}
async function load(){
 $('#health').hidden=true
 metadata={}
 $('#facts').textContent=''
 for(const id of ['visit','panelDB','errors','rollback'])$('#'+id).hidden=true
 reset();current=null
 $('#changes').open=false
 $('#changes').hidden=true
 $('#versions').replaceChildren()
 $('#info').textContent=t('files')
 $('#choose').disabled=true
 $('#db').value=''
 const meta=metadata=await api('metadata')
 if(!$('#files').hidden){
  $('#visit').href=(meta.ssl==='no'?'http://':'https://')+$('#site').value+'/'
  $('#visit').hidden=$('#errors').hidden=false
  if(meta.db){
    $('#panelDB').textContent=meta.db+' ↗'
    $('#panelDB').title='phpMyAdmin · '+meta.db
    $('#panelDB').hidden=false
  }
 }
 $('#db').value=meta.db
 $('#info').textContent=t('files')+(meta.db?' + '+meta.db:'')
 current=await api('state')
 $('#choose').disabled=false
 if(current.bytes)$('#info').textContent+=' · '+(current.bytes/1048576).toFixed(1)+' MiB'
 const details=current.overview
 $('#facts').textContent=[details.stack,meta.backend,meta.ssl==='yes'?'SSL ✓':meta.ssl==='no'?'HTTP':'',current.db?'MariaDB':'',t('fileCount')+' '+details.files].filter(Boolean).join('  ·  ')
 $('#rollback').hidden=$('#changes').hidden=!current.history.length
 for(const v of current.history){
   const b=document.createElement('button'),row=document.createElement('div')
   row.className='row'
   row.textContent=new Date(v.Date).toLocaleString(document.documentElement.lang)+' · '+(v.DB||t('none'))
   b.textContent=t('restore')
   b.onclick=()=>run(()=>check({id:v.ID,name:row.firstChild.textContent}))
   row.append(b);$('#versions').append(row)
 }
}
function params(){return {rev:current.rev,version:pending.id||'',sql:'no'}}
function checklist(r){
 const box=$('#checklist')
 box.replaceChildren()
 const add=(text,kind='')=>{
   const el=document.createElement('p')
   el.textContent=text;el.className=kind;box.append(el)
 }
 const deleted=r.diff['−']||[]
 const count=k=>(r.diff[k]||[]).filter(n=>n!=='database.sql').length
 add([t('siteFilesLabel'),t('added')+' '+count('+'),t('modified')+' '+count('~'),t('removed')+' '+count('−')].join('  ·  '),'counts')
 const info=r.review||{}
 add([info.entry,r.sql&&!r.database?'database.sql':'',info.size?t('unpacked')+' '+(info.size/1048576).toFixed(2)+' MiB':''].filter(Boolean).join('  ·  '))
 const db=r.database
 if(db){
   add(current.db+' · database.sql — '+t(db.Changed?'dumpDiff':'dumpSame'),'dbStatus')
   if(db.Tables?.length)add(t('insertDiff')+' — '+db.Tables.join(', '))
   for(const v of db.Videos||[])add(v.Table+' · widget_media_video · ID '+v.ID+' — '+(v.Removed?t('videoRemoved')+' '+v.Removed:t('modified')))
   if(db.Changed)add(t(db.Only?'dbReplace':'dbSkip'),'warning')
 }
 if(info.prefix)add(t('nested')+' — '+info.prefix)
 const critical=deleted.filter(n=>/\/(\.env|\.htaccess|wp-config\.php|config\.php|composer\.json|index\.(php|html?))$/i.test(n))
 if(critical.length)add(t('important')+' — '+critical.slice(0,6).join(', '),'warning')
 if(count('−')>current.overview.files/2)add(t('many'),'warning')
 const lint=r.lint
 if(lint?.Total){
   add(t('checkedPHP')+' '+lint.Checked+'/'+lint.Total+(lint.Version?' · PHP '+lint.Version:''))
   if(lint.Checked<lint.Total)add(t('noLint'),'warning')
   if(lint.Failed?.length)add(t('badPHP')+' '+lint.Failed.join(', '),'failure')
 }
}
let diagnostic=''
function showHealth(h){
 if(!h)return
 const ok=h.HTTP>=200&&h.HTTP<300&&h.TLS!=='unknown'&&!h.Errors.length
 const items=[h.HTTP?'HTTP '+h.HTTP:t('unknown'),h.TLS==='ok'?'TLS ✓':h.TLS==='off'?'HTTP · TLS —':'TLS · '+t('unknown')]
 if(h.HTTP>=300&&h.HTTP<400)items.push(t('redirect'))
 items.push(h.Logs?(h.Errors.join(', ')||t('noErrors')):t('noLog'))
 diagnostic=t('fixPrompt')+'\n'+items.join('\n')
 $('#healthText').textContent=items.join(' · ')
 $('#healthTitle').textContent=t(ok?'healthy':'attention')
 $('#health').classList.toggle('warning',!ok)
 $('#recover').hidden=ok||$('#changes').hidden
 $('#manualError').hidden=true
 $('#health').hidden=false
 $('#health').scrollIntoView({block:'nearest'})
}
$('#recover').onclick=()=>$('#rollback').click()
$('#hideHealth').onclick=()=>$('#health').hidden=true
$('#copyError').onclick=async()=>{
 try{await navigator.clipboard.writeText(diagnostic);message(t('errorCopied'))}
 catch{const field=$('#manualError');field.value=diagnostic;field.hidden=false;field.select()}
}
async function check(data){
 if(!current)throw Error('409')
 if(data){reset();pending=data}
 $('#publish').disabled=true
 const r=await api('check',params(),pending.file||'')
 digest={files:r.digest,database:r.database?.Only,both:r.database?.Both}
 checklist(r)
 const lines=Object.entries(r.diff).flatMap(([s,a])=>a.map(n=>s+' '+n))
 $('#filename').textContent=pending.name+' → '+$('#site').value
 const visibleLines=r.database?lines.filter(line=>line.slice(2)!=='database.sql'):lines
 $('#review pre').hidden=!!r.database&& !visibleLines.length
 $('#review pre').textContent=visibleLines.join('\n')||t('same')
 if(r.sql&&!current.db)$('#review pre').textContent+='\n'+t('dbSkip')
 $('#publishDB').hidden=!r.sql||!current.db
 $('#publishDB').disabled=!digest.database
 $('#publishBoth').hidden=!digest.both||!visibleLines.length
 $('#publishBoth').disabled=!!r.lint?.Failed?.length
 $('#changes').open=false
 $('#review').hidden=false;$('#publish').disabled=!visibleLines.length||!!r.lint?.Failed?.length
 $('#review').scrollIntoView({block:'nearest'})
}
$('#owner').onchange=()=>run(sites)
$('#site').onchange=()=>run(load)
$('#db').onchange=()=>run(async()=>{
 reset();current=null
 await api('bind',{db:$('#db').value},'');await load()
})
$('#copyPrompt').onclick=()=>run(async()=>{
 const text=t('prompt'),field=$('#manualPrompt')
 try{
   await navigator.clipboard.writeText(text)
   field.hidden=true
   message(t('copied'))
 }catch{
   field.value=text
   field.hidden=false
   setTimeout(()=>field.select(),0)
 }
})
$('#export').onclick=()=>run(async()=>{
 const blob=await archive()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=$('#site').value+'.zip'
 a.click();message(t('ready'));setTimeout(()=>URL.revokeObjectURL(a.href),60000)
})
$('#cancel').onclick=reset
function publishScope(scope){return run(async()=>{
 if(!digest?.[scope])return
 const files=scope!=='database',db=scope!=='files'
 const question=[files?t('confirm')+' '+$('#site').value+'?':t('keepFiles'),db?t('confirmDB')+' '+current.db:t('keepDB')]
 if(!confirm(question.join('\n')))return
 message(t('publishing'),false,true)
 const result=await api('publish',{...params(),scope,sql:db?'yes':'no',digest:digest[scope]},pending.file||'')
 try{await load()}catch(e){
   if(e.message==='401')throw e
   message(t('refreshFailed'),true)
 }
 if(result.health)showHealth(result.health)
 else if(working)message(t('done'))
})
}
$('#publish').onclick=()=>publishScope('files')
$('#publishDB').onclick=()=>publishScope('database')
$('#publishBoth').onclick=()=>publishScope('both')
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
 }
 try{await sites()}catch(err){
   if(err.message!=='401'||sessionStorage.signedOut||hash)throw err
   try{await silentLogin()}catch{throw Error('401')}
   await sites()
 }
})
