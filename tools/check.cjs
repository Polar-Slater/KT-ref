const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1340,height:960}})
p.on('pageerror',e=>console.log('ERROR',e))
p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,300))})
await p.route('https://field.local/**',route=>{
 const file=decodeURIComponent(new URL(route.request().url()).pathname)
 if(file.includes('\\') || file.split('/').includes('..')) return route.abort()
 const path='app'+(file==='/'?'/index.html':file)
 if(/\.pdf$/i.test(file)){
  console.error('Unexpected PDF request',file);process.exitCode=1
  return route.abort()
 }
 return route.fulfill({path,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})}).catch(()=>route.abort())
})
await p.goto('https://field.local/')
const shot=async n=>{await p.waitForTimeout(300);if(!process.env.SKIP_SCREENSHOTS)await p.screenshot({path:'tmp/'+n+'.png'})}
const click=a=>p.locator('[data-do="'+a+'"]').first().click({timeout:3000})
if(process.env.MISSIONS_ONLY){
 await require('./mission-check.cjs')(p,click,shot)
 await require('./links-check.cjs')(p,click,async()=>{})
 return
}
if(process.env.DICE_ONLY){
 await require('./dice-check.cjs')(p,click,shot)
 return
}
await require('./storage-browser-check.cjs')(p,click)
if(process.env.STORAGE_ONLY)return
await shot('desktop')
const release=require('fs').readFileSync('Android/AndroidManifest.xml','utf8').match(/android:versionName="([^"]+)"/)[1]
assert.equal(await p.textContent('.brand .version'),'v'+release)
assert.equal(await p.evaluate(()=>{
 let tested=0
 for(const d of teams){
  const source=exampleRoster(d.slug),game=makeBattle(d,source,[])
  if(!game.units.length||game.units.length!==source.rows.length||game.roster.rows===source.rows)throw Error(d.slug)
  for(const [n,u] of game.units.entries()){
   if(!(u.max>0&&u.apl>0&&u.hp===u.max&&u.ap===u.apl&&!u.engage&&!u.spent))throw Error(d.slug+' '+n)
   for(const l of [0,1]){
    lang=l
    const card=battleUnit(game,u,n)
    if(card.includes('NaN')||card.includes('undefined'))throw Error(d.slug+' '+n)
   }
  }
  tested++
 }
 lang=0
 return tested
}),50)
await p.selectOption('#choice','1',{timeout:2000})
assert((await p.innerText('table')).includes('Choppa'))
await click('card:wrecka-krew:op:0')
await p.waitForSelector('#reader .nativePage',{timeout:8000})
await shot('card')
await click('close')
await click('lang:1')
await p.setViewportSize({width:390,height:844})
await shot('mobile')
await click('teams');await p.fill('#q','battleclade');await click('go:battleclade:0')
await click('tab:1');await shot('battle-index');await click('card:battleclade:rule:2')
assert.match(await p.innerText('.currentRule'),/APL 保持不变/);await click('original:2')
await p.waitForSelector('#reader .nativePage',{timeout:8000})
await shot('rule')
const checkPart=async (action,page,panel,l)=>{
 await click(action)
 await p.waitForSelector('#reader .nativePage',{timeout:9000})
 assert.deepEqual(await p.evaluate(()=>[currentDoc.p,currentDoc.cut[1],currentDoc.l]),[page,panel,l])
 assert(await p.locator('#reader').evaluate(el=>el.clientHeight>0 && el.innerText.trim().length>10 && el.scrollWidth<=el.clientWidth+1))
}
await checkPart('part:3',4,3,1)
await shot('battle-second')
await checkPart('switch',4,3,0)
await checkPart('part:2',4,2,0)
await click('close');await click('nav:core');await click('core:1');await click('key:1')
await click('close')
await click('nav:team')
await click('search')
await p.fill('#q','Omniscanner');await click('go:battleclade:0')
await click('op:3')
await p.selectOption('#choice','1')
assert((await p.innerText('table')).includes('熔'))
await click('save')
await click('nav:saved')
await click('go:battleclade:3')
assert.equal(await p.locator('#choice').inputValue(),'1')
await click('teams');await p.fill('#q','angels of death');await click('go:angels-of-death:0')
await click('lang:0')
await click('op:1')
await p.selectOption('#choice','8',{timeout:2000})
assert.equal(await p.locator('tbody tr').count(),3)
assert.match(await p.innerText('table'),/plasma/i)
await shot('marine')
await click('figure:angels-of-death:1:8')
await shot('marineFigure')
assert.match(await p.innerText('.figureInfo'),/alkony\.enerla\.net/)
await click('close')
await click('addMember:1')
assert.equal(await p.locator('[data-edit="kit:0"]').inputValue(),'8')
await click('previewMember:0')
assert.match(await p.innerText('.preview table'),/plasma/i)
assert.equal(await p.getAttribute('.miniPreview svg.photo image','href'),'img/builds/angels-of-death-1-8.jpg')
await click('close')
await click('picker');await click('addMember:1')
assert.match(await p.innerText('.verdict'),/max/)
await click('resetRoster');await click('confirmReset')
await click('example')
assert.equal(await p.locator('.verdict.valid').count(),1)
await shot('rosterPhone')
await click('toGear')
for(let j=0;j<5;j++)await click('item:'+j)
assert.match(await p.innerText('.verdict'),/5 \/ 4/)
await click('item:0')
await click('lang:1')
assert.match(await p.innerText('.verdict'),/检查通过/)
await p.reload();await click('tab:5')
assert.equal(await p.locator('.verdict.valid').count(),1)
assert.equal(await p.locator('.chosen').count(),4)
await shot('rosterZH')
await click('item:11')
await p.selectOption('[data-edit="variant:11"]','1')
await click('previewMember:4')
assert.match(await p.innerText('.preview'),/烟雾/)
await click('close');await click('item:11')
await click('lang:0')
await p.setViewportSize({width:1340,height:960})
await shot('rosterDesktop')
await click('nav:game');await click('game:start')
const gameState=()=>p.evaluate(()=>battles[team.slug])
const originalGame=await gameState()
await click('game:cp:0:1');await click('game:vp:1:1');await click('game:initiative:1')
await click('game:hp:0:-1');await click('game:ap:0:-1');await click('game:order:0')
await click('game:ready:1');await click('game:note:0');await p.fill('#fieldNote','Guard / 戒备')
await click('game:saveNote:0')
await shot('gameDesktop')
const changedGame=await gameState()
assert.deepEqual(changedGame.cp,[3,2]);assert.deepEqual(changedGame.vp,[0,1])
assert.equal(changedGame.units[0].hp,originalGame.units[0].max-1)
assert.equal(changedGame.units[0].ap,originalGame.units[0].apl-1)
assert.equal(changedGame.units[1].spent,true)
assert.equal(changedGame.units[1].ap,0)
assert.equal(changedGame.units[0].engage,true)
assert.equal(changedGame.units[0].note,'Guard / 戒备')
await click('showRoster');await click('removeMember:0')
await p.reload();await click('nav:game')
assert.deepEqual(await gameState(),changedGame)
assert.match(await p.innerText('.battle .warning'),/lineup/)
await click('game:card:0')
assert.equal(await p.locator('.preview table').count(),1)
await click('close')
await click('game:advance');await click('game:next')
const next=await gameState()
assert.equal(next.tp,2);assert.equal(next.initiative,-1)
assert.equal(next.units[0].hp,changedGame.units[0].hp)
assert(next.units.every(unit=>!unit.spent&&unit.ap===unit.apl))
await click('game:undo');assert.deepEqual(await gameState(),changedGame)
await p.setViewportSize({width:390,height:844})
await click('lang:1');await shot('gamePhone')
for(const width of [320,390,760,820,1101,1340]){
 await p.setViewportSize({width,height:900})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.fighter,.score,.counter')].every(el=>el.scrollWidth<=el.clientWidth+1)),'game overflow '+width)
}
await p.evaluate(()=>{
 const g=battles[team.slug]
 while(g.units[0].hp)action('game:hp:0:-1')
})
assert.equal((await gameState()).units[0].spent,true)
assert.match(await p.innerText('.fighter:first-child'),/残废/)
for(let tp=2;tp<=4;tp++){await click('game:advance');await click('game:next')}
assert.equal((await gameState()).units[0].hp,0)
await click('game:advance');await click('game:finish')
assert((await gameState()).finished)
await click('game:resume');await click('game:reset');await click('game:clear')
assert.equal(await gameState(),undefined)
await click('game:guided')
assert(await p.locator('[data-do="game:step"]').isDisabled())
await click('game:initiative:0');await click('game:step');await click('game:step')
assert.equal((await gameState()).flow.previous,0)
await click('game:initiative:1');await click('game:step')
assert.deepEqual((await gameState()).cp,[3,3])
await shot('guidedZH')
for(const n of [0,1]){await click('game:secret:'+n);await click('game:choose:'+n+':'+n)}
await click('game:step')
await click('game:ploys')
assert(await p.locator('#modal .row').count()>0);await click('close')
await click('game:refs');await click('doc:ops-log:1')
await p.waitForSelector('#reader .nativePage',{timeout:12000});await click('switch')
await p.waitForSelector('#reader .nativePage',{timeout:12000});await click('close')
await click('game:order:0')
await p.evaluate(()=>battles[team.slug].units.forEach((u,n)=>action('game:ready:'+n)))
await click('game:counter:0');await click('game:countered:0')
assert((await gameState()).units[0].countered)
await click('game:step')
await click('game:score:0')
await p.selectOption('[data-score="0:0:0"]','3')
await p.selectOption('[data-score="0:0:2"]','2')
await shot('scorecardZH')
await p.locator('#modal [data-do="game:score:1"]').click()
await p.selectOption('[data-score="1:0:1"]','4')
await click('close')
assert.deepEqual((await gameState()).vp,[5,4])
await click('game:advance');await click('game:next')
assert.equal((await gameState()).flow.previous,1)
await click('game:initiative:0');await click('game:step')
assert.deepEqual((await gameState()).cp,[4,5])
assert((await gameState()).units.every(u=>!u.countered&&!u.spent))
await p.reload();await click('nav:game')
assert.equal((await gameState()).flow.phase,3)
await click('game:step');await click('game:step')
await click('game:score:0')
assert.equal(await p.locator('[data-score="0:1:0"] option').count(),4)
await click('close')
for(let i=0;i<2;i++){
 await click('game:advance');await click('game:next');await click('game:initiative:1')
 await click('game:step');await click('game:step');await click('game:step')
}
await click('game:advance');await click('game:finish')
assert.deepEqual((await gameState()).vp,[8,6])
await click('game:resume')
assert.deepEqual((await gameState()).vp,[5,4])
await click('game:reset');await click('game:clear')
await p.evaluate(()=>action('key:17'))
assert.match(await p.innerText('#modal'),/重击和撕裂不生效/)
await click('close')
console.log('Guided sequence, CP, counteract, primary bonuses, corrections and saves OK')
await click('lang:0')
await p.setViewportSize({width:1340,height:960})
await click('nav:team');await click('teams');await p.fill('#q','battleclade');await click('go:battleclade:0')
await click('tab:5');await click('example')
await p.selectOption('[data-edit="kit:8"]','0')
assert.match(await p.innerText('.verdict'),/different weapons/)
await p.selectOption('[data-edit="kit:8"]','1')
assert.equal(await p.locator('.verdict.valid').count(),1)
await p.setViewportSize({width:390,height:844})
await click('teams');await p.fill('#q','inquisitorial');await click('go:inquisitorial-agents:0')
await click('tab:5');await click('picker');await click('picker:0')
assert.equal(await p.locator('dialog [data-do="addMember:7:death-korps"]').count(),0)
await click('addMember:8:death-korps')
await click('previewMember:0')
assert.match(await p.innerText('.preview table'),/lasgun/i)
await click('close')
await click('teams');await p.fill('#q','wrecka');await click('go:wrecka-krew:0')
await click('tab:3');await click('gear:13');await click('tab:0')
assert.equal(await p.locator('.stats b').nth(1).innerText(),'5"')
await click('op:1')
assert.equal(await p.locator('.stats b').nth(1).innerText(),'6"')
await click('nav:equip')
await click('card:universal-equipment:rule:0')
await p.waitForSelector('#reader .nativePage',{timeout:8000})
await click('close')
await click('card:universal-equipment:rule:11')
await p.waitForSelector('#reader .nativePage')
await checkPart('part:12',4,0,0)
await checkPart('part:13',4,1,0)
await checkPart('switch',4,1,1)
await checkPart('part:11',3,3,1)
await click('close')
await click('nav:team')
await p.evaluate(()=>action('go:inquisitorial-agents:15'))
await shot('medic')
await click('figure:inquisitorial-agents:15:0');await shot('medicFull');await click('close')
await p.evaluate(()=>action('go:sanctifiers:7'))
await click('figure:sanctifiers:7:0');await click('figure:sanctifiers:7:0:more')
await shot('missionary');await click('close')
await p.evaluate(()=>action('go:hand-of-the-archon:8'))
await shot('archon')
await p.evaluate(()=>action('go:death-korps:2'));await click('lang:1')
await p.selectOption('#choice','0')
assert.match(await p.innerText('tbody tr:first-child'),/4\+/)
await click('card:death-korps:op:2')
await p.waitForSelector('#reader .nativePage',{timeout:8000})
assert.equal(await p.evaluate(()=>currentDoc.l),0)
await click('switch');await p.waitForSelector('#reader .nativePage',{timeout:8000})
assert.equal(await p.evaluate(()=>currentDoc.l),1)
await click('close')
await click('op:3')
await p.setViewportSize({width:1340,height:960})
for(const [k,id] of [21,20,19,22].entries()){
 await p.selectOption('#choice',String(k))
 const path='img/models/death-korps-15-'+id+'.webp'
 assert.equal(await p.getAttribute('.identity .model img','src'),path)
 assert.equal(await p.getAttribute('.list .active .portrait img','src'),path)
 await click('figure:death-korps:3:'+k)
 assert.equal(await p.getAttribute('.figureStage img','src'),path)
 if(k===0||k===2){
  await click('figure:death-korps:3:'+k+':more')
  assert.equal(await p.getAttribute('.figureStage img','src'),'img/models/death-korps-'+(k?'melta':'flamer')+'.jpg')
  await p.locator('.figureStage img').evaluate(img=>img.decode())
 }
 await click('close')
}
await shot('korpsIcons')
assert(await p.locator('.list .portrait img').evaluateAll(imgs=>imgs.length===12&&imgs.every(im=>im.naturalWidth>0&&getComputedStyle(im).objectFit==='contain')))
await click('addMember:3');await click('picker');await click('addMember:3')
await p.selectOption('[data-edit="kit:0"]','0')
assert.deepEqual(await p.locator('.member .portrait img').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src'))),['img/models/death-korps-15-21.webp','img/models/death-korps-15-22.webp'])
await click('previewMember:0')
assert.equal(await p.getAttribute('.miniPreview img','src'),'img/models/death-korps-15-21.webp')
await click('close')
// A vintage plasma gunner must never replace the team's own gallery model.
await p.evaluate(()=>action('go:legion-of-the-damned:2'))
await p.selectOption('#choice','1')
const gunner='img/models/legion-of-the-damned-10-7.webp'
const plasma='img/models/legion-of-the-damned-10-5.webp'
assert.equal(await p.getAttribute('.identity .model img','src'),gunner)
assert.equal(await p.getAttribute('.list .active .portrait img','src'),gunner)
assert.equal(await p.getAttribute('.identity .inset image','href'),plasma)
await shot('damnedGunner')
await click('figure:legion-of-the-damned:2:1')
assert.equal(await p.getAttribute('.figureStage .inset image','href'),plasma)
assert.equal(await p.locator('#modal [data-do^="groupPhoto:"]').count(),0)
await click('close')
await p.selectOption('#choice','0')
assert.equal(await p.locator('.identity .inset').count(),0)
await p.evaluate(()=>action('go:legionaries:5'))
await p.selectOption('#choice','1')
await p.setViewportSize({width:390,height:844})
await shot('weaponInset')
await click('figure:legionaries:5:1')
await shot('insetFull')
assert.match(await p.getAttribute('.figureStage .inset image','href'),/legionaries-15-20/)
await click('close')
await p.evaluate(()=>action('go:kasrkin:3'))
await p.selectOption('#choice','1')
await p.selectOption('#choice','0')
const flamer='img/builds/kasrkin-3-0.jpg'
assert.equal(await p.getAttribute('.identity svg.photo image','href'),flamer)
assert.equal(await p.getAttribute('.list .active .portrait image','href'),flamer)
await click('figure:kasrkin:3:0')
assert.match(await p.innerText('.figureInfo'),/warhammer\.com/)
await shot('storeModel')
await click('groupPhoto:kasrkin:3:0')
assert.equal(await p.getAttribute('.figureStage img','src'),flamer)
await p.locator('#modal [data-do="figure:kasrkin:3:0"]').click()
assert.equal(await p.getAttribute('.figureStage image','href'),flamer)
await click('close')
const images=await p.evaluate(async()=>{
 for(const [key,v] of Object.entries(variantPhotos)){
  const [s,i,k]=key.split(':')
  if(kitLabel(get(s),+i,+k,0)!==v.kit||buildView(s,+i,+k)!==true)throw Error('Photo mismatch '+key)
  const [w,h,x,y,width,height]=v.frame
  if(x<0||y<0||width<=0||height<=0||x+width>w||y+height>h)throw Error('Photo bounds '+key)
  const im=new Image();im.src='img/builds/'+v.file;await im.decode()
  if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error('Photo size '+key)
 }
 const paths=new Set()
 let profiles=0
 for(const d of teams)for(const [i,o] of d.ops.entries()){
  profiles++
  const kits=layouts[d.slug][i]||[0]
  for(const thumb of [true,false]){
   if(new Set(kits.map((_,k)=>figure(d.slug,i,k,thumb))).size!==kits.length)throw Error('Duplicate preview '+d.slug+' '+i)
  }
  for(const k of kits.keys()){
   const el=document.createElement('div')
   el.innerHTML=figure(d.slug,i,k)
   for(const pic of el.querySelectorAll('img,image'))paths.add(pic.getAttribute('src')||pic.getAttribute('href'))
  }
 }
 const urls=Array.from(paths)
 for(let n=0;n<urls.length;n+=16)await Promise.all(urls.slice(n,n+16).map(async src=>{
   const im=new Image();im.src=src;try{await im.decode()}catch{throw Error(src)}
 }))
 return {profiles,files:paths.size,additionalBuilds:Object.keys(variantPhotos).length}
})
console.log('Checked miniature files',images)
await p.setViewportSize({width:910,height:770})
await p.evaluate(()=>{
 main.innerHTML='<div style="display:grid;grid-template-columns:repeat(4,1fr)">'+[...Object.keys(photoViews),'xv26-stealth-battlesuits:6','xv26-stealth-battlesuits:7'].map(key=>{
  const [s,i]=key.split(':')
  return '<div class="figureStage" style="height:200px">'+figure(s,+i,0)+'</div>'
 }).join('')+'</div>'
 window.scrollTo(0,0)
})
await shot('groupCheck')
await p.setViewportSize({width:1110,height:1400})
await p.evaluate(()=>{
 main.innerHTML='<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">'+Object.keys(variantPhotos).map(key=>{
  const [s,i,k]=key.split(':')
  return '<div class="figureStage" style="height:154px">'+figure(s,+i,+k)+'</div>'
 }).join('')+'</div>'
 window.scrollTo(0,0)
})
await shot('variantCheck')
await p.setViewportSize({width:1160,height:950})
await p.evaluate(()=>{
 const details=new Map()
 for(const [id,views] of Object.entries(buildPhotos)){
  const [s,i]=id.split(':')
  for(const [k,v] of Object.entries(views)){
   if(!layouts[s][i]?.[k])throw Error('Unknown loadout '+id+' '+k)
   if(Array.isArray(v))details.set(v.join(','),'<div style="background:#343434;height:88px;text-align:center"><div class="buildDetail inset" style="position:static;width:100%;height:68px">'+weaponDetail(v)+'</div>'+v[0].split('-').slice(-2).join('-')+' '+s.slice(0,4)+'</div>')
  }
 }
 main.innerHTML='<div style="display:grid;gap:4px;grid-template-columns:repeat(9,minmax(0,1fr))">'+[...details.values()].join('')+'</div>'
 window.scrollTo(0,0)
})
await shot('detailAudit')
const result=await p.evaluate(()=>{
 let groups=0,links=0
 for(const d of [uni,...teams]){
  for(let l=0;l<2;l++){
   lang=l
   const container=document.createElement('div')
   container.innerHTML=ruleGroups(d,d===uni?[6]:[0,1,2,3,4,5,7,8])
   if(/Continued|接上页/.test(container.innerText))throw Error(d.slug)
   d.rules.forEach((r,i)=>{
    if(!r.name[l]||['Continued','接上页'].includes(r.name[l]))throw Error(d.slug)
    if(r.start!=null)return
    if(!container.querySelector('[data-do="card:'+d.slug+':rule:'+i+'"]'))throw Error(d.slug+' '+i)
    if(!r.parts)return
    groups++
    for(let n=i;n<i+r.parts;n++){
     let current=d.rules[n],doc=document.createElement('div')
     doc.innerHTML=partLinks(d,n,l)
     if(doc.querySelectorAll('button').length!==r.parts||doc.querySelector('.selected').dataset.do!=='part:'+n||doc.querySelector('button').dataset.do!=='part:'+i||current.name[l]!==r.name[l])throw Error(d.slug+' '+i+' '+n)
     if(n>i)links++
    }
   })
  }
 }
 return {groups,links}
})
console.log('Verified both languages',result)
const errors=await p.evaluate(()=>{let err=[];for(const t of teams){team=t;page='team';tab=0;for(idx=0;idx<t.ops.length;idx++){for(lang=0;lang<2;lang++){try{rosters[t.slug]=exampleRoster(t.slug);rosterView();operativeView();ruleGroups(team,[0,1,2,3,4,5])}catch(e){err.push([team.slug,idx,e.message])}}}}return err})
assert.deepEqual(errors,[])
console.log('OK: 50 teams, 469 profiles, 2 languages, selection, search, saved gear, offline native pages')
// The exhaustive view loop increments idx and lang beyond their last valid values.
await p.reload()
await require('./revision-check.cjs')(p,click,shot)
await require('./duel.cjs')(p,click,shot)
await require('./play-check.cjs')(p,click,shot)
await require('./abilities-check.cjs')(p,click,shot)
await require('./reference-check.cjs')(p,click,shot)
await require('./diagrams-check.cjs')(p,click,shot)
await require('./team-guide-check.cjs')(p,click,shot)
await require('./reader-check.cjs')(p,click)
await require('./field-check.cjs')(p,click,shot)
await require('./links-check.cjs')(p,click,shot)
await require('./native-check.cjs')(p,click,shot)
await require('./markers-check.cjs')(p,click,shot)
await require('./mission-check.cjs')(p,click,shot)
await require('./dice-check.cjs')(p,click,shot)
}finally{await b.close()}
})()
