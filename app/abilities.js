// Read only the selected operative's reviewed card and the match snapshot.
function abilitiesOf(a){return abilityTiming[a.d.slug]?.[a.i]||[]}
function hasAbility(a,name){return abilitiesOf(a).some(t=>t[0]===name)}
function abilityName(a,name){
 const t=abilitiesOf(a).find(t=>t[0]===name)
 return t?nameCase(t[lang]):name
}
function abilitySource(a,t){
 if(a.op.selectionOnly)return 'readProfile:'+a.d.slug+':'+a.i
 const back=lang&&t[5]!=null?t[5]:t[2]
 return 'card:'+a.d.slug+':'+(back&&a.op.back?'back':'op')+':'+a.i
}
function unitAt(g,n,i){return combatant(g,n,i)}
function liveTeam(g,n){
 const s=sideAt(g,n)
 return s?s.units.flatMap((u,i)=>u.hp?[unitAt(g,n,i)]:[]):[]
}
const hasOne=(a,...names)=>names.some(t=>hasAbility(a,t))
function immuneAPL(a){return a.tactic(2)||hasOne(a,'Chem-enhanced','Chem-mask','Toxic Blessings','Engendered Focus')}
function aplValue(u){
 const shift=Number(!!u.boost)-Number(!!(u.stun||u.penalty))
 return Math.max(1,Math.min(u.boostCap||99,u.apl+shift))
}
function affectAPL(a,type,cap){
 const u=a.u,before=aplValue(u)
 if(type!=='boost'&&immuneAPL(a))return
 u[type]=true
 if(cap)u.boostCap=cap
 if(!u.spent)u.ap=Math.max(0,Math.min(u.apl+1,u.ap+aplValue(u)-before))
}
function healUnit(a,hp){
 if(!a.u.hp||a.u.frenzy)return 0
 const gain=Math.max(0,Math.min(hp,a.u.max-a.u.hp))
 a.u.hp+=gain
 return gain
}
function afterExpended(g,n,i){
 const a=unitAt(g,n,i),u=a.u,s=a.side
 expireActivation(g,a)
 delete u.boost;delete u.boostCap;delete u.penalty;delete u.actionCounts;delete u.championAP
 if(s.group?.tp===g.tp&&s.group.candidates.includes(i)){delete s.group;return}
 delete s.group
 if(!hasAbility(a,'Group Activation'))return
 const candidates=liveTeam(g,n).filter(b=>!b.u.spent&&b.d.slug===a.d.slug&&(a.is('inquisitorial-agents',1)?b.i===0:a.is('gellerpox-infected')&&a.i>=6?b.i>=6:b.i===a.i)).map(x=>x.index)
 if(candidates.length)s.group={tp:g.tp,candidates}
}
function* readyAbilities(g,side){
 if(!side)return
 const n=side===g?0:1
 const seer=liveTeam(g,n).find(a=>hasAbility(a,'Prescience'))
 if(seer)[side.prescience]=yield rollRequest(seer,abilityName(seer,'Prescience'),3)
 for(const u of side.units){delete u.actionCounts;delete u.championAP}
 delete side.group
}
function recordPloy(g,n,index){
 const side=sideAt(g,n),other=sideAt(g,1-n)
 const repeated=side.pastPloys?.includes(index)
 if(!repeated)(side.pastPloys ||= []).push(index)
 if(!repeated||!other||!liveTeam(g,1-n).some(x=>hasAbility(x,'Scrivener')))return
 if(other.scrivenerTP!==g.tp){other.scrivenerTP=g.tp;other.scrivenerCount=0}
 if(other.scrivenerCount<2){
  other.scrivenerCount++;g.cp[1-n]++;g.lastPlay=playerName(1-n)+' · '+tr('Scrivener','书记员')+' +1 CP'
 }
}
function upkeepDue(u){
 return !!(u.hp&&!u.spent&&!u.poisonTick&&(u.poison||u.terror||u.fragments||u.venom))
}
function* upkeep(a){
 if(!upkeepDue(a.u))return 0
 const u=a.u
 const hits=Number(!!u.venom)+Number(!!u.terror)+(u.fragments||0)
 let dmg=Number(!!u.poison)
 if(hits){
  const values=yield rollRequest(a,tr('Activation damage','激活伤害'),3,hits)
  dmg+=values.reduce((sum,v)=>sum+v,0)
 }
 u.poisonTick=true;loseWounds(a,dmg)
 return dmg
}
function unitBadges(a,g){
 const u=a.u,txt=statusNames(g,a)
 if(u.terror)txt.push(tr('Terrorchem','恐惧毒剂'))
 if(u.venom)txt.push(tr('Ravener poison','掘蟒毒素'))
 if(u.fragments)txt.push(tr('Neutron Fragment × ','中子碎片 × ')+u.fragments)
 if(u.boost||u.penalty)txt.push('APL '+aplValue(u))
 if(u.inspiring)txt.push(tr('Inspiring','激励'))
 if(u.nullRange)txt.push(tr('Null range ','无魂范围 ')+u.nullRange+'″')
 if(u.rescuedTP===g.tp)txt.push(tr('Rescued · no medikit','已救援 · 不可用医疗包'))
 if(u.lastStand)txt.push(tr('Last stand used','已使用濒死保护'))
 if(u.guardUsed)txt.push(tr('Damage prevention used','已使用伤害抵消'))
 if(a.side.group?.tp===g.tp&&a.side.group.candidates.includes(a.index)&&!u.spent)txt.push(tr('Group activation · next','成组激活 · 下一名'))
 return txt
}
function groupNotice(g){
 return [0,1].map(n=>{
  const s=sideAt(g,n)
  if(s?.group?.tp!==g.tp)return ''
  const names=s.group.candidates.filter(i=>s.units[i].hp&&!s.units[i].spent).map(i=>esc(unitAt(g,n,i).title))
  return names.length?'<div class="cue">'+playerName(n)+' · '+tr('Group activation. Activate one of these next.','成组激活。接下来激活其中一名。')+' '+names.join(' / ')+'</div>':''
 }).join('')
}
function phaseHints(g){
 if(g.finished)return ''
 const n=g.side||0,side=activeSide(g),phase=g.flow?.phase??-1
 const filter=[['setup'],['setup'],['ready'],['ready','gambit'],['activate'],['score','end']][phase]||['ready','gambit','score']
 const seen=new Set(),captions=[],links=[]
 for(const a of liveTeam(g,n))for(const t of abilitiesOf(a)){
  if(!filter.some(evt=>t[4].includes(evt))||seen.has(t[0])||t[0]==='Group Activation')continue
  if(t[0]==='Strategic Oversight'&&side.commsTP===g.tp)continue
  seen.add(t[0]);captions.push(nameCase(t[lang]))
  links.push(button(abilitySource(a,t),esc(nameCase(t[lang]))+'<small>'+esc(a.title)+'</small>'+icon('right'),'row'))
 }
 const d=get(side.slug)
 for(const [i,r] of d.rules.entries()){
  if(r.start!=null||!(r.kind===1||r.kind===4&&side.equipment.includes(r.name[0])))continue
  const times=factionTimings[side.slug]?.[i]||[]
  if(times.some(t=>filter.includes(t)))links.push(button('card:'+d.slug+':rule:'+i,label(r)+icon('right'),'row'))
 }
 let notice=groupNotice(g)
 if(side.prescience!=null)notice+='<small>'+tr('Prescience','预知')+' · '+side.prescience+'</small>'
 if(phase===3&&side.slug==='phobos-strike-team'&&side.commsTP!==g.tp){
  const comms=liveTeam(g,n).find(a=>a.i===1)
  if(comms)notice+=playBtn('comms:'+comms.index,tr('Commsman outside enemy control? Roll for CP','通讯兵在敌方控制范围外？检定额外 CP'),'outline')
 }
 return notice+(links.length?'<details class="cue" data-section="timing'+n+'-'+phase+'"><summary>'+icon('book')+tr('Check this phase','本阶段提示')+' · '+links.length+' <small>'+esc(captions.slice(0,2).join(' · '))+'</small></summary>'+links.join('')+'</details>':'')
}
function combatHints(c,events){
 const cues=c.actors.map(a=>{
  const matches=ts=>ts?.some(t=>events.includes(t))
  const names=abilitiesOf(a).filter(t=>matches(t[4])).map(t=>nameCase(t[lang]))
  for(const [i,r] of get(a.side.slug).rules.entries()){
   if(r.start==null&&(r.kind===1||r.kind===4&&a.side.equipment.includes(r.name[0]))&&matches(factionTimings[a.side.slug]?.[i]))names.push(loc(r.name))
  }
  return names.length?'<small>'+playerName(a.n)+' · '+esc([...new Set(names)].join(' / '))+'</small>':''
 }).join('')
 return cues?'<section class="cue">'+tr('Check applicable abilities','请确认相关能力')+cues+'</section>':''
}
function eligiblePatient(a,target){
 if(a.index===target.index||!target.u.hp||target.u.frenzy)return false
 if(a.side.slug==='inquisitorial-agents')return a.d.slug===target.d.slug||a.is('inquisitorial-agents')
 if(a.d.slug!==target.d.slug)return false
 return !(target.is('pathfinders')&&target.i>=10||target.is('brood-brothers',12)||target.is('spectre-squad',11))
}
function rescueOptions(g,b){
 return liveTeam(g,b.n).filter(a=>eligiblePatient(a,b)&&a.u.medicTP!==g.tp&&hasOne(a,'Medic!','Mechanosuture Array','Reanimate'))
}
function* rescue(g,medic,b){
 let hp=medic.is('elucidian-starstriders')?3:1
 if(medic.is('phobos-strike-team'))[hp]=yield rollRequest(medic,tr('Rescue','救援')+' · '+b.title,3)
 medic.u.medicTP=g.tp;b.u.rescuedTP=g.tp;b.u.hp=hp
 if(!medic.is('battleclade')){affectAPL(medic,'penalty');affectAPL(b,'penalty')}
 return hp
}
function survival(a){
 return !a.u.lastStand&&hasOne(a,'Grizzled Veteran','Miracle')
}
function rawRescue(g,i){
 const n=g.side||0,next=cloneRoster(g),a=unitAt(next,n,i)
 if(survival(a)){
  a.u.lastStand=true;a.u.hp=1;next.lastPlay=a.title+' · 1 HP';recordExchange(next);return true
 }
 const options=rescueOptions(next,a)
 if(!options.length)return false
 popup(tr('Before incapacitation','残废之前')+' · '+esc(a.title),'<div class="resolve">'+rescueText(options[0])+
 options.map(m=>button('ability:rescue:'+i+':'+m.index,esc(m.title),'outline primary')).join('')+button('ability:out:'+i,tr('No rescue · remove','不救援 · 移除'),'outline')+'</div>')
 return true
}
function rescueText(m){
 const reach=m.is('canoptek-circle')?tr('Visible within 6″ or both inside the matrix.','6″ 内可见或双方都在矩阵内。'):tr('Visible within 3″.','3″ 内可见。')
 return '<p>'+reach+tr(' Both must be outside enemy control. Confirm the medic is not a target of this shot. A rescue can grant a free Dash after this action.',' 双方均须在敌方控制范围外，且医疗兵不能是本次射击的目标。救援后按卡片规则可免费冲刺。')+'</p>'
}
