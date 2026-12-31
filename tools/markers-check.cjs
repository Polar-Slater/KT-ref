const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear());await p.reload()
 const errors=[]
 p.on('requestfailed',r=>{if(r.url().includes('/img/markers/'))errors.push(r.url())})
 await p.setViewportSize({width:320,height:760})
 await click('lang:1')
 await p.evaluate(()=>action('go:kommandos:'+get('kommandos').ops.findIndex(o=>o.name[0].includes('BURNA BOY'))))
 const burna=p.locator('main table tbody tr').nth(1).locator('button.chip')
 assert.deepEqual(await burna.allTextContents(),['范围 4"','集中','追踪','洪流 0"'])
 for(const [j,title] of ['范围','集中','追踪','洪流'].entries()){
  await burna.nth(j).click()
  assert((await p.locator('#modal h3').innerText()).startsWith(title))
  await click('close')
 }
 await p.evaluate(()=>action('card:kommandos:op:'+idx))
 await p.locator('#reader [data-do="weaponHelp:21"]').first().click({timeout:2600})
 assert.match(await p.innerText('#reference'),/洪流/)
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{if(rulePanel.open)rulePanel.close();modal.close()})
 await click('tab:7')
 await p.locator('main .markerTile').first().click()
 assert(await p.locator('.markerFocus img').evaluate(async a=>{await a.decode();return a.naturalWidth>50}))
 await click('close')
 await click('nav:core');await click('core:5')
 assert.equal(await p.locator('main .markerTile').count(),20)
 assert.equal(await p.locator('[data-do="core:4"]').count(),0)
 await click('token:core:0')
 assert.match(await p.innerText('.markerFocus'),/就绪/)
 await click('close')
 const result=await p.evaluate(async()=>{
  let markers=0,profiles=0,cells=0
  const imgs=new Set()
  for(const d of [...teams,{slug:'core'}]){
   const s=d.slug,items=markerList(s)
   if(!items.length)throw Error(s+' empty')
   markers+=items.length
   for(const [en,zh,key,ref] of items){
    if(!en||!zh||!/[一-鿿]/.test(zh))throw Error(s+' translation '+en)
    if(!key.startsWith('counter-'))imgs.add(key)
    if(typeof ref==='number'){if(d.rules[ref]?.kind!==5)throw Error(s+' sheet')}
    else{
     const [type,slug,kind,i]=ref.split(':')
     if(type==='topic'&&!topicById.has(slug))throw Error(ref)
     if(type==='card'&&!(kind==='rule'?get(slug).rules[i]:get(slug).ops[i]))throw Error(ref)
    }
   }
  }
  for(const d of teams){
   team=d;page='team';idx=0;tab=7
   for(lang of [0,1]){
    render()
    if(document.documentElement.scrollWidth>innerWidth+1||main.querySelectorAll('.markerTile').length!==markerList(d.slug).length)throw Error(d.slug+' layout')
   }
   for(const o of d.ops){
    profiles++
    for(const l of [0,1])for(const w of o.wp[l]){
     const wrap=document.createElement('div')
     wrap.innerHTML=ruleChips(w[4],'card:'+d.slug+':op:0',l);cells++
     for(const b of wrap.querySelectorAll('.chip'))if(/[,，、;；]/.test(b.innerText))throw Error(w[4])
    }
   }
  }
  const keys=Array.from(imgs)
  for(let n=0;n<keys.length;n+=24)await Promise.all(keys.slice(n,n+24).map(async key=>{
   const img=new Image();img.src='img/markers/'+key+'.png';await img.decode()
   if(img.naturalWidth<30)throw Error(key)
  }))
  return {markers,images:keys.length,profiles,cells}
 })
 assert.equal(result.profiles,469);assert.equal(result.images,379)
 assert.deepEqual(errors,[])
 await p.evaluate(()=>{lang=1;team=get('wrecka-krew');page='team';tab=7;render()})
 await click('search');await p.fill('#q','破坏点数')
 await p.locator('.results [data-do="token:wrecka-krew:0"]').click({timeout:3000})
 assert.match(await p.innerText('.markerFocus'),/破坏点数/)
 await click('close')
 await p.evaluate(()=>{page='game';battles[team.slug]=makeBattle(team,exampleRoster(team.slug),[]);const g=battles[team.slug];addOpponent(g,{slug:'battleclade',roster:exampleRoster('battleclade'),equipment:[]});render()})
 const before=await p.evaluate(()=>JSON.stringify(battles))
 await click('markers:wrecka-krew')
 for(const slug of ['battleclade','core','wrecka-krew']){
  await p.locator('#modal .markerSwitch [data-do="markers:'+slug+'"]').click({timeout:3000})
  assert(await p.locator('#modal .markerGrid button').count()>0)
 }
 await click('close')
 assert.equal(await p.evaluate(()=>JSON.stringify(battles)),before)
 console.log('Marker catalogue, 320px, EN/ZH, two sides and weapon links verified',result)
}
