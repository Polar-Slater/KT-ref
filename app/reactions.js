// Decisions are continuations on the unsaved combat copy. A decline never rolls again.
function askCombat(c,x,title,body,choices,next){
 c.answer=next
 fightModal('<section class="cue"><strong>'+playerName(x.n)+' · '+esc(title)+'</strong><p>'+body+'</p></section>'+
 choices.map((s,i)=>playBtn('answer:'+i,esc(s),i?'outline':'outline primary')).join(''))
}
function abilityChoice(c,x,title,body,next){
 askCombat(c,x,title,body,[tr('Use ability','使用能力'),tr('Pass','跳过')],v=>next(v===0))
}
function openingAttack(c){
 const [a,b]=c.actors
 const key=hasAbility(a,'Mandiblasters')?'Mandiblasters':hasAbility(a,'Digital Lasers')?'Digital Lasers':''
 if(!c.melee||!key)return startPool(0)
 const loss=key==='Mandiblasters'?2:1
 abilityChoice(c,a,abilityName(a,key),tr('Deal damage before rolling?','掷骰前造成伤害？')+' −'+loss+' HP',yes=>{
  if(yes){loseWounds(b,loss);c.log.push(esc(abilityName(a,key))+' −'+loss)}
  if(!b.u.hp||b.u.frenzy&&!c.beganFrenzy){scoreTarget(c,0);return finishExchange()}
  startPool(0)
 })
}
function guardRule(c,b,kind){
 if(kind!=='normal')return
 if(!b.u.guardUsed){
  const key=['Weavefield Crest','Iron Halo','Impending Apotheosis'].find(k=>hasAbility(b,k))||(b.is('elucidian-starstriders',5)?'Hardy':'')
  if(key)return [abilityName(b,key),'battle']
 }
 if(b.u.guardTP===c.g.tp)return
 if(b.is('nemesis-claw',0)&&b.side.prescience)return [tr('Portent · 1 Prescience','预兆 · 1 预知点'),'prescience']
 if(b.is('pathfinders',12))return [abilityName(b,'Shield Generator'),'turn']
 if(c.melee){
  const key=['Bruiser','Weathered','Devoted'].find(k=>hasAbility(b,k))
  if(key)return [abilityName(b,key),'turn']
 }
}
function resolveHits(c,k,hits,next){
 if(!hits.length||c.stop||!c.actors[1-k].u.hp)return next()
 const [kind,dmg]=hits.shift(),b=c.actors[1-k]
 const again=()=>resolveHits(c,k,hits,next)
 const apply=()=>combatDamage(c,k,kind,dmg,again)
 if(kind==='normal'&&dmg>0&&triggered(c.g,b,'ward')){
  delete b.u.effects.ward
  c.log.push(tr('Warding Shield · 0 damage','守护护盾 · 0 伤害'));return again()
 }
 const guard=guardRule(c,b,kind)
 if(guard&&dmg>0){
  const [title,limit]=guard
  return abilityChoice(c,b,title,tr('Ignore this normal hit?','抵消本次普通伤害？')+' '+dmg+' HP · '+(limit==='battle'?tr('Once per battle','每场一次'):tr('Once per turning point','每转折点一次')),yes=>{
   if(!yes)return apply()
   if(limit==='battle')b.u.guardUsed=true
   else b.u.guardTP=c.g.tp
   if(limit==='prescience')b.side.prescience--
   c.log.push(esc(title)+' · 0 HP');again()
  })
 }
 if(kind==='crit'&&(b.is('farstalker-kinband',2)||b.is('gellerpox-infected',4))&&dmg!==c.spec[k].damage[0]){
  return abilityChoice(c,b,abilityName(b,b.i===4?'Gellercaust Masks':'Hardy'),tr('Use normal damage instead?','改为普通伤害？')+' '+dmg+' → '+c.spec[k].damage[0],yes=>yes?combatDamage(c,k,'normal',c.spec[k].damage[0],again):apply())
 }
 apply()
}
function tryRescue(c,b,finish){
 if(survival(b)){
  b.u.hp=1;b.u.lastStand=true;c.stop=true
  c.log.push(esc(abilityName(b,b.is('wolf-scouts')?'Grizzled Veteran':'Miracle'))+' · 1 HP')
  return finish(true)
 }
 const candidates=c.melee?[]:rescueOptions(c.g,b).filter(m=>!c.declinedMedics?.includes(m.index))
 if(!candidates.length)return finish(false)
 askCombat(c,b,tr('Prevent incapacitation?','阻止残废？'),rescueText(candidates[0]),[
  ...candidates.map(m=>m.title+' · '+(m.is('phobos-strike-team')?'D3':m.is('elucidian-starstriders')?3:1)+' HP'),
  tr('Out of range or ineligible','超出范围或不符合条件'),tr('Eligible · decline rescue','符合条件 · 放弃救援')],idx=>{
   const m=candidates[idx]
   if(m){
    return runDice(rescue(c.g,m,b),()=>{
     c.stop=true
     c.log.push(esc(m.title)+' → '+esc(b.title)+' · '+b.u.hp+' HP · '+tr('Check free Dash','检查免费冲刺'))
     finish(true)
    })
   }
   if(idx>candidates.length)for(const med of candidates)if(hasAbility(med,'Medic!'))med.u.medicTP=c.g.tp
   finish(false)
  })
}
function lastStrike(c,k,next){
 const b=c.actors[k],pool=c.pools[k],spec=c.spec[k]
 if(!c.melee||!pool||!spec||!c.actors[1-k].u.hp||!(pool.normal||pool.crit))return next()
 const key=['Frenzied Attack','Irrepressible Hardiness','Irrepressible Purpose','Brawler','Bruiser'].find(t=>hasAbility(b,t))||(b.is('elucidian-starstriders',2)?'Zealot':'')
 if(!key)return next()
 const kinds=['normal','crit'].filter(t=>pool[t])
 askCombat(c,b,abilityName(b,key),tr('Strike with one unresolved success before removal?','移除前使用一枚未结算的成功骰出击？'),[
  ...kinds.map(t=>t==='crit'?tr('Critical','关键')+' −'+spec.damage[1]:tr('Normal','普通')+' −'+spec.damage[0]),
  tr('Pass','跳过')
 ],i=>{
  const kind=kinds[i]
  if(!kind)return next()
  pool[kind]--;c.log.push(esc(abilityName(b,key)))
  resolveHits(c,k,[[kind,spec.damage[Number(kind==='crit')]]],next)
 })
}
function* onKill(c,k){
 const a=c.actors[k],s=c.spec[k],u=a.u
 if(!u.hp)return
 if(c.melee)u.meleeKill=true
 if(a.is('legionaries',0)&&!k&&!u.championAP&&!u.spent&&!c.guard){
  u.championAP=true;u.ap=Math.min(u.apl+1,u.ap+1);c.log.push(esc(abilityName(a,'In the Eyes of the Gods'))+' +1 AP')
 }
 if(a.is('goremongers',5)&&/great chainaxe/i.test(a.op.wp[0][s.j][0])&&u.skullTP!==c.g.tp){
  u.skullTP=c.g.tp;c.g.cp[a.n]++;c.log.push(esc(abilityName(a,'Claim Skull'))+' +1 CP')
 }
 if(!c.melee)return
 let amount=0
 const skull=/Headtaker/i.test(s.wr)
 if(skull||a.is('legionaries',1)||a.is('blooded',2)){
  [amount]=yield rollRequest(a,skull?abilityName(a,'Headtaker'):tr('Healing after a kill','击杀后治疗'),3)
  if(!skull&&a.is('legionaries',1))amount++
 }
 if(skull){
  u.skulls=(u.skulls||0)+amount
  c.log.push(esc(abilityName(a,'Headtaker'))+' +'+amount)
 }
 if(amount)c.log.push(esc(a.title)+' +'+healUnit(a,amount)+' HP')
}
function hitAbilities(c,k,kind){
 const a=c.actors[k],b=c.actors[1-k],s=c.spec[k]
 if(!b.u.hp)return
 if(/Terrorchem/i.test(s.wr)&&kind!=='normal')b.u.terror=true
 if(a.is('raveners')&&kind==='crit'&&/Poison/i.test(s.wr))b.u.venom=true
 if(kind!=='dev'&&!s.fragment&&/Neutron Fragment/i.test(s.wr)){s.fragment=true;b.u.fragments=(b.u.fragments||0)+1}
}
function extraConditions(a,b,fight,ret,w,add){
 if(!fight)tokenChoices(a,b,add)
 if(!fight&&a.is('vespid-stingwings',6)&&/neutron blaster/i.test(w[0]))add('instinct','No Communion spent · Accurate 1','未消耗交流点 · 精准 1')
 if(!fight&&a.is('warpcoven',5))add('slow','No Charge or Reposition, or counteracting','未冲锋或转移，或反应中')
 if(!fight&&a.is('hernkyn-yaegris',3)&&/Bipod/i.test(w[4]))add('slow','Stationary or counteracting · Bipod','未移动或反应中 · 两脚架')
 if(!fight&&a.is('tempestus-aquilons',4)&&b.u.engage&&/long.las/i.test(w[0]))add('vantage','On Vantage ≥2″ above target','位于制高点且高出目标至少 2″')
 if(fight&&a.is('mandrakes',5))add('shadow','Within Shadow · +1 critical damage','位于阴影内 · 关键伤害 +1')
 if(a.is('wolf-scouts',4))add('storm','Wholly inside Storm · Severe','完全在风暴中 · 严重')
 if(a.is('raveners',4)&&b.u.hp===b.u.max)add('fled','Enemy fell back this turn','敌人本转折点后撤过')
 if(a.is('murderwing',5))add('boosted','Boosted during activation · ignore injury','本次激活已推进 · 忽略受创')
 if(a.is('celestian-insidiants',7)&&!a.u.inspiring)add('inspired','Inspiring · +1 critical damage','激励 · 关键伤害 +1')
 if(fight&&!ret&&a.is('goremongers',6))add('roof','Rooftop Stalker conditions met','符合屋顶猎手条件')
 if(!fight&&a.is('hunter-clade')&&hasAbility(a,'Targeting Protocol')&&a.i!==6)add('stationary','Before moving or counteracting','移动前或反应中')
 if(b.is('celestian-insidiants')&&b.side.equipment.includes('SAINTLY RELICS'))add('relic','Use Saintly Relics against incoming damage','使用圣物抵挡伤害')
}
function modifyAttack(a,b,s,name,j,ret,accurate){
 const f=s.flags,wounded=b.u.hp<b.u.max,injured=b.u.frenzy||b.u.hp*2<b.u.max
 const note=(x,k)=>s.notes.push(abilityName(x,k))
 const lethal=v=>s.lethal=Math.min(v,s.lethal)
 if(hasAbility(b,'Armoured Up')){s.sixOnly=true;note(b,'Armoured Up')}
 if(a.is('nemesis-claw',4)&&wounded&&s.melee&&!ret&&/lightning claws/i.test(name)){lethal(4);note(a,'Appetite for Cruelty')}
 if(a.is('nemesis-claw',7)&&(injured||b.u.max<=7)){lethal(5);note(a,'Cruel Tormenter')}
 if(a.is('farstalker-kinband',2)&&wounded){lethal(5);if(injured)s.rending=true;note(a,'Cold-blooded')}
 if(a.is('raveners',4)&&(wounded||f.fled)){lethal(5);note(a,'Instinctive Behaviour')}
 if(wounded&&/Feast/i.test(s.wr)){s.atk++;lethal(5);note(a,'Feast')}
 if(wounded&&a.is('inquisitorial-agents',7)){s.relentless=true;note(a,'Cruel')}
 if(wounded&&a.is('elucidian-starstriders',0)){if(s.balanced){s.balanced=false;s.ceaseless=true}else s.balanced=true;note(a,'Merciless')}
 tokenRules(a,b,s,name)
 if(!s.melee&&hasAbility(b,'Camo Cloak')&&!b.is('blooded'))s.saturate=false
 if(f.instinct)accurate(1)
 if(f.slow)s.ceaseless=true
 if(f.vantage||f.storm)s.severe=true
 if(f.roof)s.relentless=true
 if(f.shadow&&/glimmersteel blade/i.test(name)||a.is('celestian-insidiants',7)&&(f.inspired||a.u.inspiring)&&!a.extra[j])s.damage[1]++
 if(a.u.skulls&&/skullcleaver/i.test(name))s.damage[1]=Math.min(8,s.damage[1]+a.u.skulls)
 if(s.melee&&ret&&hasAbility(b,'Banshee Mask'))note(b,'Banshee Mask')
 if(a.is('exaction-squad',4)||s.melee&&a.is('exaction-squad',9)||!s.melee&&a.is('inquisitorial-agents',8)||a.is('deathwatch',2)&&/xenophase blade/i.test(name)||a.is('pathfinders',5)&&/marksman rail rifle/i.test(name)||a.is('exodite-dragon-masters',1)&&/fangs/i.test(name))s.hit=Math.min(s.hit,parseInt(a.op.wp[0][j][2]))
 if(immuneAPL(b))s.stun=false
 if(hasOne(b,'Chem-mask','Chem-enhanced','Toxic Blessings'))s.shock=false
}
function coverChoice(a){return a.tactic(3)||hasOne(a,'Wasteland Stalker','Camo Cloak')}
function protects(a,pattern){return a.weapons.some(j=>pattern.test(a.op.wp[0][j][0]))}
function pierceAgainst(b,crit,pierce,notes){
 if(!pierce)return 0
 if(hasOne(b,'Daemonic','Rapid Reflexes','Disruption Field','Shield Generator')){notes.push(tr('Ignores Piercing','无视穿刺'));return 0}
 if(hasAbility(b,'Storm Shield')||!crit&&hasAbility(b,'Scaleshield')){notes.push(tr('Piercing reduced','穿刺降低'));return pierce-1}
 return pierce
}
function doubleBlock(a,s){
 return /(?:Shield|Tangle)\*/i.test(s.wr)||a.is('ratlings',2)&&protects(a,/brute shield/i)
}
function retaliationOrder(c){
 const a=c.actors[1],p=c.pools[1],other=c.pools[0]
 if(hasAbility(a,'Vicious Reflexes'))return meleeTurn(1)
 if(hasOne(a,'Bladed Stance','Adaptive Swordsmanship')&&(p.crit&&other.crit+other.normal||!c.spec[0].brutal&&p.normal&&other.normal)){
  return abilityChoice(c,a,tr('Block first','先行格挡'),tr('Spend one success on a block before the attacker resolves dice?','攻击者结算骰子前使用一次成功进行格挡？'),yes=>{
   c.firstBlock=yes;meleeTurn(yes?1:0)
  })
 }
 meleeTurn(0)
}
function meleeResolution(c,act,v,extra){
 const k=c.k,other=1-k,enemy=c.pools[other],s=c.spec[k],a=c.actors[k],b=c.actors[other],kind=v?'crit':'normal'
 c.pools[k][kind]--
 const finish=()=>{
  if(!v&&b.is('brood-brothers',4)&&a.u.hp){loseWounds(a,1);c.log.push(esc(abilityName(b,'Counterattack'))+' −1 HP')}
  const next=c.firstBlock?0:other
  c.firstBlock=false
  meleeTurn(next)
 }
 if(act==='strike'){
  if(v)s.criticalStrikes=(s.criticalStrikes||0)+1
  return resolveHits(c,k,[[kind,s.damage[v]]],()=>{
   if(v&&s.shock&&!s.shocked&&!b.tactic(2)){
    s.shocked=true
    if(enemy.normal)enemy.normal--
    else if(enemy.crit)enemy.crit--
   }
   finish()
  })
 }
 enemy[+extra?'crit':'normal']--
 if(v&&/Riposte/i.test(s.wr))return abilityChoice(c,a,abilityName(a,'Riposte'),tr('Deal critical damage?','造成关键伤害？'),yes=>yes?resolveHits(c,k,[['crit',s.damage[1]]],finish):finish())
 if(doubleBlock(a,s)&&(enemy.normal||v&&enemy.crit)){
  const keys=['normal','crit'].filter((key,i)=>enemy[key]&&(!i||v))
  return askCombat(c,a,tr('Second block','第二次格挡'),tr('Choose another success to cancel.','再选择一枚成功骰抵消。'),[...keys.map(key=>key==='crit'?tr('Critical','关键'):tr('Normal','普通')),tr('Pass','跳过')],i=>{if(keys[i])enemy[keys[i]]--;finish()})
 }
 finish()
}
