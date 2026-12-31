// Each ongoing effect remembers its owner, the target and its expiry.
const effectTags={
 'OPTICS':['optic','self','next'],'GONG KNELL':['gong','self','next'],
 'ENERGISE':['bow','self','turn'],'DISTEND DORSAL SAC':['venomBolt','self','use'],
 'GORE-FUEL':['fuel','self','use'],'AUSPEX SCAN':['auspex','self','next'],
 'HUNTER’S SENSES':['hunter','self','next'],
 'SPOT':['spot','enemy','turn'],'TRACK ENEMY':['track','enemy','turn'],
 'MARK':['mark','enemy','turn'],'FAMILIAR’S SOULSIGHT':['soulsight','enemy','replace'],
 'OMNISCANNER':['scanner','enemy','permanent'],'PROTECTED BY FATE':['fate','ally','next'],
 'RAVAGE DESTINY':['ravage','enemy','next'],'ALIGHT':['alight','enemy','next'],
 'WARDING SHIELD':['ward','ally','next']
}
function addToken(g,a,b,key,choice){
 const [id,,until]=effectTags[key]
 if(id==='spot'&&a.is('imperial-navy-breachers'))for(const u of b.side.units)if(u.effects?.spot?.index===a.index)delete u.effects.spot
 if(['soulsight','fate','alight','ravage','ward'].includes(id))for(const u of b.side.units)if(u.effects)delete u.effects[id]
 b.u.effects ||= {}
 b.u.effects[id]={key,n:a.n,index:a.index,turn:g.tp,until,choice}
}
function triggered(g,a,id){
 const e=a.u.effects?.[id]
 if(!g||!e)return false
 const caster=sideAt(g,e.n)?.units[e.index]
 if(e.until==='turn'&&e.turn!==g.tp||e.until==='next'&&!caster?.hp)return false
 return e
}
function activationDue(a,g){
 return !a.u.spent&&a.u.hp&&allUnits(g).some(u=>Object.values(u.effects||{}).some(e=>e.until==='next'&&e.n===a.n&&e.index===a.index&&e.turn<g.tp))
}
function expireActivation(g,a){
 for(const u of allUnits(g))for(const [key,e] of Object.entries(u.effects||{})){
  if(e.until==='next'&&e.n===a.n&&e.index===a.index&&e.turn<g.tp)delete u.effects[key]
 }
}
function startActivation(g,a,done){
 expireActivation(g,a)
 runDice(upkeep(a),loss=>{
  g.lastPlay=a.title+' · '+tr('Activated','已激活')+(loss?' −'+loss+' HP':'')
  done?.()
 })
}
function statusNames(g,a){
 return Object.keys(a.u.effects||{}).flatMap(id=>{
  const e=triggered(g,a,id)
  return e?[abilityName(unitAt(g,e.n,e.index),e.key)]:[]
 })
}
function spendShots(a,j){
 const w=a.op.wp[0][j][0],eff=a.u.effects
 if(!eff)return
 if(/venom bolt/i.test(w))delete eff.venomBolt
 if(/fleshskewer/i.test(w))delete eff.fuel
 if(/accelerator bow/i.test(w))delete eff.bow
}
function tokenRules(a,b,s,name){
 const g=a.game,f=s.flags
 if(!g)return
 const self=id=>triggered(g,a,id),other=id=>triggered(g,b,id)
 const lethal=x=>s.lethal=Math.min(s.lethal,x)
 if(other('alight')||other('scanner'))s.ceaseless=true
 if(self('ravage'))s.ravage=true
 if(self('fuel')&&/fleshskewer/i.test(name))s.severe=true
 if(other('soulsight')&&a.is('wyrmblade',7)&&/bio.dagger/i.test(name))s.brutal=s.balanced=true
 if(s.melee)return
 if(self('bow')&&/accelerator bow/i.test(name))lethal(5)
 if(self('venomBolt')&&/venom bolt/i.test(name)){lethal(5);s.atk++;s.notes.push(tr('Range limit removed','移除射程限制'))}
 if(self('hunter')&&/instigator bolt carbine/i.test(name)){
  if(self('hunter').choice===1)s.severe=true
  else{s.obscured=false;s.saturate=true}
 }
 if(self('optic')&&(!a.is('exaction-squad')||/executioner shotgun/i.test(name))){
  s.obscured=false
  if(a.is('exaction-squad')&&/concealed|stationary/i.test(name)||a.is('ratlings')&&/stationary/i.test(name))lethal(5)
 }
 if(other('soulsight')&&a.is('wyrmblade',6)&&/sniper rifle/i.test(name)){s.saturate=true;s.obscured=false}
 if(f.auspex)s.obscured=false
 if(other('track')||f.spot||f.mark){
  s.notes.push(tr('Seek Light','追踪轻型'))
  if(f.spot||f.mark)s.obscured=false
 }
}
function tokenChoices(a,b,add){
 const g=a.game
 if(!g)return
 if(triggered(g,b,'mark')?.index===a.index)add('mark','Use Mark · Seek Light and ignore obscuring','使用标记 · 追踪轻型并忽略遮挡')
 if(triggered(g,b,'spot'))add('spot','Spot · confirm visibility and range','侦察 · 确认可见与距离')
 if(a.side.units.some(u=>u.hp&&u.effects?.auspex))add('auspex','Target in active Auspex Scan range','目标处于鸟卜扫描范围内')
}
function forcedRerolls(c,s){
 if(!s.ravage||c.faces.length!==c.size)return
 const indices=c.faces.flatMap((v,i)=>v===6&&!c.used.indices.includes(i)?[i]:[])
 if(!indices.length)return
 withDice(rollRequest(c.actors?.[c.k],tr('Ravage Destiny · re-roll sixes','蹂躏命运 · 重掷所有 6 点'),6,indices.length),values=>{
  indices.forEach((j,i)=>c.faces[j]=values[i])
  c.used.indices.push(...indices)
  c.log.push(tr('Ravage Destiny · 6 → ','蹂躏命运 · 6 → ')+values.join(', '))
  if(manualDice)displayPool()
 })
 return manualDice
}
function areaAbility(g,a,t,id){
 const key=t[0],targets=[...liveTeam(g,a.n),...liveTeam(g,1-a.n)].filter(x=>x.u!==a.u)
 const label=key==='FLAIL'?'D3+2':key==='CARVING BLOW'?'2D3':'D3+1'
 const rows=targets.map((x,i)=>'<label class="flag"><input class="areaPick" type="checkbox" value="'+i+'">'+playerName(x.n)+' · '+esc(x.title)+'</label>').join('')
 popup(esc(nameCase(t[lang]))+' · '+t[3]+' AP','<div class="resolve"><strong>'+label+' · '+tr('Select every other visible operative within 2″ in resolution order. Include allies.','按结算顺序勾选 2″ 内所有其他可见特工，包括友军。')+'</strong><small>'+tr('Confirm all action restrictions. Resolve additional reactions at the table.','确认所有行动限制，额外反应需在桌面结算。')+'</small>'+rows+'<button id="resolveArea" class="outline primary" disabled>'+tr('Confirm & roll','确认并掷骰')+'</button></div>')
 let picks=[]
 for(const field of modal.querySelectorAll('.areaPick'))field.onchange=()=>{
  picks=field.checked?[...picks,+field.value]:picks.filter(n=>n!==+field.value)
  $('#resolveArea').disabled=!picks.length
 }
 $('#resolveArea').onclick=()=>runDice(resolveArea())
 function* resolveArea(){
  const log=[]
  a.u.ap-=t[3];a.u.actionCounts ||= {};a.u.actionCounts[key]=1
  for(const i of picks){
   const b=targets[i],[v,second]=yield rollRequest(a,nameCase(t[lang])+' · '+playerName(b.n)+' · '+b.title+' · '+label,3,key==='CARVING BLOW'?2:1)
   const dmg=v+(key==='FLAIL'?2:second??1)
   loseWounds(b,dmg)
   if(key==='FLAIL'&&v===3&&b.n!==a.n&&b.u.hp)b.u.poison=true
   if(b.n!==a.n&&(!b.u.hp||b.u.frenzy))scoreTarget({g,actors:[a,b]},0)
   log.push(esc(b.title)+' −'+dmg+' HP')
  }
  refreshScore(g);g.lastPlay=a.title+' · '+nameCase(t[lang])
  popup(esc(g.lastPlay),'<div class="resolve">'+log.join('<br>')+'<button class="outline primary" id="commitArea">'+tr('Apply result','应用结果')+'</button></div>')
  $('#commitArea').onclick=()=>recordExchange(g)
 }
}
function squeezeCheck(c,done){
 const k=c.spec.findIndex((s,i)=>s?.criticalStrikes&&/Squeeze/i.test(s.wr)&&!s.squeezeDone)
 if(k<0||!c.melee||!c.actors.every(x=>x.u.hp)||c.stop)return done()
 const a=c.actors[k],b=c.actors[1-k],s=c.spec[k];s.squeezeDone=true
 abilityChoice(c,a,abilityName(a,'Squeeze'),tr('Roll off using critical strikes?','按关键出击次数进行对掷？')+' × '+s.criticalStrikes,yes=>runDice(rollOff(yes)))
 function* rollOff(yes){
  if(yes){
   let total=0
   while(total<6&&b.u.hp){
    const reason=abilityName(a,'Squeeze')
    const strikes=yield rollRequest(a,reason,6,s.criticalStrikes)
    const max=Math.max(...strikes),[opp]=yield rollRequest(b,reason+' · '+playerName(a.n)+' '+max)
    const loss=Math.min(6-total,Math.max(0,max-opp))
    c.log.push(esc(abilityName(a,'Squeeze'))+' '+max+' / '+opp+' · −'+loss)
    if(!loss)break
    loseWounds(b,loss);total+=loss
    if(!b.u.hp||b.u.frenzy){scoreTarget(c,k);break}
   }
  }
  squeezeCheck(c,done)
 }
}
const heals={
 MEDIKIT:'2D3','CHIRURGEON’S TOOLS':'2D3','HELIX GAUNTLET':'D3+3','HEALING BALMS':'D3+3','EXPEDIENT REPAIR':'D3+3','SONG OF RENEWAL':'2D3','RECONSTITUTION RITUAL':'2D3','SOUL HEAL':'2D3','HEALING SERUM':'D3+3','NANOSCARAB BEAM':'3D3','ADMINISTER DRUG':'2D3','APOPLECTIC REJUVENATION':'2D3','PUTRESCENT VITALITY':'2D6'
}
const boosts=['INCITE FURY','INTERCEPT COMMUNICATIONS','LISTEN IN','FROM THE EYE ABOVE','WAYFIND','SIGNAL','SOUL CHANNEL','COMMAND','GET IT DUN!','STIRRING RHETORIC','ACCELERATE','BATTLE COMMS','INCENTIVISE','OVERCHARGE','WHIP INTO FRENZY']
const debuffs=['HEINOUS DELUGE','TELEPATHIC OVERLOAD','CRANIAL OVERLOAD','KLOBBER','POISONOUS MIASMA','SHRIEK','TOXIC LUNGE','KNUX SMASH','MARKERLIGHT']
const loneActions=['CONSPIRE','PREMONITION','NULLIFYING RITUAL']
const onceTP=['HEALING BALMS','PREMONITION','CONSPIRE','SPIRITUAL MENTOR','RECONSTITUTION RITUAL']
function targetType(a,key){
 if(effectTags[key])return effectTags[key][1]
 if(['CARVING BLOW','SWEEPING BLOW','FLAIL'].includes(key))return 'area'
 if(heals[key])return 'heal'
 if(boosts.includes(key)||key==='SPIRITUAL MENTOR')return 'help'
 if(debuffs.includes(key)||key==='SYSTEM JAM'&&a.is('pathfinders'))return 'enemy'
 if(loneActions.includes(key))return 'self'
 return 'manual'
}
function canSelect(a,b,key,g){
 if(!b.u.hp)return false
 if(effectTags[key])return true
 if(targetType(a,key)==='enemy')return key!=='MARKERLIGHT'||(b.u.lights||0)<5
 if(heals[key]){
  if(b.u.hp>=b.u.max||b.u.frenzy)return false
  if(b.u.rescuedTP===g.tp&&hasOne(a,'Medic!','Mechanosuture Array','Reanimate'))return false
  if(a.is('pathfinders')&&b.i>=10||a.is('spectre-squad')&&b.i===11||a.is('brood-brothers')&&b.i===12)return false
  if(a.row.from&&b.d.slug!==a.d.slug)return false
  return true
 }
 if(key==='SPIRITUAL MENTOR')return !b.u.inspiring
 if(a.index===b.index||b.u.boost)return false
 if(key==='WHIP INTO FRENZY')return b.i!==0
 if(key==='INCITE FURY')return ![0,7].includes(b.i)
 if(key==='WAYFIND')return ![3,5].includes(b.i)
 if(key==='LISTEN IN')return b.i!==1
 if(key==='ACCELERATE')return b.i>=6
 if(key==='GET IT DUN!')return b.i!==1
 if(key==='COMMAND')return b.i!==6
 if(key==='OVERCHARGE')return b.i!==0
 if(key==='INCENTIVISE')return ![0,3,6].includes(b.i)
 if(key==='SIGNAL'){
  if(a.row.from&&b.d.slug!==a.d.slug)return false
  if(a.is('blooded')&&b.i===8||a.is('brood-brothers')&&b.i>=11||a.is('spectre-squad',10)&&b.i===11)return false
 }
 return true
}
function spendable(g,a,t){
 const key=t[0],u=a.u
 return u.hp&&!u.spent&&(!u.frenzy||key==='SWEEPING BLOW'||key==='BREACH')&&u.ap>=t[3]&&
  (u.engage||targetType(a,key)!=='area')&&(!onceTP.includes(key)||u.lastTP?.[key]!==g.tp)&&
  (key!=='PREMONITION'||a.side.prescience>0)&&(key!=='NULLIFYING RITUAL'||(u.nullRange||1)<5)&&
  (key!=='SYSTEM JAM'||!a.is('pathfinders')||u.engage)&&
  (u.actionCounts?.[key]||0)<(['BATTLE COMMS','NETWORK OVERRIDE'].includes(key)?2:1)
}
function effectLabel(a,key){
 if(effectTags[key])return tr('Track effect','记录效果')
 if(targetType(a,key)==='area')return tr('Area damage','范围伤害')
 if(heals[key])return tr('Restore ','恢复 ')+heals[key]+' HP'
 if(boosts.includes(key))return '+1 APL'
 if(['CONSPIRE','PREMONITION'].includes(key))return '+1 CP'
 if(key==='SPIRITUAL MENTOR')return tr('Inspiring','激励')
 if(key==='NULLIFYING RITUAL')return tr('Null range +1″','无魂范围 +1″')
 if(key==='MARKERLIGHT')return tr('Markerlight token','标记光')
 if(key==='POISONOUS MIASMA')return tr('Poison or −3 HP','中毒或 −3 HP')
 if(key==='SHRIEK'||key==='KLOBBER')return '−D3 HP · −1 APL'
 if(key==='TOXIC LUNGE')return tr('D3+2 damage & poison','D3+2 伤害和中毒')
 if(key==='KNUX SMASH')return '−(D3+1) HP'
 if(targetType(a,key)==='enemy')return '−1 APL'
 return tr('Track AP only','仅记录 AP')
}
function actionCue(a,key){
 if(key==='GORE-FUEL')return tr('Confirm your Gore Tank has fuel and decrease it manually.','确认血槽非空并手动减少储量。')
 if(key==='RAVAGE DESTINY')return tr('Re-roll sixes automatically. Count −1 APL for marker control only.','自动重掷六点。判定标记控制权时请手动将 APL 减一。')
 if(['SOUL HEAL','RECONSTITUTION RITUAL','APOPLECTIC REJUVENATION','ACCELERATE','SOUL CHANNEL','COMMAND','GET IT DUN!'].includes(key))return tr('Visible within 6″.','6″ 内可见。')
 if(key==='PUTRESCENT VITALITY'||key==='ADMINISTER DRUG')return tr('Visible within 3″.','3″ 内可见。')
 if(key==='NANOSCARAB BEAM')return tr('Visible within 6″ or both in the matrix.','6″ 内可见，或双方均在矩阵内。')
 if(key==='SONG OF RENEWAL')return tr('Select one visible ally or heal all allies.','选择一名可见友军，或治疗全体友军。')
 if(heals[key])return tr('Within control range.','在控制范围内。')
 if(key==='MARKERLIGHT'||key==='TELEPATHIC OVERLOAD'||key==='HEINOUS DELUGE')return tr('Confirm a valid target.','请确认目标合法。')
 return ''
}
function abilitySheet(g,a){
 const tags=abilitiesOf(a),rows=tags.map((t,id)=>{
  const isAction=t[4].includes('action'),key=t[0],available=spendable(g,a,t)
  const use=isAction?button('ability:pick:'+a.index+':'+id,available?tr('Use','使用'):tr('Check','查看'),'outline'+(available?' primary':'')):''
  return '<div class="savedLine"><div>'+button(abilitySource(a,t),esc(nameCase(t[lang]))+icon('right'),'text')+
   (isAction?'<small>'+t[3]+' AP · '+effectLabel(a,key)+'</small>':'')+'</div>'+use+'</div>'
 }).join('')
 const rules=get(a.side.slug)
 popup(esc(a.title)+' · '+a.u.ap+' AP','<div class="abilityList">'+rows+actionLinks(a.d,a.i)+
  reviewedProfile(a.d,a.i)+rules.rules.map((r,i)=>r.start==null&&(r.kind===1||r.kind===4&&a.side.equipment.includes(r.name[0]))?button('card:'+rules.slug+':rule:'+i,label(r)+icon('right'),'row'):'').join('')+'</div>')
}
function pickAbility(g,a,t,id){
 const key=t[0],kind=targetType(a,key),n=kind==='enemy'?1-a.n:a.n,allowed=spendable(g,a,t)
 if(allowed&&(activationDue(a,g)||upkeepDue(a.u))){
  popup(esc(a.title),'<div class="resolve">'+tr('Resolve activation effects before using an action.','使用行动前请先结算激活效果。')+button('ability:start:'+a.index,tr('Start activation · resolve tokens','开始激活 · 结算标记'),'outline primary')+'</div>');return
 }
 if(allowed&&kind==='area')return areaAbility(g,a,t,id)
 const candidates=['self','manual'].includes(kind)?[a]:liveTeam(g,n).filter(x=>canSelect(a,x,key,g))
 const cmd='ability:do:'+a.index+':'+id+':'
 let list=candidates.map(x=>button(cmd+x.index,['self','manual'].includes(kind)?tr('Confirm use','确认使用'):esc(x.title)+' · '+x.u.hp+'/'+x.u.max+' HP','outline')).join('')
 if(key==='HUNTER’S SENSES')list=button(cmd+'1',tr('Severe','严重'),'outline')+button(cmd+'2',tr('Saturate & ignore obscuring','集中并忽略遮挡'),'outline')
 if(key==='SONG OF RENEWAL'&&candidates.length)list+=button(cmd+'all',tr('Everyone · D3 each','全体 · 各 D3'),'outline')
 popup(esc(nameCase(t[lang]))+' · '+t[3]+' AP','<div class="resolve">'+button(abilitySource(a,t),tr('Read card','查看原卡')+icon('right'),'text')+
  '<strong>'+effectLabel(a,key)+'</strong><small>'+actionCue(a,key)+' '+tr('Confirm all range, order, control and action restrictions on the card. Movement and any unlisted effects are resolved on the table.','请确认原卡上的距离、命令、控制及行动限制。移动和未列出的效果在桌面结算。')+'</small>'+
  (allowed?list||tr('No eligible target.','没有符合条件的目标。'):tr('Unavailable. Check AP, usage, order and resources.','无法使用。请检查 AP、次数、命令与资源。'))+button('ability:list:'+a.index,tr('Back','返回'),'text')+'</div>')
}
function* useAbility(g,a,t,to){
 if(!spendable(g,a,t))return
 const key=t[0],kind=targetType(a,key),n=kind==='enemy'?1-a.n:a.n
 const targets=to==='all'?liveTeam(g,n).filter(x=>canSelect(a,x,key,g)):kind==='self'?[a]:[unitAt(g,n,+to)]
 if(!targets.length||!['manual','self'].includes(kind)&&!targets.every(b=>canSelect(a,b,key,g)))return
 const u=a.u
 u.ap-=t[3];u.lastTP ||= {};u.lastTP[key]=g.tp;u.actionCounts ||= {};u.actionCounts[key]=(u.actionCounts[key]||0)+1
 const log=[a.title+' · '+nameCase(t[lang])]
 for(const b of targets){
  const v=b.u,old=v.hp,reason=nameCase(t[lang])+' · '+b.title
  if(effectTags[key]){addToken(g,a,b,key,+to);log.push(b.title);continue}
  if(heals[key]){
   let hp
   if(to==='all')[hp]=yield rollRequest(a,reason,3)
   else if(key==='PUTRESCENT VITALITY'){const [x,y]=yield rollRequest(a,reason,6,2);log.push('2D6 → '+x+' + '+y);hp=x+y===7?7:Math.max(x,y)}
   else if(key==='APOPLECTIC REJUVENATION'&&v.meleeKill)hp=6
   else{
    const formula=heals[key],values=yield rollRequest(a,reason+' · '+formula,3,formula==='3D3'?3:formula==='D3+3'?1:2)
    hp=values.reduce((sum,v)=>sum+v,formula==='D3+3'?3:0)
   }
   log.push(b.title+' +'+healUnit(b,hp)+' HP')
  }else if(boosts.includes(key)){
   affectAPL(b,'boost',['BATTLE COMMS','STIRRING RHETORIC'].includes(key)?3:null);log.push(b.title+' · APL '+aplValue(v))
  }else if(key==='SPIRITUAL MENTOR'){v.inspiring=true;log.push(b.title)}
  else if(key==='MARKERLIGHT'){v.lights=Math.min(5,(v.lights||0)+(hasAbility(a,'High-intensity Markerlight')?2:1));log.push(b.title+' × '+v.lights)}
  else if(key==='NULLIFYING RITUAL'){u.nullRange=(u.nullRange||1)+1;log.push(u.nullRange+'″')}
  else if(['PREMONITION','CONSPIRE'].includes(key)){if(key==='PREMONITION')a.side.prescience--;g.cp[a.n]++;log.push('+1 CP')}
  else if(kind==='enemy'){
   if(key==='POISONOUS MIASMA'){if(v.poison)loseWounds(b,3);else v.poison=true}
   else if(key==='TOXIC LUNGE'){const [h]=yield rollRequest(a,reason,3);loseWounds(b,h+2);if(v.hp)v.venom=true}
   else if(key==='KNUX SMASH'){const [h]=yield rollRequest(a,reason,3);loseWounds(b,h+1);if(h===3&&v.hp)affectAPL(b,'penalty')}
   else{
    if(['KLOBBER','SHRIEK'].includes(key)){const [h]=yield rollRequest(a,reason,3);loseWounds(b,h)}
    if(v.hp)affectAPL(b,'penalty')
   }
   if(!b.u.hp||b.u.frenzy)scoreTarget({g,actors:[a,b]},0)
   log.push(b.title+' '+old+' → '+v.hp+' HP')
  }
 }
 g.lastPlay=log.join(' · ')
 recordExchange(g)
}
function abilityAction(cmd){
 if(!cmd.startsWith('ability:'))return false
 const [,act,i,id,to]=cmd.split(':'),g=cloneRoster(battles[team.slug]),a=unitAt(g,g.side||0,+i)
 if(g.finished)return true
 if(act==='start'){startActivation(g,a,()=>recordExchange(g))}
 if(act==='list')abilitySheet(g,a)
 if(act==='pick')pickAbility(g,a,abilitiesOf(a)[id],id)
 if(act==='do')runDice(useAbility(g,a,abilitiesOf(a)[id],to))
 if(act==='rescue'||act==='out'){
  const finish=()=>{g.lastPlay=a.title+' · '+a.u.hp+' HP';recordExchange(g)}
  if(act==='out'){loseWounds(a,a.u.hp);finish()}
  else runDice(rescue(g,unitAt(g,a.n,+id),a),finish)
 }
 if(act==='upkeep'){
  runDice(upkeep(a),loss=>{g.lastPlay=a.title+' −'+loss+' HP';recordExchange(g)})
 }
 return true
}
