// Weapon-granting equipment. The index points at its source card in the team booklet.
// Optional shared limit is either a battle count or 'turn'.
const grantedWeapons={
 'phobos-strike-team':[[17,'Combat blade','战斗刀',5,3,'3/4']],
 'hearthkyn-salvagers':[[12,'Plasma knife','等离子刀',3,4,'3/5','Lethal 5+','致命 5+']],
 wyrmblade:[[14,'Blasting charge','爆破炸药',4,4,'3/5','Range 4", Blast 1", Saturate','范围 4″、爆炸 1″、集中','turn'],[15,'Cult knife','教派匕首',3,4,'3/4']],
 mandrakes:[[17,'Bone dart','骨镖',4,3,'2/4','Range 6", Rending, Silent','范围 6″、撕裂、无声','turn']],
 'death-korps':[[16,'Hand axe','手斧',3,4,'3/4']],
 'hernkyn-yaegris':[[13,'Plasma knife','等离子刀',3,4,'3/5','Lethal 5+','致命 5+']],
 'inquisitorial-agents':[[23,'Combat dagger','战斗匕首',3,4,'3/4']],
 legionaries:[[21,'Malefic blade','邪恶之刃',5,3,'3/4']],
 'scout-squad':[[16,'Combat blade','战斗刀',3,3,'4/5']],
 kasrkin:[[20,'Combat dagger','战斗匕首',3,4,'3/4']],
 'brood-brothers':[[15,'Cult knife','教派匕首',3,4,'3/4']],
 kommandos:[[11,'Choppa','砍刀',3,3,'4/5'],[12,'Dynamite','炸药',5,4,'4/5','Range 4", Blast 1", Heavy (Reposition only), Saturate','范围 4″、爆炸 1″、重型（仅限转移）、集中',1],[13,'Harpoon','鱼叉',4,4,'4/5','Range 8", Lethal 5+, Stun','范围 8″、致命 5+、震慑','turn']],
 'tempestus-aquilons':[[14,'Tempestus dagger','暴风匕首',3,4,'3/4']],
 'spectre-squad':[[16,'Sniper overwatch','狙击警戒',4,3,'3/3','Devastating 2, Heavy (Dash only), Saturate, Silent','毁灭 2、重型（仅限冲刺）、集中、无声','turn']],
 'plague-marines':[[13,'Blight grenade','枯萎手雷',4,4,'2/4','Range 6", Blast 2", Saturate, Severe, Poison*','范围 6″、爆炸 2″、集中、严重、中毒*',2]]
}
function addGearWeapons(g,a){
 const {side,is,i,op}=a,name=op.name[0]
 const permitted=!(is('kommandos')&&[1,7].includes(i)||is('wyrmblade')&&!name.includes('NEOPHYTE')||is('brood-brothers')&&i>10||is('tempestus-aquilons')&&/SENTRY/.test(name))
 const extra=permitted?[...grantedWeapons[side.slug]||[]]:[]
 if(hasOne(a,'Grenadier','Grenadier Specialist')){
  if(is('plague-marines')){extra.length=0;extra.push([null,'Blight grenade','枯萎手雷',4,3,'2/4','Range 6", Blast 2", Saturate, Severe, Poison*, Toxic*','范围 6″、爆炸 2″、集中、严重、中毒*、剧毒*','free'])}
  else extra.push([null,'Frag grenade','破片手雷',4,3,'2/4','Range 6", Blast 2", Saturate','范围 6″、爆炸 2″、集中','free'])
  extra.push([null,'Krak grenade','破甲手雷',4,3,'4/5','Range 6", Piercing 1, Saturate','范围 6″、穿刺 1、集中','free'])
 }else if(side.equipment.includes('u7')){
  const krak=side.roster.variants?.u7||0
  extra.push([null,'Frag grenade','破片手雷',4,4,'2/4','Range 6", Blast 2", Saturate','范围 6″、爆炸 2″、集中',2-krak],
   [null,'Krak grenade','破甲手雷',4,4,'4/5','Range 6", Piercing 1, Saturate','范围 6″、穿刺 1、集中',krak])
 }
 for(const [card,en,zh,atk,hit,dmg,wr='-',cn='-',limit] of extra){
  if(card!=null&&!side.equipment.includes(get(side.slug).rules[card].name[0]))continue
  if(card!=null&&a.weapons.some(j=>a.op.wp[0][j][0].toLowerCase()===en.toLowerCase()))continue
  const key=en+(limit==='turn'?g.tp:'')
  if(limit!=null&&limit!=='free'&&(side.uses?.[key]||0)>=(limit==='turn'?1:limit))continue
  const row=[String(atk+Number(card===23&&name.includes('SISTER OF SILENCE'))),hit+'+',dmg]
  const j=a.op.wp[0].length
  a.op={...a.op,wp:[[...a.op.wp[0],[en,...row,wr]],[...a.op.wp[1],[zh,...row,cn]]]}
  a.weapons.push(j);a.extra[j]={melee:limit==null,key:limit&&limit!=='free'?key:null}
 }
}
function weaponUse(a,j){
 spendShots(a,j)
 const extra=a.extra[j],row=a.op.wp[0][j]
 if(extra?.key){
  a.side.uses ||= {}
  a.side.uses[extra.key]=(a.side.uses[extra.key]||0)+1
 }else if(/Limited \d/i.test(row[4])){
  a.u.uses ||= {}
  const key=row[0].split(' (')[0]
  a.u.uses[key]=(a.u.uses[key]||0)+1
 }
}

