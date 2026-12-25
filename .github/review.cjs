const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('web/app.js','utf8')
const elements={}
const $=id=>elements[id]??={hidden:false,replaceChildren(){this.items=[]},append(n){this.items.push(n)},classList:{toggle(){}},scrollIntoView(){}}
const document={createElement(){return {}}}
const t=key=>key,dbLabel=name=>'db: '+name
const current={overview:{files:2}}
eval(src.slice(src.indexOf('function checklist('),src.indexOf("$('#recover').onclick"))+String.raw`
checklist({diff:{'−':['public_html/.env','public_html/index.php'],'+':['public_html/index.html']},review:{prefix:'folder/',entry:'index.html'},lint:{Total:2,Checked:1,Failed:['index.php']}})
const result=$('#checklist').items.map(x=>x.textContent).join(' ')
for(const item of ['important','many','noLint','badPHP','added: 1','removed: 2'])assert.ok(result.includes(item),item)
for(const checked of [false,true]){
 current.db='demo'

 checklist({diff:{},database:{Only:checked?'digest':'',Changed:true,Tables:['wp_options'],Videos:[{Table:'wp_options',ID:'53',Removed:'media_video-7'}]}})
 const preview=$('#checklist').items.map(x=>x.textContent).join(' ')
 for(const key of ['media_video-7','db: demo','sameZip',checked?'dbReplace':'dbSkip'])assert.ok(preview.includes(key),preview)
}
checklist({diff:{},sql:true,database:{Changed:false}},true)
assert.equal($('#outcome').textContent,'nothingRestore')
assert.ok($('#checklist').items.some(x=>x.textContent.includes('db: demo — sameData')))
checklist({diff:{},sql:true},true)
assert.equal($('#outcome').textContent,'checkNeeded')
showHealth({HTTP:500,TLS:'ok',Errors:['PHP Fatal error'],Logs:true})
assert.equal($('#healthTitle').textContent,'attention')
assert.equal($('#recover').hidden,false)
assert.ok(diagnostic.includes('HTTP 500'))
showHealth({HTTP:200,TLS:'ok',Errors:[],Logs:true})
assert.equal($('#healthTitle').textContent,'healthy')
assert.equal($('#recover').hidden,true)
console.log('Review and health notices OK')
`)
