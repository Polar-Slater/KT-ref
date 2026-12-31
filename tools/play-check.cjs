const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await p.setViewportSize({width:1340,height:960})
 const result=await p.evaluate(()=>{
  let profiles=0,weapons=0
  for(const d of teams){
   const g=makeBattle(d,{...newRoster(),rows:d.ops.map((o,i)=>({i,k:0}))},[])
   addOpponent(g,{slug:d.slug,roster:g.roster,equipment:[]})
   for(const [i,o] of d.ops.entries()){
    const a=combatant(g,0,i),b=combatant(g,1,i)
    if(weaponTypes[d.slug][i].length!==o.wp[0].length)throw Error(d.slug+i)
    for(const [j,w] of o.wp[0].entries()){
     const s=attackSpec(a,b,j)
     if(!s.atk||!s.hit||!s.crit||!defenceSpec(b,s,true,1).hit)throw Error(d.slug+i+' '+w)
     situational(a,b,s.melee,0,w);weapons++
    }
    profiles++
   }
  }
  const g=makeBattle(get('angels-of-death'),{...exampleRoster('angels-of-death'),tactics:[0,5]},[])
  addOpponent(g,{slug:'battleclade',roster:exampleRoster('battleclade'),equipment:['ELECTROMANTIC CAPACITORS']})
  const a=combatant(g,0,0),b=combatant(g,1,0)
  const s=attackSpec(b,a,b.weapons.find(b.melee),{},true)
  if(!s.shock||!s.severe||defenceSpec(a,s,false,0).crit!==5)throw Error('battleclade or hardy')
  const test={flags:{},hit:3,crit:6,retain:0,severe:true,punishing:true,rending:true,wrecka:null}
  const r=retained(test,[1,2,3,4])
  if(r.crit!==1||r.normal!==1||r.fail!==2)throw Error('Severe')
  const f=makeBattle(get('fellgor-ravagers'),exampleRoster('fellgor-ravagers'),[])
  const x=combatant(f,0,0);loseWounds(x,99)
  if(!x.u.countOut||!x.u.frenzy||!x.u.hp)throw Error('Frenzy')
  for(const [slug,entries] of Object.entries(grantedWeapons)){
   const d=get(slug),gear=entries.map(([i])=>d.rules[i].name[0])
   const g=makeBattle(d,exampleRoster(slug),gear)
   const all=g.units.map((_,i)=>combatant(g,0,i))
   for(const [,name] of entries)if(!all.some(a=>a.weapons.some(j=>a.op.wp[0][j][0].toLowerCase()===name.toLowerCase())))throw Error('Equipment '+slug+' '+name)
  }
  const match=makeBattle(get('kommandos'),exampleRoster('kommandos'),['u7','DYNAMITE'])
  addOpponent(match,{slug:match.slug,roster:match.roster,equipment:match.equipment})
  const bomb=a=>a.weapons.find(j=>a.op.wp[0][j][0]==='Dynamite')
  const user=combatant(match,0,0)
  weaponUse(user,bomb(user))
  if(bomb(combatant(match,0,0))!=null||bomb(combatant(match,1,0))==null)throw Error('shared limits')
  beginSequence(match);match.tp=2;match.flow.tac=[4,0]
  const ev=objectiveTurn(match);ev.sides[0].target0=true
  const c={g:match,actors:[user,combatant(match,1,0)]}
  scoreTarget(c,0);scoreTarget(c,0)
  if(match.flow.scores[0][1][1]!==1)throw Error('Targeted for Elimination')
  return {profiles,weapons}
 })
 console.log('Combat profiles',result)
 await click('tab:5');await click('example')
 const save=async name=>{await click('lib:new:home');await p.fill('#rosterName',name);await p.click('#nameForm button')}
 await save('Patrol 1');await click('removeMember:1');await save('巡逻 <2>')
 await click('nav:saved');await shot('library')
 assert.equal(await p.locator('.savedLine').count(),2)
 await p.reload();await click('nav:game')
 const choose=async (id,i)=>{await p.selectOption('#'+id,{index:i});await p.click('#modal [data-do$=":yes"]')}
 await choose('homeList',2)
 await p.selectOption('#opponent','wrecka-krew');await choose('awayList',1)
 await click('game:start')
 const state=()=>p.evaluate(()=>battles[team.slug])
 assert.equal((await state()).units.length,8);assert.equal((await state()).opponent.units.length,7)
 await shot('match')
 await click('play:open:0');await shot('setupFight')
 await click('play:start')
 const faces=async v=>{while(await p.locator('[data-do="play:face:'+v+'"]').count())await click('play:face:'+v)}
 await faces(6)
 await p.click('#modal details summary')
 await click('play:reroll:0')
 assert.equal(await p.evaluate(()=>exchange.g.cp[0]),1)
 assert.equal((await state()).cp[0],2)
 await click('close')
 await click('play:open:0');await click('play:start')
 await faces(6);await click('play:accept');await faces(1);await click('play:accept')
 await shot('attackResult')
 assert.equal((await state()).units[0].ap,2)
 await click('play:apply')
 const g=await state()
 assert.equal(g.opponent.units[0].hp,0);assert.equal(g.units[0].ap,1);assert.equal(g.wrecka,6);assert.equal(g.vp[0],1)
 await click('game:undo');assert.equal((await state()).opponent.units[0].hp,14)
 await click('game:side:1');await click('lang:1')
 await p.setViewportSize({width:360,height:800});await shot('matchZH')
 await click('play:open:0')
 await p.selectOption('[data-combat="weapon"]',{index:1})
 await shot('meleeZH')
 assert(await p.evaluate(()=>modal.scrollWidth<=modal.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth))
 await click('play:start');await faces(6);await click('play:accept')
 await faces(1);await click('play:accept')
 while(await p.locator('[data-do="play:strike:1"]').count())await click('play:strike:1')
 await click('play:apply')
 assert.equal((await state()).units[0].hp,0)
 assert.equal((await state()).vp[1],1)
 await p.reload();await click('nav:game');assert.equal((await state()).vp[1],1)
 await p.evaluate(()=>{
  const g=battles[team.slug];beginSequence(g);g.tp=2;g.flow.phase=5;refreshScore(g);render()
  const e=objectiveTurn(g);e.markers=[1,1,2]
  for(let m=1;m<=9;m++){
   g.flow.mission=m
   const first=[0,2,2,2,2,2,1,1,1,0][m]
   if(critPoints(g,0)!==first)throw Error('crit '+m)
  }
  for(let i=1;i<=12;i++){
   g.flow.tac=[i,i];if(tacPoints(g,0)!==0)throw Error('tac '+i)
  }
  delete g.flow.events;delete g.flow.tac;delete g.flow.mission
 })
 await click('objective:open')
 const set=(key,value)=>p.selectOption('[data-objective="'+key+'"]',String(value))
 await set('mission',1);await set('marker:0',1);await set('marker:1',1);await set('marker:2',2)
 await set('tac:0',3);await set('event:0:scan',8);await set('tac:1',6);await set('event:1:total6',1)
 await shot('objectivesZH')
 assert(await p.evaluate(()=>modal.scrollWidth<=modal.clientWidth+1))
 await click('objective:apply')
 assert.deepEqual((await state()).vp,[4,3])
 await click('objective:open');await click('objective:apply')
 assert.deepEqual((await state()).vp,[4,3])
 await click('game:undo');await click('game:undo');assert.deepEqual((await state()).vp,[0,1])
 console.log('Named snapshots, mirror match, shooting, fighting, both scores, undo and persistence passed')
}