// Combat uses the English rows even when localized weapon names are displayed.
const d6=()=>Math.floor(Math.random()*6)+1
const d3=()=>Math.ceil(d6()/2)
function combatant(g,n,index){
 const side=sideAt(g,n),u=side.units[index],row=side.roster.rows[index],d=get(row.from||side.slug),i=row.i
 const op=d.ops[i],tactic=id=>side.slug==='angels-of-death'&&side.roster.tactics?.includes(id)
 const is=(slug,id)=>d.slug===slug&&(id==null||id===i)
 const weapons=weaponRows(d,i,row.k,0).filter(j=>{
  const w=op.wp[0][j],limit=w[4].match(/Limited (\d+)/i)
  return !limit||(u.uses?.[w[0].split(' (')[0]]||0)<+limit[1]
 })
 const extra={},melee=j=>extra[j]?.melee??(weaponTypes[d.slug][i][j]==='M')
 const title=String(index+1).padStart(2,'0')+' '+nameCase(loc(op.name))
 const a={game:g,n,index,u,side,row,d,i,op,is,tactic,weapons,melee,title,extra}
 if(side.equipment.length||hasOne(a,'Grenadier','Grenadier Specialist'))addGearWeapons(g,a)
 return a
}
function situational(a,b,fight,ret,w){
 const defs=[]
 const add=(key,en,zh)=>defs.push([key,tr(en,zh)])
 const ploy=(key,slug,i)=>{if(a.is(slug))defs.push([key,nameCase(loc(a.d.rules[i].name))])}
 if(fight){
  if(!b.tactic(7)&&!hasAbility(b,'Brawler'))add('assist','Assisted (+1 Hit)','协助（命中 +1）')
  ploy('sting','vespid-stingwings',9)
  ploy('method','hierotek-circle',9)
  if(a.is('hierotek-circle')&&!ret)add('short','Moved ≤ Move this activation','本次激活移动未超过移动属性')
  if(a.is('murderwing',1))add('challenge','Challenged foe · Severe','受挑战目标 · 严重')
  if(b.is('fellgor-ravagers',5))add('whip','Whip Control applies','鞭索控制生效')
 }else{
  add('obscured','Obscured target','目标被遮挡')
  if(a.tactic(6)&&/bolt/i.test(w[0]))add('sharp','Sharpshooter · stationary','神射手 · 未移动')
  if(a.is('scout-squad',1)||a.is('hunter-clade',6))add('stationary','Before moving or counteracting','移动前或反应中')
  if(a.is('vespid-stingwings')){add('moved','Moved or used FLY','已移动或飞行');ploy('air','vespid-stingwings',8);add('drone','Aerial Guidance in range','空中引导范围内')}
  if(a.is('legionaries')&&!a.row.trait)add('close','Within 6″','6″ 内')
  if(b.is('hierotek-circle'))add('chrono','Target protected by Chronometron','目标受时钟装置保护')
  if(b.is('sanctifiers'))add('salvation','Salvationist aura applies','救赎者光环生效')
  if(b.is('gellerpox-infected')&&b.i<4&&b.side.equipment.includes('PLAGUE BELLOWS'))add('bellows','Plague Bellows · beyond 6″','瘟疫风箱 · 超过 6″')
 }
 if(a.is('plague-marines'))add('lumbering','Lumbering Death · moved ≤3″ or retaliating','蹒跚死神 · 移动未超过 3″ 或反击')
 if(a.is('canoptek-circle'))add('matrix','Inside Obelisk Node Matrix','位于方尖碑节点矩阵内')
 if(a.is('hearthkyn-salvagers'))add('free','Free action ignores injury','免费行动无视受创')
 if(a.is('blades-of-khaine')&&a.i<2)add('defence','Defence Tactics · Balanced','防御战术 · 平衡')
 if(a.is('tempestus-aquilons')&&!ret&&!b.u.spent)ploy('momentum','tempestus-aquilons',7)
 if(a.is('celestian-insidiants')&&a.u.hp<a.u.max)ploy('suffering','celestian-insidiants',10)
 if(a.is('nemesis-claw')&&b.u.hp<b.u.max)ploy('hunt','nemesis-claw',6)
 if(b.is('inquisitorial-agents'))add('sanctify','Target within Sanctification','目标在圣化范围内')
 if(b.is('celestian-insidiants'))add('nullAura','Attacker in Null range','攻击者在无魂范围内')
 if(b.is('hierotek-circle'))add('nightmare','Attacker in Nightmare Shroud','攻击者受梦魇笼罩影响')
 if(b.is('chaos-cult'))add('nullAura','Sickening Aura applies','恶心光环生效')
 if(b.is('sanctifiers'))add('sermon','Target benefits from Sermon','目标受布道影响')
 if(b.is('celestian-insidiants')){add('inspiring','Target is Inspiring','目标具有激励');if(fight)add('holy','Holy Resilience active','神圣强韧生效')}
 if(b.is('gellerpox-infected')&&fight&&b.i<6)add('rust','Rust Emanations active','锈蚀散发生效')
 if(b.is('novitiates'))add('faith','Defenders of the Faith · contesting','信仰守护者 · 争夺中')
 if(a.is('phobos-strike-team')||a.is('angels-of-death'))ploy('fear',a.d.slug,8)
 extraConditions(a,b,fight,ret,w,add)
 return defs
}
function attackSpec(a,b,j,f={},ret=false){
 const [name,atk,hit,damage,wr]=a.op.wp[0][j],melee=a.melee(j)
 const s={j,melee,atk:+atk,hit:parseInt(hit),damage:damage.split('/').map(Number),wr,notes:[],lethal:6,flags:f}
 const note=(en,zh)=>s.notes.push(tr(en,zh))
 const has=k=>wr.toLowerCase().includes(k.toLowerCase())
 const value=k=>+(wr.match(new RegExp(k+' +(\\d+)','i'))?.[1]||0)
 for(const k of ['balanced','ceaseless','relentless','saturate','brutal','punishing','rending','severe','shock','stun','hot'])s[k]=has(k)
 s.lethal=value('Lethal')||6;s.dev=value('Devastating');s.pierce=value('Piercing');s.pc=value('Piercing Crits');s.accurate=value('Accurate')
 const accurate=x=>s.accurate=s.accurate?2:x
 if((a.u.hp*2<a.u.max||a.u.frenzy)&&!f.free&&!f.fear&&!f.boosted&&!hasAbility(a,'Chem-mask')||a.u.mindburn||f.nullAura||melee&&ret&&hasAbility(b,'Banshee Mask')){s.hit++;note('Injury or Hit penalty','受创或命中惩罚')}
 if(f.chrono&&!melee||f.whip&&melee)s.atk=Math.max(1,s.atk-1)
 if(f.sanctify&&s.atk>2)s.atk--
 if(f.assist&&melee&&!b.tactic(7)&&!hasAbility(b,'Brawler'))s.hit--
 if(a.is('legionaries')){
  const mark=a.row.trait||0
  if(mark===1&&melee||mark===4&&!melee)s.severe=true
  if(!mark&&(melee||f.close))s.ceaseless=true
 }
 if(melee){
  if(a.tactic(0))s.rending=true
  if(a.is('battleclade')&&a.side.equipment.includes('ELECTROMANTIC CAPACITORS')){s.shock=true;if(ret)s.severe=true}
  if(f.sting&&/claws/i.test(name)){s.hit--;s.lethal=Math.min(s.lethal,5);s.shock=true}
  if(f.method)accurate(ret||f.short?2:1)
 }else{
  if(a.tactic(7))s.saturate=true
  if(f.sharp){accurate(1);s.severe=true}
  if(f.stationary&&!a.extra[j]&&a.is('scout-squad',1)){if(s.ceaseless)s.relentless=true;else s.ceaseless=true}
  if(f.stationary&&!a.extra[j]&&hasAbility(a,'Targeting Protocol')||f.drone)s.lethal=Math.min(s.lethal,5)
  if(f.drone)s.saturate=true
  if(f.moved&&/neutron/i.test(name))s.pierce=Math.max(1,s.pierce)
  if(f.air&&f.moved)s.balanced=true
  if(a.is('pathfinders')&&!/fusion grenade/i.test(name)&&b.u.lights){
   s.balanced=s.saturate=true
   if(b.u.lights>=2&&s.hit>3)s.hit--
   note('Markerlights × '+b.u.lights,'标记光 × '+b.u.lights)
  }
  s.obscured=f.obscured&&!(a.is('pathfinders')&&b.u.lights>=3&&!/fusion grenade/i.test(name))
 }
 if(f.lumbering)s.ceaseless=true
 if(a.is('warpcoven')){
  if(!melee&&/inferno boltgun|inferno bolt pistol|autopistol/i.test(name)&&a.side.equipment.includes('ENSORCELLED ROUNDS'))s.dev=Math.max(s.dev,1)
  if(melee&&a.i>=3&&a.i<=5&&a.side.equipment.includes('DAEMONMAW WEAPONS')){s.atk++;if(ret)accurate(1)}
 }
 if(a.is('hernkyn-yaegris')&&!a.extra[j]&&/plasma knife/i.test(name)&&a.side.equipment.includes('PLASMA KNIVES'))s.balanced=true
 if(f.matrix&&!a.extra[j])accurate(1)
 if(f.suffering||f.defence)s.balanced=true
 if(f.momentum||f.challenge)s.severe=true
 if(a.is('plague-marines')&&has('Toxic')&&b.u.poison)s.damage=s.damage.map(v=>v+1)
 modifyAttack(a,b,s,name,j,ret,accurate)
 s.hit=Math.min(6,Math.max(2,s.hit))
 s.wrecka=a.is('wrecka-krew')?a.side.wrecka||0:null
 s.canSpend=s.wrecka!=null&&a.i!==1
 s.crit=f.nightmare||s.sixOnly||s.obscured?6:s.lethal
 s.retain=Math.min(s.accurate,s.atk)
 return s
}
function defenceSpec(b,atk,crit,cover){
 const notes=[],piercing=pierceAgainst(b,crit,Math.max(atk.pierce,crit?atk.pc:0),notes),size=Math.max(0,3-piercing)
 let hit=parseInt(b.op.stats[0][2])
 if(b.is('exaction-squad',0)&&protects(b,/assault shield/i)||b.is('ratlings',2)&&protects(b,/slabshield/i))hit=3
 if(b.is('warpcoven',9)&&protects(b,/shield/i))hit=4
 if(b.is('wrecka-krew')&&b.i!==1&&b.side.equipment.includes('EXTRA ARMOUR')){hit--;notes.push(tr('Extra Armour','附加装甲'))}
 if(atk.flags.salvation)hit--
 const hardy=b.tactic(5)||b.is('plague-marines',6)
 if(hardy)notes.push(tr('Critical saves on 5+','5+ 关键豁免'))
 if(piercing)notes.push(tr('Piercing ','穿刺 ')+piercing)
 if(atk.saturate)cover=0
 if(triggered(b.game,b,'gong')){hit--;notes.push(abilityName(b,'GONG KNELL'))}
 return {save:true,fate:!!triggered(b.game,b,'fate'),atk:size,hit:Math.max(2,hit),crit:hardy?5:6,retain:Math.min(size,cover===2||cover===4?2:cover?1:0),coverCrit:cover>=3&&size>0,flags:{bellows:atk.flags.bellows,suit:b.side.slug==='inquisitorial-agents'&&!b.is('inquisitorial-agents',1)&&b.side.equipment.includes('ARMOURED BODYSUITS')&&hit===5},notes}
}
function retained(spec,faces,spend=0){
 let normal=spec.retain-Number(!!spec.coverCrit),crit=spec.coverCrit?1:0,fail=0,bellows=spec.flags.bellows,suit=spec.flags.suit
 for(const v of faces){
  if(v===4&&suit){normal++;suit=false;continue}
  if(v===3&&bellows===true&&v<spec.hit){normal++;bellows=false;continue}
  if(v===3&&spec.flags.rust||v<spec.hit){fail++;continue}
  if(v>=spec.crit&&!spec.obscured)crit++
  else normal++
 }
 if(spec.save)return {normal,crit,fail}
 const points=spec.wrecka==null?null:Math.min(6,spec.wrecka+faces.filter(x=>x===6).length)
 const maxSpend=spec.canSpend?Math.min(points,2,fail):0
 spend=Math.min(spend,maxSpend)
 fail-=spend;normal+=spend
 if(spec.obscured){if(fail)fail--;else normal=Math.max(0,normal-1)}
 if(crit){
  if(spec.punishing&&fail){fail--;normal++}
  if(spec.rending&&normal&&!spec.sixOnly&&!spec.flags.nightmare){normal--;crit++}
 }else if(normal&&spec.severe&&!spec.sixOnly&&!spec.obscured&&!spec.flags.nightmare){normal--;crit++}
 return {normal,crit,fail,points:points==null?null:spec.wrecka===6?6-spend:Math.min(6,spec.wrecka+faces.filter(x=>x===6).length-spend),maxSpend}
}
function rerollOptions(spec,faces,used){
 if(spec.save&&!spec.fate||spec.flags.nightmare)return []
 const options=[]
 const unrolled=faces.map((v,i)=>i).filter(i=>!used.indices.includes(i))
 if(spec.fate)return unrolled.map(i=>['fate',[i]])
 const eligible=unrolled.filter(i=>faces[i]<spec.hit||faces[i]===3&&spec.flags.rust)
 if(eligible.length&&spec.relentless&&!used.relentless)options.push(['relentless',eligible])
 if(spec.ceaseless&&!used.ceaseless)for(const v of new Set(eligible.map(i=>faces[i])))options.push(['ceaseless',eligible.filter(i=>faces[i]===v)])
 for(const k of ['balanced','hunt'])if((spec[k]||spec.flags[k])&&!used[k])for(const i of eligible)options.push([k,[i]])
 return options
}
function clearCombatTokens(u){
 for(const key of ['effects','poison','venom','fragments','terror','poisonTick','mindburn','boost','boostCap','penalty','stun','lights'])delete u[key]
}
function loseWounds(a,value){
 const u=a.u
 if(!u.hp||!value)return
 u.hp=Math.max(0,u.hp-value)
 if(!u.hp){
  if(survival(a)){u.hp=1;u.lastStand=true}
  else if(a.is('fellgor-ravagers')&&!u.frenzy){
   u.hp=1;u.frenzy=u.engage=u.countOut=true;u.strikes=0
  }else{
   u.spent=true;u.ap=0;clearCombatTokens(u)
  }
 }
}
function* readyEffects(g,side){
 if(side?.slug!=='hierotek-circle')return
 for(const [i,u] of side.units.entries())if(u.hp&&u.hp<u.max){
  const [v]=yield rollRequest(unitAt(g,side===g?0:1,i),tr('Living Metal','活体金属')+' · D3 + 1',3)
  const gain=Math.min(v+1,u.max-u.hp)
  u.hp+=gain;u.healed={turn:g.tp,gain}
 }
}
function combatDamage(...args){runDice(damageSteps(...args))}
function* damageSteps(c,k,kind,raw,next){
 const {actors,spec,log}=c,a=actors[k],b=actors[1-k],u=b.u,s=spec[k],f=s.flags
 if(!u.hp||!raw||c.stop)return next()
 let dmg=raw
 function* checkRoll(min){
  const [roll]=yield rollRequest(b,tr('Damage prevention','抵消伤害')+' · '+dmg+' HP · '+min+'+');log.push('D6 → '+roll+' ('+min+'+)');return roll>=min
 }
 if(kind!=='dev'){
  if(dmg>=4&&(f.sermon||f.holy&&(f.inspiring||u.inspiring)&&s.melee||b.is('raveners',5))||dmg>=3&&b.is('hand-of-the-archon',5))dmg--
  if(kind==='normal'&&dmg>=3&&(dmg>=4&&c.melee&&hasAbility(b,'Brawler')||b.is('blooded',10)||b.is('death-korps',9)||b.is('brood-brothers',9)||b.is('fellgor-ravagers',8)&&(yield* checkRoll(5))||b.is('legionaries')&&b.row.trait===2&&(yield* checkRoll(5))))dmg--
  if(f.faith&&!s.halved&&dmg>2){dmg=Math.max(2,Math.ceil(dmg/2));s.halved=true}
 }
 if(dmg>=3&&(b.is('plague-marines')||b.is('gellerpox-infected')&&b.i<=4)&&(yield* checkRoll(4)))dmg--
 if(dmg>=3&&(hasOne(b,'Zealous Dedication','Unnatural Regeneration')||b.is('inquisitorial-agents',9))&&(yield* checkRoll(5)))dmg--
 if(f.relic&&b.is('celestian-insidiants')&&b.side.equipment.includes(b.d.rules[18].name[0])&&b.side.ignoreTP!==c.g.tp&&(b.side.ignored||0)<2&&((yield* checkRoll(6))||f.inspiring&&(yield* checkRoll(6)))){
  b.side.ignoreTP=c.g.tp;b.side.ignored=(b.side.ignored||0)+1;dmg=0
 }
 log.push(esc(b.title)+' −'+dmg+(raw!==dmg?' ('+raw+' → '+dmg+')':''))
 if(!dmg)return next()
 if(!u.frenzy&&u.hp<=dmg&&(survival(b)||!c.melee&&rescueOptions(c.g,b).length)){
  return tryRescue(c,b,saved=>{
   if(saved){hitAbilities(c,k,kind);next()}else runDice(applyDamage())
  })
 }
 yield* applyDamage()
 function* applyDamage(){
 const eligible=!u.countOut
 if(u.frenzy){
  if(kind==='crit'||kind==='normal'&&(s.melee?++u.strikes:++c.frenzyHits)>=2)loseWounds(b,u.hp)
 }else{
  loseWounds(b,dmg)
  if(u.frenzy)c.stop=true
 }
 if(eligible&&(!u.hp||u.frenzy)){scoreTarget(c,k);if(!u.frenzy)yield* onKill(c,k)}
 if(!u.hp)return lastStrike(c,1-k,next)
 hitAbilities(c,k,kind)
 if(kind!=='dev'&&a.is('plague-marines')&&/Poison/i.test(s.wr)&&!b.is('plague-marines'))u.poison=true
 if(kind==='crit'&&/Mindburn/i.test(s.wr))u.mindburn=true
 next()
 }
}
