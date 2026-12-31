const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await p.setViewportSize({width:390,height:844})
 const audit=await p.evaluate(()=>{
  const results={teams:0,profiles:0,abilities:0,actions:0,assisted:0}
  for(const d of teams){
   const slug=d.slug,rs={...newRoster(),rows:d.ops.map((_,i)=>({i,k:0}))}
   const g=makeBattle(d,rs,[])
   addOpponent(g,{slug,roster:rs,equipment:[]});beginSequence(g)
   results.teams++
   for(const n of [0,1]){
    g.side=n;lang=n
    for(let phase=0;phase<6;phase++){
     g.flow.phase=phase
     if(phaseHints(g).includes('undefined'))throw Error(slug+' phase '+phase)
    }
    for(const a of liveTeam(g,n)){
     const tags=abilitiesOf(a)
     if(n===0){results.profiles++;results.abilities+=tags.length}
     if(abilityTiming[slug].length!==d.ops.length)throw Error(slug)
     for(const [j,t] of tags.entries()){
      if(!t[lang]||!abilitySource(a,t))throw Error(slug+t[0])
      if(t[4].includes('action')){
       if(!n){results.actions++;if(targetType(a,t[0])!=='manual')results.assisted++}
       pickAbility(g,a,t,j)
       if(modal.innerHTML.includes('undefined'))throw Error(slug+' '+t[0])
      }
     }
    }
   }
  }
  modal.close()
  return results
 })
 console.log('Ability timing index',audit)
 assert.equal(audit.teams,50);assert.equal(audit.profiles,469)
 const match=(home,away,n=0)=>p.evaluate(([h,b,n])=>{
  team=get(h);idx=0;page='game';lang=n
  const g=battles[h]=makeBattle(team,exampleRoster(h),[])
  addOpponent(g,{slug:b,roster:exampleRoster(b),equipment:[]})
  battleHistory[h]=[]
  beginSequence(g);g.flow.phase=4;render()
 },[home,away,n])
 const state=()=>p.evaluate(()=>battles[team.slug])
 const hit=async (side,dmg)=>{
  await p.evaluate(([side,dmg])=>{
   const live=battles[team.slug];live.side=side;render()
   prepareExchange(cloneRoster(live),0,undefined,0)
   const c=exchange
   resolveHits(c,0,[['normal',dmg]],finishExchange)
  },[side,dmg])
 }
 await match('angels-of-death','death-korps')
 await hit(0,30)
 await shot('medicPrompt')
 await click('play:answer:0');await click('play:apply')
 let g=await state()
 assert.equal(g.opponent.units[0].hp,1)
 assert.equal(g.opponent.units[6].medicTP,1)
 assert.equal(g.opponent.units[6].ap,1)
 assert.equal(g.vp[0],0)
 await click('game:undo');assert.equal((await state()).opponent.units[6].medicTP,undefined)
 await hit(1,4);await shot('haloPrompt');await click('play:answer:1');await click('play:apply')
 g=await state()
 assert.equal(g.units[0].hp,g.units[0].max-4);assert(!g.units[0].guardUsed)
 await hit(1,4);await click('play:answer:0');await click('play:apply')
 assert.equal((await state()).units[0].hp,g.units[0].hp)
 await hit(1,2);await click('play:apply')
 assert.equal((await state()).units[0].hp,g.units[0].hp-2)
 await match('kasrkin','nemesis-claw',1)
 await click('game:hp:0:-1')
 await click('ability:list:1');await shot('abilitiesZH')
 await p.locator('#modal [data-do^="ability:pick:"]').first().click()
 await shot('healZH')
 await p.locator('#modal [data-do^="ability:do:"]').first().click()
 g=await state();assert.equal(g.units[0].hp,g.units[0].max);assert.equal(g.units[1].ap,g.units[1].apl)
 await click('ability:list:9')
 await p.locator('#modal [data-do^="ability:pick:"]').first().click()
 await p.locator('#modal [data-do^="ability:do:"]').first().click()
 g=await state();assert.equal(g.units[0].ap,3);assert.equal(g.units[9].ap,1)
 await click('game:ready:0');assert(!(await state()).units[0].boost)
 await match('death-korps','phobos-strike-team',1)
 await click('game:ready:10');await shot('groupZH')
 assert((await state()).group.candidates.includes(11))
 await click('game:ready:11');assert(!(await state()).group)
 await hit(0,40);await click('play:answer:0');await click('play:apply')
 g=await state();assert(g.opponent.units[0].hp>=1&&g.opponent.units[0].hp<=3)
 await match('wolf-scouts','angels-of-death')
 await p.evaluate(()=>{
  const g=battles[team.slug],x=unitAt(g,0,1)
  loseWounds(x,99)
  if(x.u.hp!==1||!x.u.lastStand)throw Error('Grizzled Veteran')
  loseWounds(x,99)
  if(x.u.hp)throw Error('Grizzled Veteran repeated')
  const grenadier=unitAt(g,1,1)
  if(!grenadier.op.wp[0].some(w=>w[0]==='Krak grenade'&&w[2]==='3+'))throw Error('grenades')
 })
 await match('warpcoven','battleclade')
 await p.evaluate(()=>{
  const g=battles[team.slug],a=unitAt(g,0,0),b=unitAt(g,1,0)
  addToken(g,a,b,'RAVAGE DESTINY')
  addToken(g,a,a,'PROTECTED BY FATE')
  addToken(g,b,a,'OMNISCANNER')
  const attack=attackSpec(b,a,b.weapons[0]),save=defenceSpec(a,attack,false,0)
  if(!attack.ceaseless||!attack.ravage||!save.fate)throw Error('Token modifiers')
  const c={faces:[6,1,6],size:3,used:{indices:[]},log:[]}
  forcedRerolls(c,attack);forcedRerolls(c,attack)
  if(c.used.indices.join()!=='0,2'||c.log.length!==1)throw Error('Reroll sixes only once')
  if(rerollOptions(save,[1,6],{indices:[0]})[0][0]!=='fate')throw Error('Defence reroll')
  g.tp++
  if(!activationDue(a,g)||activationDue(b,g))throw Error('Expiry owner')
  startActivation(g,a)
  if(triggered(g,b,'ravage')||triggered(g,a,'fate')||!triggered(g,a,'scanner'))throw Error('Effect expiry')
  addToken(g,a,a,'WARDING SHIELD')
  const hp=a.u.hp
  resolveHits({actors:[b,a],spec:[attack],log:[],g},0,[['normal',2]],()=>{})
  if(a.u.hp!==hp||triggered(g,a,'ward'))throw Error('Warding Shield')
 })
 await match('kasrkin','murderwing')
 await p.evaluate(()=>{
  const g=cloneRoster(battles[team.slug]),a=unitAt(g,0,0)
  g.opponent.roster.rows[0]={i:2,k:0}
  const j=a.weapons.find(k=>a.melee(k))
  prepareExchange(g,0,j,0)
  const c=exchange
  c.pools=[{normal:0,crit:0},{normal:0,crit:1}]
  resolveHits(c,0,[['crit',99]],finishExchange)
 })
 await click('play:answer:0');await click('play:apply')
 g=await state()
 assert.equal(g.opponent.units[0].hp,0);assert(g.units[0].hp<g.units[0].max)
 console.log('Sustained effects, forced rerolls, first hit shield and last strikes passed')
 console.log('Rescue timers, both sides, guards, 0 AP healing, Signal, group activation, grenades and survival passed')
}
