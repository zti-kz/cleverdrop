const assert=require('node:assert/strict'),fs=require('fs')
assert.doesNotMatch(fs.readFileSync('web/app.js','utf8'),/\b(?:alert|confirm|prompt|reportValidity)\s*\(/)
const nodes={}
global.document={documentElement:{},querySelectorAll:()=>[],querySelector:k=>nodes[k]??={addEventListener(){},selectedIndex:0,classList:{toggle(){}},removeAttribute(n){delete this[n]}}}
const controls=[{setAttribute(){}}]
document.body={classList:{toggle(){}}}
document.addEventListener=()=>{}
document.querySelectorAll=k=>k==='header,main,footer'?controls:[]
global.localStorage={}
global.window=global
const code=fs.readFileSync('web/app.js','utf8').split('function reset()')[0]
eval(code+`
;(async()=>{
 function refreshHistory(){}
 let calls=0
 $('#releases').showModal=()=>calls++
 $('#updates').onclick()
 assert.equal(calls,1)
 const pause=n=>new Promise(resolve=>setTimeout(resolve,n))
 global.fetch=async u=>{
 if(u.startsWith('/api/progress'))return Response.json('packing')
 await pause(550)
 return new Response(new ReadableStream({async start(c){c.enqueue(new Uint8Array(10));await pause(500);c.enqueue(new Uint8Array(10));c.close()}}),{headers:{'Content-Length':'20'}})
 }
 const job=run(async()=>{assert.equal((await archive()).size,20);message(t('ready'))})
 assert.equal(controls[0].inert,true)
 await run(async()=>calls++)
 assert.equal(calls,1)
 await pause(460);assert.ok($('#message').textContent.includes(t('packing')))
 await pause(300);assert.equal($('#meter').value,50)
 await job;assert.equal(controls[0].inert,false);assert.equal($('#message').textContent,t('ready'))
 assert.equal($('#notice').hidden,false)
 await pause(5100);assert.equal($('#notice').hidden,true)
 await run(async()=>{throw Error('500')})
 assert.equal(controls[0].inert,false)
 $('#hideNotice').onclick()
 assert.equal($('#notice').hidden,true)
 console.log('release dialog, packing, 50%, completion, 5s expiry OK')
})()`)
