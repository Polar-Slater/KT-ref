const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear());await p.reload()
 const requests=[]
 p.on('request',r=>{if(r.url().endsWith('.pdf'))requests.push(r.url())})
 await p.setViewportSize({width:1280,height:860})
 await click('nav:core');await click('lang:0');await click('core:0')
 for(const [language,name] of [[1,'规则'],[0,'Rules']]){
  await click('lang:'+language)
  assert.equal(await p.textContent('[data-do="nav:core"]'),name)
  assert.equal(await p.textContent('main h1'),name)
 }
 const count=await p.evaluate(()=>{
  if(typeof window.book!=='undefined'||get('book'))throw Error('Private source exposed')
  action('pdf:book:38');action('doc:book:38')
  if(modal.open||window.currentDoc)throw Error('Stale book link opened')
  if(topicById.size!==topics.length)throw Error('Duplicate topic')
  for(const t of topics)for(const l of [0,1]){
   action('topic:'+t.id);ruleLang=l;paintReference()
   const el=rulePanel.querySelector('.ruleArticle')
   const d=guideDetails[t.id]
   if(!el||!el.innerText.includes(d.condition[l])||!el.innerText.includes(d.tip[l])||el.innerText.includes('undefined')||el.querySelector('canvas,iframe,object,embed,[data-do^="pdf:"]'))throw Error(t.id)
   if(!el.querySelector('.howTo li')||t.refs.some(k=>!topicById.has(k)))throw Error(t.id+' links')
   for(const [i,step] of (d.steps||[]).entries()){
    if(!el.querySelector('[data-step="'+i+'"]').textContent.includes(step[1][l]))throw Error(t.id+' step '+i)
   }
   if(!d.steps&&!t.body[l].split(/\s+/).every(s=>el.textContent.includes(s)))throw Error(t.id+' body')
   if(checksByTopic[t.id]&&el.querySelectorAll('.branch').length!==2)throw Error(t.id+' flowchart')
   rulePanel.close()
  }
  return topics.length
 })
 assert.equal(count,121)
 const counts=await p.evaluate(()=>[
  topics.filter(t=>guideDetails[t.id].steps).length,
  topics.filter(t=>checksByTopic[t.id]||guideDetails[t.id].steps).length,
  topics.filter(t=>t.source==='tac').length
 ])
 console.log('Named sequences, flowcharts and Tac Ops',counts)
 assert.deepEqual(counts,[22,27,12])
 await shot('referenceEN')
 await click('topic:strategy');await shot('strategyEN')
 await click('refBranch:1');await click('refLang')
 assert.equal(await p.getAttribute('[data-do="refBranch:1"]','aria-pressed'),'true')
 await click('refStep:2')
 assert.match(await p.innerText('.selectedStep'),/战略计划/)
 await click('refClose')
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>{
  for(const t of topics)for(const l of [0,1]){
   action('topic:'+t.id);ruleLang=l;paintReference()
   if(rulePanel.scrollWidth>rulePanel.clientWidth+1)throw Error('Overflow '+t.id+' '+l)
   rulePanel.close()
  }
 })
 await click('lang:1');await click('topic:orders');await shot('ordersCN')
 await click('refClose')
 await p.fill('main .findRule input','stun grenade')
 await click('topic:stungren');await shot('stunCN')
 await click('refClose')
 await click('lang:0')
 await p.fill('main .findRule input','遮挡')
 await click('topic:obscure');await click('refLang')
 assert.match(await p.innerText('.ruleArticle'),/遮挡/)
 await click('refPin');await click('refClose');await click('refGroup:-2')
 assert.equal(await p.locator('main .fieldRows [data-do^="topic:"]').count(),1)
 await p.setViewportSize({width:390,height:844});await click('lang:1')
 await click('refGroup:-1');await p.fill('main .findRule input','')
 await click('refGroup:2');await shot('referenceZH')
 await click('topic:cover');await shot('coverZH')
 await p.locator('#reference [data-do="topic:vantage"]').click()
 assert(await p.evaluate(()=>window.backAction()))
 assert.match(await p.innerText('.ruleArticle h2'),/掩护/)
 await click('refClose')
 await p.evaluate(()=>{
  if(document.documentElement.scrollWidth>innerWidth)throw Error('Mobile overflow')
  const s='wrecka-krew';team=get(s);lang=0;page='game'
  const g=battles[s]=makeBattle(team,exampleRoster(s),[])
  addOpponent(g,{slug:s,roster:exampleRoster(s),equipment:[]})
  beginSequence(g);g.flow.phase=4;render()
  prepareExchange(cloneRoster(g),0)
  action('play:start');action('play:face:4')
 })
 const pending=()=>p.evaluate(()=>JSON.stringify([exchange.faces,exchange.g,battles[team.slug]]))
 const before=await pending()
 await p.locator('#modal [data-do="refOpen"]').click()
 await p.fill('#reference input','guard')
 await p.locator('#reference [data-do="topic:guard"]').click();await shot('guardEN')
 await click('refBranch:0')
 await p.locator('#reference [data-do="topic:interrupt"]').first().click()
 assert(await p.evaluate(()=>window.backAction()))
 await click('refClose')
 assert.equal(await pending(),before)
 assert(await p.locator('#modal').isVisible())
 await click('close')
 await p.evaluate(()=>action('objective:open'))
 for(let i=1;i<=12;i++){
  await p.selectOption('[data-objective="tac:0"]',String(i))
  await p.locator('#modal [data-do^="topic:"]').first().click()
  assert((await p.innerText('.ruleArticle h2')).toLowerCase().includes((await p.evaluate(i=>tacNames[i][0],i)).toLowerCase()))
  await click('refClose')
  assert.equal(await p.inputValue('[data-objective="tac:0"]'),String(i))
 }
 assert.deepEqual(requests,[])
 console.log('Bilingual text topics, pins, cross-links, no PDF requests and pending dice preserved',count)
}
