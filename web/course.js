(() => {
 const lang = document.querySelector('#lang').selectedIndex
 const L = (ru,kk,en) => [ru,kk,en][lang]
 const topics = courseTopics.slice(lang*10,lang*10+10)
 const title = L('Сайтостроение с ИИ','ЖИ көмегімен сайт жасау','Building websites with AI')
 const hours = L('10 академических часов по 45 минут','Әрқайсысы 45 минуттан 10 академиялық сағат','10 academic hours of 45 minutes each')
 const independent = L('Самостоятельное прохождение курса CleverDrop','CleverDrop курсын өз бетінше аяқтады','Self-paced completion of the CleverDrop course')
 const exam = L('Итоговый тест','Қорытынды тест','Final test')
 const diploma = L('Сертификат','Сертификат','Certificate')
 const score = L('Результат','Нәтиже','Score')
 const close = L('Закрыть','Жабу','Close')
 const retry = L('Повторить','Қайталау','Retry')
 const button = document.querySelector('#study')
 button.textContent = L('Курс','Курс','Course')
 button.hidden = false
 let owner
 const box = document.createElement('dialog')
 box.id='academy'
 box.setAttribute('aria-label',title)
 document.body.append(box)
 let state, content, busy=false
 function add(parent,tag,text,cls) {
   const node=document.createElement(tag)
   if(cls) node.className=cls
   if(text!=null) node.textContent=text
   parent.append(node)
   return node
 }
 function action(parent,label,fn,cls) {
   const b=add(parent,'button',label,cls)
   b.type='button'
   b.onclick=()=>{if(!busy)fn()}
   return b
 }
 async function request(data,render) {
   if(busy)return
   busy=true
   box.setAttribute("aria-busy","true")
   try {
     state=await api('course',{owner,site:''},data?JSON.stringify({...data,Attempt:state.Attempt}):undefined)
     if(box.open)render()
   }catch(e){
     box.replaceChildren()
     add(box,'p',L('Не удалось загрузить или сохранить курс. Проверьте подключение и вход в аккаунт.','Курсты жүктеу немесе сақтау мүмкін болмады. Байланыс пен тіркелгіге кіруді тексеріңіз.','Could not load or save the course. Check your connection and sign-in.'))
     action(box,retry,start)
     action(box,close,()=>box.close())
   }finally{busy=false;box.removeAttribute("aria-busy")}
 }
 function start(){
   owner=document.querySelector('#owner').value
   if(!box.open)box.showModal()
   box.replaceChildren()
   add(box,'p',L('Загрузка…','Жүктелуде…','Loading…'))
   request(null,()=>state.Passed?award():state.Completed===10?test():lesson(state.Completed))
 }
 button.onclick=start
 box.onclose=()=>{box.replaceChildren();state=null}
 function layout(active){
   box.replaceChildren()
   const top=add(box,'div',null,'ac-top')
   const head=add(top,'div')
   add(head,'small','CleverDrop   /   '+hours)
   add(head,'h2',title)
   add(top,'strong',state.Name||owner,'ac-owner')
   action(top,'×',()=>box.close()).ariaLabel=close
   const grid=add(box,'div',null,'ac-grid')
   const rail=add(grid,'div',null,'ac-rail')
   const meter=add(rail,'progress')
   meter.max=10;meter.value=state.Completed;meter.ariaLabel=title
   add(rail,'div',L('Пройдено','Аяқталды','Completed')+'  '+state.Completed+' / 10')
   topics.forEach(([name],i)=>{
     const b=action(rail,(i<state.Completed?'✓ ':i+1+'. ')+name,()=>lesson(i),i===active?'ac-current':'')
     b.disabled=i>state.Completed
   })
   action(rail,state.Passed?diploma:exam,()=>state.Passed?award():test(),active===10?'ac-current':'').disabled=state.Completed!==10
   const current=rail.querySelector('.ac-current')
   content=add(grid,'div',null,'ac-content')
   if(state.BestDate && !state.Passed) certificate(rail)
   if(current)current.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 const back=L('Назад','Артқа','Back')
 const next=L('Далее','Келесі','Next')
 const example=L('Пример','Мысал','Example')
 const work=L('Ваша практика','Өзіндік жұмыс','Your practice')
 const result=L('Что должно получиться','Күтілетін нәтиже','What to check')
 const restart=L('Пройти курс заново','Курсты қайта өту','Restart course')
 const portfolio=L('Первый рисунок','Алғашқы сурет','First drawing')
 const contact=L('Написать мне','Маған жазыңыз','Contact me')
 const code=['<!doctype html>','<meta charset="utf-8">','<style>a { color: teal }</style>','<h1>Aliya</h1>','<a href="mailto:hello@example.com">'+contact+'</a>'].join('\n')
 const samples=[
  '',
  'https://art.example.com/\n         ↓\nUbuntu Server   →   Nginx\n         ↓\npublic_html/index.html   →   200 OK',
  'Aliya   ·   CleverDrop\n\n✓  art.example.com   /   public_html\n    shop.example.com',
  code,'',
  'example.com\n\nart     A     192.0.2.24\n\nart.example.com → 192.0.2.24',
  'http://art.example.com\n  ↓  301\nhttps://art.example.com\n  ✓  200 OK',
  'portfolio.zip\n└─ public_html/\n   ├─ index.html\n   └─ style.css\n\n~  index.html\n−  images/portrait.jpg',
  'a {\n  color: #153461;\n  background: #ffffff;\n  padding: 12px 20px;\n}',
  '✓  /index.html          200\n✓  /style.css           200\n×  /images/1.jpg        404\n\n1.JPG → 1.jpg'
 ]
 function addressLab(parent,onCheck){
   const card=add(parent,'div',null,'ac-sample')
   add(card,'strong',L('Тренажёр адреса','Мекенжай жаттығуы','Address practice'))
   const view=add(card,'div',null,'ac-preview')
   const address=add(view,'div',null,'ac-address')
   address.append('https://')
   const prefix=add(address,'b')
   address.append('.example.com')
   const path=add(address,'em')
   const heading=add(view,'b')
   const section=add(view,'p')
   function input(caption,value){
     const field=add(add(card,'label',caption,'ac-edit'),'input')
     field.value=value
     field.autocomplete='off'
     field.maxLength=42
     return field
   }
   const target=L('Мои рисунки','Менің суреттерім','My drawings')
   const name=input(L('Название страницы','Бет атауы','Page title'),'Aliya')
   const sub=input(L('Поддомен','Ішкі домен','Subdomain'),'art')
   const home=L('Главная','Басты бет','Home'),work=L('Работы','Жұмыстар','Work')
   const menu=add(card,'div',null,'ac-tabs')
   const a=action(menu,home,()=>update(false))
   const b=action(menu,work,()=>update(true))
   const status=add(card,'p')
   status.role='status'
   let works=false
   function update(value){
     works=value
     const slug=sub.value.trim().toLowerCase()
     prefix.textContent=slug||'…'
     path.textContent=works?'/work/':'/'
     heading.textContent=name.value.trim()||'…'
     section.textContent=works?work+'   /   01   02   03':home
     a.setAttribute('aria-pressed',String(!works))
     b.setAttribute('aria-pressed',String(works))
     const correct=[heading.textContent.toLowerCase()===target.toLowerCase(),slug==='draw',works]
     onCheck(correct)
     const n=correct.filter(Boolean).length
     status.textContent=n===3?L('✓ Получилось! Теперь завершите урок.','✓ Дұрыс! Сабақты аяқтаңыз.','✓ Correct! Finish the lesson.'):
       n+'/3 · '+(!correct[0]?L('Введите «Мои рисунки»','«Менің суреттерім» деп жазыңыз','Enter “My drawings”'):!correct[1]?L('Замените art на draw','art орнына draw жазыңыз','Change art to draw'):work+' →')
   }
   name.oninput=sub.oninput=()=>update(works)
   update(false)
 }
 function sample(parent,i){
   const card=add(parent,'div',null,'ac-sample')
   add(card,'strong',example+'   /   '+['Portfolio','Server','CleverDrop','index.html','AI','DNS','HTTPS','ZIP','CSS','HTTP'][i])
   const text=i===4?topics[i][12]:samples[i]
   add(card,'pre',text)
   if(i===3||i===4||i===8){
     const copy=action(card,L('Скопировать','Көшіру','Copy'),async()=>{
       try{await navigator.clipboard.writeText(text);copy.textContent='✓ '+L('Скопировано','Көшірілді','Copied')}
       catch{getSelection().selectAllChildren(card.querySelector('pre'))}
     })
   }
   if(i===3){
     const label=add(parent,'label',L('Попробуйте изменить имя','Атты өзгертіп көріңіз','Try changing the name'),'ac-edit')
     const input=add(label,'input')
     input.maxLength=48;input.value='Aliya'
     const view=add(parent,'div',null,'ac-preview')
     const h=add(view,'b','Aliya')
     add(view,'p',portfolio)
     add(view,'span',contact+' ↗')
     input.oninput=()=>h.textContent=input.value
   }
 }
 function lesson(i){
   layout(i)
   const row=topics[i],done=i<state.Completed
   add(content,'small',L('Урок','Сабақ','Lesson')+' '+(i+1)+' / 10     ·     45 '+L('мин','мин','min'))
   add(content,'h1',row[0])
   add(content,'p',row[1],'ac-intro')
   const terms=add(content,'div',null,'ac-terms')
   add(terms,'strong',L('Простыми словами','Қарапайым тілмен','In plain language'))
   add(terms,'p',row[11])
   const cols=add(content,'div',null,'ac-cols')
   const tasks=add(cols,'div')
   add(tasks,'h3',work)
   if(i===0)add(tasks,'small',L('Выполните шаги в тренажёре. Галочки появятся автоматически.','Жаттығуды орындаңыз. Белгілер автоматты түрде қойылады.','Use the practice form. Steps are checked automatically.'))
   const checks=row.slice(2,5).map((task,n)=>{
     const label=add(tasks,'label',null,'ac-check')
     const check=add(label,'input')
     check.type='checkbox';check.checked=done;check.disabled=done||i===0
     label.append((n+1)+'. '+task)
     return check
   })
   const expected=add(tasks,'div',null,'ac-result')
   add(expected,'strong',result)
   add(expected,'p',row[5])
   const exampleBox=add(cols,'div')
   if(i!==0)sample(exampleBox,i)
   if(i===0)exampleBox.className='ac-lab'
   const bar=add(content,'div',null,'ac-actions')
   if(i)action(bar,back,()=>lesson(i-1))
   const note=add(bar,'small')
   const go=()=>i<9?lesson(i+1):state.Passed?award():test()
   const finish=action(bar,done?next:i===9?exam:L('Завершить урок','Сабақты аяқтау','Complete lesson')+' →',()=>done?go():request({Lesson:i+1},go),'ac-primary')
   function count(){
     const n=checks.filter(c=>c.checked).length
     note.textContent=i===0?L('Тренажёр','Жаттығу','Practice')+' · '+n+'/3':L('Отметьте выполненные шаги','Орындалған қадамдарды белгілеңіз','Check off each step')+' · '+n+'/3'
     finish.disabled=n!==3
   }
   if(i===0)addressLab(exampleBox,correct=>{
     if(!done)checks.forEach((c,n)=>c.checked=correct[n])
     count()
   })
   checks.forEach(c=>c.onchange=count)
   count()
 }
 function mix(items){
   for(let i=items.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1))
     ;[items[i],items[j]]=[items[j],items[i]]
   }
   return items
 }
 function test(){
   const order=mix(topics.map((_,i)=>i))
   const choices=topics.map(()=>mix([0,1,2]))
   const answers=Array(10).fill(null)
   function show(n){
     layout(10)
     const i=order[n],row=topics[i]
     add(content,'small',exam+'  ·  '+(n+1)+' / 10   ·   '+L('Порог 80%','Өту шегі 80%','Pass mark 80%'))
     const meter=add(content,'progress')
     meter.max=10;meter.value=n+1;meter.ariaLabel=exam
     add(content,'h2',row[6])
     for(const j of choices[i]){
       const l=add(content,'label',null,'ac-check')
       const radio=add(l,'input')
       radio.type='radio';radio.name='answer';radio.value=j;radio.checked=answers[i]===j
       radio.onchange=()=>{answers[i]=j;forward.disabled=false}
       l.append(row[7+j])
     }
     const bar=add(content,'div',null,'ac-actions')
     if(n)action(bar,back,()=>show(n-1))
     const forward=action(bar,n===9?L('Проверить','Тексеру','Submit'):next+' →',()=>n===9?request({Answers:answers.join('')},award):show(n+1),'ac-primary')
     forward.disabled=answers[i]===null
   }
   show(0)
 }
 function certificate(parent){
   if(state.Demo||!state.Name){
     add(parent,'p',state.Demo?L('В деморежиме сертификат недоступен.','Демо режимінде сертификат берілмейді.','No certificate in demo mode.'):L('Укажите Contact Name в HestiaCP и откройте курс заново.','HestiaCP жүйесінде Contact Name өрісін толтырып, курсты қайта ашыңыз.','Set Contact Name in HestiaCP and reopen the course.'))
   }else{
     add(parent,'p',state.Name+' · '+L('Лучший результат','Ең жақсы нәтиже','Best score')+' '+state.Best*10+'%')
     action(parent,diploma+' · PDF',printAward,'ac-primary')
   }
 }
 function award(){
   layout(10)
   add(content,'small',exam)
   add(content,'h1',score+' · '+state.Score+' / 10')
   if(state.Passed)certificate(content)
   else{
     add(content,'p',L('Для зачёта нужно 8 из 10. Изучите разбор и попробуйте снова.','Өту үшін 10 сұрақтың 8-іне дұрыс жауап беріңіз. Талдауды қарап, қайта көріңіз.','You need 8 out of 10. Review the feedback and try again.'))
     action(content,retry,test,'ac-primary')
   }
   const again=add(content,'details')
   add(again,'summary',restart)
   add(again,'p',L('Уроки начнутся с первого. Лучший зачётный результат и сертификат сохранятся.','Бірінші сабақтан бастайсыз. Ең жақсы өткен нәтиже мен сертификат сақталады.','Lessons start over. Your best passing score and certificate are kept.'))
   action(again,restart,()=>request({Restart:true},()=>lesson(0)),'ac-primary')
   state.Review?.forEach((ok,i)=>{
     const detail=add(content,'details')
     detail.open=!ok
     add(detail,'summary',(ok?'✓ ':'× ')+topics[i][0])
     add(detail,'p',topics[i][6])
     add(detail,'strong',topics[i][10])
     action(detail,L('К уроку','Сабаққа өту','Review lesson'),()=>lesson(i))
   })
 }
 function printAward(){
   const report=add(document.body,'div',null,'ac-print')
   const date=new Date(state.BestDate+'T00:00:00Z').toLocaleDateString(['ru-RU','kk-KZ','en-GB'][lang],{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'})
   function sheet(n){
     const page=add(report,'section')
     const top=add(page,'div',null,'ac-mast')
     // Inline paths are ready even when printing before images finish loading.
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
     svg.setAttribute('viewBox','160 160 704 704')
     const cloud="M830 458 Q815 441 796 428 A119 119 0 0 0 632 329 L608 339 L600 316 A123.5 123.5 0 0 0 360 363 L361 389 L328 383 C276 374 227.5 414 227.5 467.5 C227.5 515 266 553 313 553 H393 Q427 559 452 588 H313 C246.5 588 192.5 534 192.5 467.5 S246.5 346.5 313 346.5 Q319 346.5 325 347 A158.5 158.5 0 0 1 627.5 292.5 A154 154 0 0 1 830 458 Z"
     const spark="M512 386 C545 470 554 479 638 512 C554 545 545 554 512 638 C479 554 470 545 386 512 C470 479 479 470 512 386 Z"
     for(const [d,color,angle] of [[cloud,'#00A8E8',0],[cloud,'#1D63B8',180],[spark,'#12365c',0]]){
       const path=document.createElementNS(svg.namespaceURI,'path')
       path.setAttribute('d',d)
       path.setAttribute('fill',color)
       path.setAttribute('transform','rotate('+angle+' 512 512)')
       svg.append(path)
     }
     top.append(svg)
     add(top,'b','CleverDrop')
     add(top,'small','0'+n+'   /   02')
     const foot=add(page,'div',null,'ac-foot')
     add(foot,'b','Institute of Intellectual Technologies')
     add(foot,'span',date)
     return page
   }
   try{
     const page=sheet(1)
     add(page,'div','✦','ac-star')
     add(page,'h1',diploma)
     add(page,'small',independent)
     add(page,'h2',state.Name,'ac-name')
     add(page,'p',title)
     add(page,'div',hours,'ac-hours')
     const badge=add(page,'div',null,'ac-badge')
     add(badge,'b',state.Best*10+'%')
     add(badge,'span',exam)
     const appendix=sheet(2)
     add(appendix,'h2',L('Приложение к сертификату','Сертификатқа қосымша','Certificate transcript'))
     add(appendix,'p',state.Name)
     add(appendix,'small',title)
     const table=add(appendix,'table')
     const row=add(table,'tr')
     add(row,'th','№')
     add(row,'th',L('Тема','Тақырып','Topic'))
     add(row,'th',L('Акад. ч.','Акад. сағ.','Hours'))
     topics.forEach(([topic],i)=>{
       const r=add(table,'tr')
       add(r,'td',String(i+1).padStart(2,'0'));add(r,'td',topic);add(r,'td','1')
     })
     add(appendix,'p',hours)
     add(appendix,'strong',exam+'   ·   '+state.Best+' / 10   ·   '+state.Best*10+'%')
     add(appendix,'p',independent)
     window.print()
   }finally{report.remove()}
 }
})()

