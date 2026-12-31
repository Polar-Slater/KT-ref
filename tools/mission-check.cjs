const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await click('nav:missions')
 assert.equal(await p.locator('.mpCard').count(),19)
 await shot('missions128')
 await p.fill('#mpFind','暗');await p.fill('#mpFind','Tomb World')
 assert.equal(await p.locator('.mpCard').count(),3)
 await p.fill('#mpFind','')
 await p.setViewportSize({width:360,height:800})
 await click('lang:1')
 await click('mp:book:4');await click('mp:read:4:1')
 await p.selectOption('#mpPage','11')
 await shot('missionRead128')
 await click('mp:read:4:11:0')
 assert.match(await p.innerText('.mpCopy'),/THE HUNT BEGINS/)
 await p.locator('#modal [data-do="mp:book:4"]').first().click();await click('mp:setup:4:7')
 await p.selectOption('#mpMode','1');await click('mp:start:4:7')
 const state=()=>p.evaluate(()=>battles[team.slug])
 assert.equal((await state()).pack.mode,1)
 await click('mp:board')
 await p.click('#mpPlus');await p.click('#mpRotate')
 await p.locator('.mpPlan img').click({position:{x:85,y:110}})
 await shot('missionMap128')
 await p.click('#mpSavePins')
 assert.equal((await state()).pack.pins.length,1)
 await click('mp:tracker');await p.fill('[data-metric="0"]','35');await p.click('#mpApply')
 assert.match(await p.innerText('.mpOutcome'),/胜利/)
 await click('game:undo')
 assert.doesNotMatch(await p.innerText('.mpOutcome'),/胜利/)
 await click('mp:npo');await p.click('#mpAdd');await p.click('#mpCommit')
 assert.equal((await state()).pack.npo.length,1)
 await p.reload();await click('nav:game')
 assert.equal((await state()).pack.pins.length,1)
 for(let j=0;j<4;j++)await click('mp:next')
 assert.equal((await state()).tp,5)
 await shot('missionGame128')
 const stats=await p.evaluate(()=>{
  let pages=0,scenarios=0,maps=0
  const ui=()=>{if(main.innerHTML.includes('undefined')||modal.innerHTML.includes('undefined')||modal.open&&modal.scrollWidth>modal.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)throw Error('layout '+lang+' '+JSON.stringify([main.innerHTML.match(/.{0,50}undefined.{0,50}/)?.[0],modal.innerHTML.match(/.{0,50}undefined.{0,50}/)?.[0],innerWidth,document.documentElement.scrollWidth,modal.clientWidth,modal.scrollWidth,Array.from(document.querySelectorAll('main *')).filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.className).slice(0,9)])+' '+modal.innerText.slice(0,65))}
  for(lang=0;lang<2;lang++){
   page='missions';render();ui()
   for(const year of [2024,2025]){
    const maps=aoMaps(year)
    if(maps.length!==(year===2024?24:36))throw Error('Season count')
    for(const [id] of maps){
     aoAtlas(year,id);ui()
     if(!modal.querySelector('.aoBoard')||/NaN|undefined/.test(modal.innerHTML))throw Error('Geometry '+year+' '+id)
     const {w,pieces}=aoGeometry(year,id)
     if(!pieces.every(p=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=22))throw Error('Off map '+year+' '+id)
     if(pieces.filter(p=>/^[123]$/.test(p.label)).length!==3)throw Error('Markers')
    }
    for(const board of [aoG,aoT])for(const [,walls] of board){
     const seen=new Set()
     for(const code of walls.split(' ')){
      let x=+code[2]+(code.endsWith('+')?.5:0),y=+code[3],v=code[4]==='v'
      for(let step=0;step<(code[0]==='A'?2:1);step++){
       const edge=[x,y,v].join()
       if(seen.has(edge)||x>7||y>6||(v?y>=6:x>=7))throw Error('Invalid wall '+code)
       seen.add(edge)
       if(v)y++;else x++
      }
     }
    }
    for(let j=0;j<25;j++){
     aoLibrary(year,j);ui()
     if(!modal.querySelector('.aoSheet').innerText.trim())throw Error('Missing card')
    }
   }
   for(const i of mpOrder){
    const d=packLibrary[i].editions[lang]
    for(const [j,v] of d.entries()){
     if(!v.text.length&&!v.maps.length&&!v.pics.length)throw Error('Empty '+i+' '+j)
     pages++;maps+=v.maps.length
    }
    mpOpen(i);ui()
    mpRead(i,1);ui()
   }
   for(const [id,rows] of Object.entries(mpRows))for(const [j,r] of rows.entries()){
    const i=+id
    delete battles[team.slug]
    page='missions';mpSetup(i,j);ui()
    mpStart(i,j)
    const g=battles[team.slug]
    if(g.pack.i!==i)throw Error('start '+id)
    ui();mpTracker(g);ui()
    if(g.flow){
     for(let t=1;t<=4;t++){g.tp=t;if(!Number.isFinite(legacyPoints(g,0)))throw Error('crit points')}
     mpTactics(g,0);ui()
    }else{
     if(!mpFields[r.key])throw Error(r.key)
     if(r.map.length&&!mpChoices(i,r).length)throw Error('no board '+i)
     if(!g.vp.every(Number.isFinite))throw Error('score '+i)
    }
    scenarios++
    modal.close()
   }
  }
  lang=0;delete battles[team.slug];mpSetup(2024,5);mpStart(2024,5)
  let g=battles[team.slug];g.tp=4;g.pack.turns[4]={'0_0':2,'0_1':1}
  if(legacyPoints(g,0)!==4)throw Error('Extraction')
  g.pack.i=2025;g.pack.j=6;g.pack.turns[4]['0_1']=0
  if(legacyPoints(g,0)!==4)throw Error('Download')
  g.pack.turns[4]['0_1']=1
  if(legacyPoints(g,0)!==5)throw Error('Download control')
  g.pack.j=4;g.pack.turns[4]['1_0']=1
  if(legacyPoints(g,0)!==2)throw Error('Stake Claim')
  for(const i of [2024,2025]){
   g.pack.i=i;g.pack.revealed=[true,true]
   for(let j=0;j<12;j++){
    g.pack.tac=[j,j];g.tp=4
    g.pack.turns[4]={'0t0':1,'0t1':1,'1t0':1,'1t1':1}
    mpTracker(g);ui()
    if(!mpTacPoints(g,0)||mpTacPoints(g,0)!==mpTacPoints(g,1))throw Error('Tac scoring '+i+' '+j)
   }
  }
  g.tp=1;g.pack.turns[1]={'0t0':1,'0t1':1}
  g.pack.tac[0]=1
  if(mpTacPoints(g,0)!==0)throw Error('Retrieval TP1')
  g.pack.tac[0]=3
  if(mpTacPoints(g,0)!==2)throw Error('Rout TP1')
  g.pack.i=2024
  if(mpTacPoints(g,0)!==0)throw Error('Overrun TP1')
  const enemy={units:Array.from({length:6},(_,i)=>({hp:+(i>=3)})),roster:{rows:Array(6).fill({i:0})}}
  const duel={opponent:enemy,gradeOverride:[null,null]}
  if(killInfo(duel,0).grade!==3)throw Error('Current Kill Op')
  for(const i of [2024,2025]){
   duel.pack={i}
   if(killInfo(duel,0).grade!==2)throw Error('Legacy Kill Op')
  }
  enemy.units[0].npoKill=true
  if(killInfo(duel,0).out!==2)throw Error('NPO Kill Op exclusion')
  const awards=mpAwards({values:{'0_0':4,'1_0':4,'1_3':2,'0_4':3}})
  if(!awards.includes('Warlord '+playerName(1))||!awards.includes('Pioneer '+playerName(0)))throw Error('Campaign tie break')
  for(const i of [2024,2025])for(const id of [0,...(i===2025?[1]:[]),2,7]){
   g.pack.i=i;g.pack.map=id;mpAction('mp:board');ui()
   if(!document.querySelector(id?'.mpPlan img':'.mpBlank'))throw Error('Season map')
   if(id>=2&&!document.querySelector('.mpPlan img').src.includes(packLibrary[7].editions[0][id===2?28:33].maps[0]))throw Error('Descent page')
  }
  delete g.pack;mpDescent(g,7);ui()
  if(!document.querySelector('.mpPlan img').src.includes(packLibrary[7].editions[0][33].maps[0]))throw Error('Descent')
  return {pages,scenarios,maps}
 })
 assert.equal(stats.scenarios,122);assert.equal(stats.pages,452);assert.equal(stats.maps,108)
 assert.deepEqual(errors,[])
 console.log('Mission library, 120 historical map and 100 card page checks',stats)
 await p.evaluate(()=>{modal.close();localStorage.clear()});await p.reload()
 await click('nav:missions');await click('mp:book:2025');await click('mp:cards:2025')
 await p.selectOption('#aoCard','15')
 await shot('season-card-129')
 await p.selectOption('#aoCard','7')
 await p.locator('#modal [data-do="mp:setup:2025:6"]').click()
 await p.selectOption('#mpMap','25')
 await click('mp:start:2025:6');await click('mp:board')
 await p.locator('.aoBoard [data-ao]').last().click()
 assert.match(await p.innerText('#aoInspect'),/≈/)
 await p.selectOption('#mpPin','1')
 await p.locator('.aoBoard').click({position:{x:101,y:75}})
 await p.click('#mpRotate');await p.click('#mpSavePins')
 await p.reload();await click('nav:game')
 assert.equal((await state()).pack.pins.length,1);assert.equal((await state()).pack.map,25)
 await p.setViewportSize({width:1200,height:920})
 await click('mp:board');await shot('season-board-129')
 await click('mp:resume');await click('mp:cards:2025:7:game')
 await p.selectOption('#aoCard','23');await p.selectOption('#aoPrimary','5')
 assert.equal(await p.innerText('#aoBonus'),'+3 VP')
 await p.evaluate(()=>{aoLibrary(2024,24)})
 await p.selectOption('#aoPick1','2')
 assert.match(await p.innerText('#aoWinner'),/Opponent|对手/)
 await p.evaluate(()=>{lang=1;aoLibrary(2025,24)})
 await p.selectOption('#aoMod0','2')
 assert.match(await p.innerText('#aoInit'),/我方/)
 await p.evaluate(()=>{aoAtlas(2024,11)})
 await shot('season-volkus-129')
 await p.selectOption('#aoSheet','31')
 await p.selectOption('#aoLayer','2')
 assert.equal(await p.locator('.aoBoard [data-ao]').count(),3)
 await p.selectOption('#aoLayer','0')
 await p.click('#mpPlus');await p.click('#mpMinus')
 await p.setViewportSize({width:360,height:800})
 await shot('season-mobile-129')
 await p.evaluate(()=>{modal.close();lang=0})
 await p.evaluate(()=>localStorage.clear());await p.reload()
}
