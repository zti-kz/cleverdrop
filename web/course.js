(() => {
 const lang = document.querySelector('#lang').selectedIndex
 const L = (ru,kk,en) => [ru,kk,en][lang]
 const topics = courseTopics.filter((_,i)=>i%3===lang)
 const title = L('Сайтостроение с ИИ','ЖИ көмегімен сайт жасау','Building websites with AI')
 const hours = L('10 академических часов по 45 минут','Әрқайсысы 45 минуттан 10 академиялық сағат','10 academic hours of 45 minutes each')
 const independent = L('Самостоятельное прохождение курса CleverDrop','CleverDrop курсын өз бетінше аяқтады','Self-paced completion of the CleverDrop course')
 const exam = L('Итоговый тест','Қорытынды тест','Final test')
 const diploma = L('Диплом','Диплом','Diploma')
 const score = L('Результат','Нәтиже','Score')
 const close = L('Закрыть','Жабу','Close')
 const retry = L('Повторить','Қайталау','Retry')
 const button = document.querySelector('#study')
 button.textContent = L('Курсы','Курстар','Courses')
 button.hidden = false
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
     state=await api('course',{owner:'',site:''},data?JSON.stringify(data):undefined)
     if(box.open)render()
   }catch(e){
     box.replaceChildren()
     add(box,'p',L('Не удалось загрузить или сохранить курс. Проверьте подключение и вход в аккаунт.','Курсты жүктеу немесе сақтау мүмкін болмады. Байланыс пен тіркелгіге кіруді тексеріңіз.','Could not load or save the course. Check your connection and sign-in.'))
     action(box,retry,start)
     action(box,close,()=>box.close())
   }finally{busy=false;box.removeAttribute("aria-busy")}
 }
 function start(){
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
   content=add(grid,'div',null,'ac-content')
   const current=rail.querySelector('.ac-current')
   if(current)rail.scrollLeft=current.offsetLeft-rail.offsetLeft-8
   box.scrollTop=0
 }
 function lesson(i){
   layout(i)
   const [name,body,task]=topics[i]
   add(content,'small',L('Урок','Сабақ','Lesson')+' '+(i+1)+' / 10   ·   45 '+L('мин','мин','min'))
   add(content,'h2',name)
   add(content,'p',body)
   const practice=add(content,'div',null,'ac-task')
   add(practice,'strong',L('Практика · Моё портфолио','Тәжірибе · Менің портфолиом','Practice · My portfolio'))
   add(practice,'p',task)
   add(content,'h3',L('Самопроверка','Өзіңізді тексеріңіз','Self-check'))
   add(content,'p',topics[i][7])
   add(content,'p',L('Выполняйте задания только на своём учебном сайте. Прогресс сохраняется после отметки о выполнении.','Тапсырмаларды тек өз оқу сайтыңызда орындаңыз. Орындалғанын белгілегенде нәтиже сақталады.','Work only on your own practice site. Mark the lesson complete to save progress.'),'ac-note')
   const next=()=>i<9?lesson(i+1):state.Passed?award():test()
   const done=i<state.Completed
   action(content,done?L('Далее','Келесі','Next'):L('Задание выполнено →','Тапсырма орындалды →','Mark complete →'),()=>done?next():request({Lesson:i+1},next),'ac-primary')
 }
 function test(){
   layout(10)
   add(content,'h2',exam)
   add(content,'p',L('Для диплома нужны 8 из 10 верных ответов. Тест можно повторить.','Диплом алу үшін 10 сұрақтың 8-іне дұрыс жауап беру қажет. Тестті қайта тапсыруға болады.','Score 8 out of 10 to earn a diploma. You can retry.'))
   const inputs=topics.map((row,i)=>{
     const group=add(content,'fieldset')
     add(group,'legend',(i+1)+'. '+row[3])
     const choices=[]
     for(const j of Math.random()<.5?[0,1]:[1,0]){
       const label=add(group,'label')
       const input=add(label,'input')
       input.type='radio';input.name='ac'+i;input.value=j
       label.append(row[4+j]);choices.push(input)
     }
     return choices
   })
   const note=add(content,'p')
   note.role='status'
   action(content,L('Проверить ответы','Жауаптарды тексеру','Check answers'),()=>{
     const answers=inputs.map(pair=>pair.find(el=>el.checked)?.value)
     const missing=answers.indexOf(undefined)
     if(missing>=0){
       note.textContent=L('Ответьте на вопрос','Сұраққа жауап беріңіз','Answer question')+' '+(missing+1)
       inputs[missing][0].focus()
       return
     }
     request({Answers:answers.join('')},award)
   },'ac-primary')
 }
 function award(){
   layout(10)
   add(content,'h2',score+' · '+state.Score+' / 10')
   if(!state.Passed){
     add(content,'p',L('Повторите темы ниже и попробуйте снова.','Төмендегі тақырыптарды қайталап, қайта тапсырыңыз.','Review these topics and try again.'))
     action(content,retry,test,'ac-primary')
   }else if(state.Demo||!state.Name){
     add(content,'p',state.Demo?L('В деморежиме диплом не выдаётся.','Демо режимінде диплом берілмейді.','Diplomas are unavailable in demo mode.'):L('Результат сохранён. Заполните Contact Name в HestiaCP и снова откройте курс.','Нәтиже сақталды. HestiaCP ішіндегі Contact Name өрісін толтырып, курсты қайта ашыңыз.','Result saved. Fill in Contact Name in HestiaCP and reopen the course.'))
   }else{
     add(content,'p',independent)
     add(content,'h2',state.Name)
     add(content,'p',hours+' · '+state.Passed)
     action(content,L('Диплом с приложением · Печать / PDF','Қосымшасы бар диплом · Басып шығару / PDF','Diploma and transcript · Print / PDF'),printAward,'ac-primary')
   }
   state.Review?.forEach((ok,i)=>{
     if(!ok){
       add(content,'h3',topics[i][0])
       add(content,'p',topics[i][6])
     }
   })
 }
 function printAward(){
   const report=add(document.body,'div',null,'ac-print')
   try {
     const page=add(report,'section')
     add(page,'strong','CleverDrop')
     add(page,'h1',diploma)
     add(page,'h2',state.Name)
     add(page,'p',independent)
     add(page,'h2',title)
     add(page,'p',hours)
     add(page,'p',exam+' · '+state.Score+' / 10   ·   '+state.Passed)
     const appendix=add(report,'section')
     add(appendix,'strong','CleverDrop')
     add(appendix,'h2',L('Приложение к диплому','Дипломға қосымша','Diploma transcript'))
     add(appendix,'p',state.Name+' · '+title)
     const table=add(appendix,'table')
     const row=add(table,'tr')
     add(row,'th',L('Тема','Тақырып','Topic'))
     add(row,'th',L('Акад. ч.','Акад. сағ.','Hours'))
     topics.forEach(([topic],i)=>{
       const r=add(table,'tr')
       add(r,'td',(i+1)+'. '+topic);add(r,'td','1')
     })
     add(appendix,'p',hours)
     add(appendix,'p',exam+' · '+state.Score*10+'%   ·   '+state.Passed)
     add(appendix,'small',independent)
     window.print()
   }finally{report.remove()}
 }
})()

