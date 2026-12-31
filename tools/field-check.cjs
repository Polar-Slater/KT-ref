const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 const errors=[],onError=e=>errors.push(e.message)
 p.on('pageerror',onError)
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await p.setViewportSize({width:390,height:844})
 const check=await p.evaluate(()=>{
  const errors=[]
  for(const group of [factions,seasons]){
   const slugs=group.flatMap(x=>x[2].split(' '))
   if(slugs.length!==50||new Set(slugs).size!==50||slugs.some(s=>!get(s)?.team))errors.push('Invalid membership')
  }
  for(const [name,id] of termLookup)if(!topicById.has(id))errors.push(name)
  for(const term of [...seasons,...factions,...ruleShelves,...mapZones,...Object.values(terrainTypes),...missionNotes,...critNames,...tacNames,...rotationOptions,...topics.map(t=>t.name),...topics.map(t=>t.body)]){
   if(!term[0]||!term[1]||!/[一-鿿]/.test(term[1]))errors.push(term[0])
  }
  const ruleText=JSON.stringify([topics,guideDetails,missionNotes,ruleShelves,mapZones,quickNotes,revisions])
  if(ruleText.includes('回合'))errors.push('Use 转折点 for Turning Point')
  for(const [alias,name] of Object.entries(zhAliases)){
   if(normalizeQuery(alias)!==name||ruleText.includes(alias))errors.push(alias)
  }
  for(const z of mapZones)if(!loc(topicById.get(z[2]).name).includes(z[0])||!topicById.get(z[2]).name[1].includes(z[1]))errors.push(z[0])
  for(const t of teams){
   const r=exampleRoster(t.slug)
   if(!teamOptions(t.slug,r.rows).length||!inspectRoster(t,r,[]).ok)errors.push(t.slug)
  }
  return errors
 })
 assert.deepEqual(check,[])
 for(const l of [0,1]){
  await click('lang:'+l)
  await click('teams')
  await p.selectOption('#rotation','0')
  assert.equal(await p.locator('.results button').count(),28)
  await p.selectOption('#season','2')
  assert.equal(await p.locator('.results button').count(),8)
  await p.selectOption('#faction','1')
  assert.equal(await p.locator('.results button').count(),2)
  await p.fill('#q','复仇之爪')
  assert.equal(await p.locator('.results button').count(),1)
  await p.click('#resetTeams')
  await p.fill('#q','审判庭特工')
  assert.equal(await p.locator('.results button').count(),1)
  await p.click('#resetTeams')
  await shot('filters122-'+l)
  await click('close')
  await click('nav:core')
  for(let n=1;n<7;n++){
   await click('field:shelf:'+n)
   assert.ok(await p.locator('.fieldRows .row').count())
  }
  assert.equal(await p.locator('.missionText').count(),9)
  await p.fill('.findRule input','对齐机魂')
  assert.equal(await p.locator('.missionText').count(),1)
  await click('field:shelf:1')
  for(const [query,id] of [['计谋','ploys'],['规则优先级','priority'],['拼骰','dice'],['对掷','dice'],['可见','target'],['有效目标','target'],['visible','target']]){
   await p.fill('.findRule input',query)
   assert.equal(await p.locator('.fieldRows .row').first().getAttribute('data-do'),'topic:'+id)
  }
  await p.fill('.findRule input','')
  await click('field:expand')
  await p.locator('.inlineTopic .termLink').first().click()
  assert.ok(await p.locator('#reference .ruleArticle').count())
  await click('refClose');await click('field:expand');await click('field:shelf:0')
  await click('field:maps')
  await p.evaluate(()=>{
   for(let zone=0;zone<4;zone++)for(let number=1;number<=6;number++){
    mapState={zone,number};mapsDialog()
    const {pieces,labels,tomb,vertical,width,height}=mapGeometry(mapState)
    if(vertical!==(tomb?number<=3:number>=4)||labels.slice(-3).join('')!=='123'||pieces.some(([t,x,y,r])=>!terrainTypes[t]||!Number.isFinite(r)||!(x>=0&&x<=width&&y>=0&&y<=height)))throw Error('Bad geometry '+zone+' '+number)
    if(tomb){
     const edges=new Set()
     for(const [type,x,y,r] of pieces.filter(p=>/^[AB][1-4]$/.test(p[0]))){
      for(const shift of type[0]==='A'?[-1.75,1.75]:[0]){
       const id=[x+(r?0:shift),y+(r?shift:0),r].join()
       if(edges.has(id))throw Error('Overlapping walls on '+number+' '+id)
       edges.add(id)
      }
     }
     if(pieces.filter(p=>p[0]==='T').length!==2)throw Error('Pads '+number)
    }
    if(document.querySelectorAll('.mapBoard g[role]').length!==[17,17,[27,28,27,28,27,26][number-1],18][zone]||modal.scrollWidth>modal.clientWidth+1||modal.innerText.includes('undefined'))throw Error(zone+' '+number)
   }
  })
  await click('field:piece:1');await click('field:zoom');await click('field:flip');await click('field:hide')
  assert.equal(await p.locator('.mapBoard g[role]').count(),3)
  await p.locator('.mapKey button').first().click()
  assert.equal(await p.locator('.mapBoard g[role]').count(),18)
  await p.locator('.mapKey button').first().click()
  assert.equal(await p.locator('.mapBoard [aria-pressed="true"]').getAttribute('data-do'),'field:piece:1')
  await p.selectOption('#mapZone','1')
  await p.selectOption('#mapNumber','1')
  await click('field:zoom')
  await p.locator('.mapKey button').nth(1).click()
  assert.ok(await p.evaluate(()=>$('.mapPan').scrollLeft>0&&getComputedStyle($('.mapBoard [aria-pressed=true]')).outlineStyle==='none'))
  await p.locator('.mapBoard [aria-pressed=true]').press('Enter')
  assert.ok(await p.evaluate(()=>document.activeElement.matches('.mapBoard [aria-pressed=true]')&&getComputedStyle(document.activeElement).outlineStyle==='none'))
  await click('close');await click('nav:team');await click('tab:2')
  await p.locator('.intelCard .termLink').first().click({timeout:3000})
  await click('refClose')
 }
 await click('nav:game');await click('field:begin')
 await p.selectOption('#initial','1');await p.selectOption('#enemyTeam','wrecka-krew')
 await p.selectOption('#mapZone','2');await p.selectOption('#mapNumber','5');await click('field:random')
 assert.ok(await p.evaluate(()=>brief.mission>=1&&brief.mission<=9&&brief.layout.number===5&&brief.away===team.slug))
 await p.selectOption('#missionPick','2')
 await shot('mission122')
 await click('field:next');await shot('rosters122')
 await click('field:next')
 for(const i of [0,1]){
  await click('field:private:'+i);await p.selectOption('#hiddenTac',String(7+i));await click('field:lock')
  assert.equal(await p.locator('#hiddenTac').count(),0)
 }
 await click('field:next');await p.selectOption('#homeZone','B')
 await shot('deploy122')
 await p.reload();await click('nav:game');await click('field:begin')
 assert.equal(await p.inputValue('#homeZone'),'B')
 await click('field:next')
 const valid=await p.evaluate(()=>{
  const g=battles[team.slug]
  return g.flow.phase===1&&g.initiative===1&&g.flow.mission===2&&g.flow.tac.join()==='0,0'&&g.flow.sealed.join()==='7,8'&&g.flow.layout.number===5&&g.flow.layout.zone===2&&g.flow.layout.edition===2026&&g.opponent.slug===team.slug&&!currentRoster().rows.length&&g.roster!==g.opponent.roster
 })
 assert.ok(valid)
 await click('field:live');await click('close');await click('game:step')
 await p.evaluate(()=>action('objective:open'))
 assert.equal(await p.locator('[data-objective^="tac:"]').count(),0)
 await click('objective:reveal:0');await click('objective:apply')
 assert.ok(await p.evaluate(()=>battles[team.slug].flow.tac.join()==='7,0'&&battles[team.slug].flow.sealed[1]===8))
 p.off('pageerror',onError)
 assert.deepEqual(errors,[])
 console.log('v1.23 OK · bilingual terminology, filters, all 24 maps, rule links, mirror match, secret Tac Ops, scoring and setup recovery')
}
