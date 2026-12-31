// A strategy declared here persists on its own side until the next turning point.
const automaticPloys={
 'angels-of-death':{8:'fear'},'phobos-strike-team':{8:'fear'},
 'vespid-stingwings':{8:'air',9:'sting'},'hierotek-circle':{9:'method'},
 'nemesis-claw':{6:'hunt'},'tempestus-aquilons':{7:'momentum'},
 'gellerpox-infected':{11:'rust'},'celestian-insidiants':{10:'suffering',11:'holy'},
 novitiates:{5:'faith'},'chaos-cult':{13:'nullAura'},'plague-marines':{5:'lumbering'}
}
function appliedPloys(g,s){
 return s.ployTurn===g.tp?s.inPlay||[]:[]
}
function playPloys(g){
 const side=activeSide(g),d=get(side.slug),n=g.side||0,active=appliedPloys(g,side)
 const rows=d.rules.map((r,i)=>{
  if(r.kind!==2||r.start!=null)return ''
  const key=automaticPloys[side.slug]?.[i]
  const used=active.includes(i),zero=side.roster.ploys?.includes(r.name[0])&&!side.usedFree?.includes(i)
  const cost=zero?0:1
  const note=key?tr('Combat modifier','战斗修正'):tr('Manual effect','手动效果')
  return '<div class="savedLine"><div>'+button('card:'+d.slug+':rule:'+i,label(r)+icon('right'),'text')+'<small>'+note+'</small></div>'+
   (used?'<b class="orange">'+tr('Active','已生效')+'</b>':(g.cp[n]>=cost?playBtn('ploy:'+i+':'+cost,cost+' CP'):'')+(cost?playBtn('ploy:'+i+':0',tr('Free','免费')):''))+'</div>'
 }).join('')
 popup(title(d.title)+' · '+sections()[2]+' · '+g.cp[n]+' CP','<p>'+tr('Activate once for this turning point. Choose Free only if a rule waives the cost. Check conditional effects during combat.','本转折点启用一次。仅在规则免除费用时选择免费。战斗时确认有条件的效果。')+'</p>'+rows)
}
function activatePloy(g,i,cost){
 const next=cloneRoster(g),n=next.side||0,s=activeSide(next)
 if(cost>next.cp[n]||appliedPloys(next,s).includes(i))return
 s.inPlay=[...appliedPloys(next,s),i];s.ployTurn=next.tp
 if(!cost&&s.roster.ploys?.includes(get(s.slug).rules[i].name[0]))(s.usedFree ||= []).push(i)
 next.cp[n]-=cost;recordPloy(next,n,i)
 recordExchange(next)
}
function activeFlags(g,a,b,melee,ret){
 const f={}
 for(const i of appliedPloys(g,a.side)){
  const id=automaticPloys[a.side.slug]?.[i]
  if(id==='momentum'&&!ret&&!b.u.spent||id==='hunt'&&b.u.hp<b.u.max||id==='suffering'&&a.u.hp<a.u.max||id==='lumbering'&&ret||['air','sting','method','fear'].includes(id))f[id]=true
 }
 for(const i of appliedPloys(g,b.side)){
  const id=automaticPloys[b.side.slug]?.[i]
  if(id==='rust'&&melee&&b.i<6||id==='holy'&&melee)f[id]=true
 }
 return f
}

// A pending exchange is a copy. Closing without Apply cannot affect either side.
let exchange
function recordExchange(next){
 const slug=team.slug,history=battleHistory[slug] ||= []
 history.push(battles[slug])
 if(history.length>20)history.shift()
 refreshScore(next)
 battles[slug]=next
 localStorage.setItem('fieldguide.games.v1',JSON.stringify(battles))
 modal.close();exchange=null;render()
}
function gameEffects(g,u,i){
 const side=activeSide(g),a=combatant(g,g.side||0,i),flags=unitBadges(a,g)
 const link=(cmd,t)=>button('play:'+cmd+':'+i,t,'text')
 if(u.poison)flags.push(tr('Poison','中毒'))
 if(u.mindburn)flags.push(tr('Mindburn','心灵灼烧'))
 if(u.stun)flags.push(tr('Stun · −1 APL','震慑 · APL −1'))
 if(u.lights)flags.push(tr('Markerlights × ','标记光 × ')+u.lights)
 if(u.frenzy&&u.hp)flags.push(tr('Frenzy · injured','狂暴 · 受创'))
 if(u.healed?.turn===g.tp)flags.push(tr('Living Metal +','活体金属 +')+u.healed.gain)
 let buttons=''
 if(!g.finished){
  if(u.hp&&g.opponent&&sideAt(g,1-g.side).units.some(v=>v.hp)&&a.weapons.length)buttons+=link('open',icon('target')+tr('Attack','攻击'))
  if(activationDue(a,g))buttons+=button('ability:start:'+i,tr('Start activation · resolve tokens','开始激活 · 结算标记'),'text')
  else if(upkeepDue(u))buttons+=button('ability:upkeep:'+i,tr('Activate · resolve damage','激活 · 结算伤害'),'text')
  if(u.hp)buttons+=button('ability:list:'+i,icon('book')+tr('Abilities','能力'),'text')
  if(u.hp&&g.opponent&&sideAt(g,1-g.side).slug==='pathfinders')buttons+=link('lights',tr('Markerlight','标记光'))
  if(a.is('hierotek-circle')&&!u.hp&&!u.reanimated&&side.reviveTP!==g.tp&&u.tryTP!==g.tp&&(!g.flow||g.flow.phase===3))buttons+=link('revive',tr('Reanimate','重生'))
  if(a.is('hierotek-circle',2)&&u.hp&&!u.spent&&u.ap&&side.repairTP!==g.tp)buttons+=link('repair',tr('Repair · 1 AP','修复 · 1 AP'))
  if(a.is('phobos-strike-team',1)&&u.hp&&side.commsTP!==g.tp&&(!g.flow||g.flow.phase===3))buttons+=link('comms',tr('Ready · CP roll','就绪 · CP 检定'))
 }
 return flags.length||buttons?'<div class="effectBar"><small>'+flags.join(' · ')+'</small>'+buttons+'</div>':''
}
function playTools(g,side){
 return '<div class="playTools">'+(g.finished?'':diceMode())+(!g.finished?playBtn('ploys',tr('Strategy ploys','战略计谋')+' · '+appliedPloys(g,side).length,'text'):'')+(side.slug==='wrecka-krew'?'<strong>'+tr('Wrecka points','破坏点数')+' · '+(side.wrecka||0)+'/6</strong>':'')+
 button('refOpen',icon('book')+tr('Rules reference','规则速查'),'text')+phaseHints(g)+(g.lastPlay?'<small>'+esc(g.lastPlay)+'</small>':'')+'</div>'
}
function* playAbility(g,act,i,option){
 const n=g.side||0,a=combatant(g,n,i),{u,side}=a
 if(option==null){
  const info={
   poison:tr('Start this activation and resolve Poison.','开始本次激活并结算中毒。'),
   lights:tr('Set current Markerlight tokens.','设置当前标记光数量。'),
   revive:tr('Choose an order. Confirm there is a legal placement within 3″. A 3+ restores 1 wound and Ready.','选择命令，并确认 3″ 内有合法部署位置。3+ 恢复 1 点耐伤并就绪。'),
   repair:tr('Select a visible friendly within 6″. The Technomancer must be outside enemy control.','选择 6″ 内可见友军。机械技师须在敌方控制范围外。'),
   comms:tr('At Ready, confirm outside enemy control. Gain 1 CP on 4+.','就绪步骤确认不在敌方控制范围内。4+ 获得 1 CP。')
  }
  const choices=act==='repair'?side.units.map((v,j)=>v.hp&&v.hp<v.max?combatant(g,n,j).title:null):act==='lights'?['0','1','2','3','4','5+']:act==='revive'?[tr('Conceal','隐匿'),tr('Engage','交战')]:[tr('Confirm','确认')]
  popup(esc(a.title),'<p>'+info[act]+'</p><div class="rosterBar">'+(choices.map((name,j)=>name?button('play:'+act+':'+i+':'+j,esc(name),'outline'):'').join('')||tr('No wounded allies','没有受伤友军'))+'</div>')
  return
 }
 let result=''
 if(act==='lights')u.lights=option
 if(act==='poison'&&!u.poisonTick){u.poisonTick=true;loseWounds(a,1);result='−1'}
 if(act==='repair'&&side.repairTP!==g.tp&&u.ap){
  const v=side.units[option],[die]=yield rollRequest(a,tr('Repair','修复')+' · '+combatant(g,n,option).title+' · D3 + 3',3),gain=Math.min(die+3,v.max-v.hp)
  v.hp+=gain;side.repairTP=g.tp;u.ap--;result='+'+gain+' HP'
 }
 if(act==='revive'&&!u.hp&&!u.reanimated&&side.reviveTP!==g.tp&&u.tryTP!==g.tp){
  const [roll]=yield rollRequest(a,tr('Reanimate','重生')+' · 3+');u.tryTP=g.tp;result='D6 → '+roll
  if(roll>=3){
   Object.assign(u,{hp:1,ap:u.apl,spent:false,engage:!!option,reanimated:true,stun:false,mindburn:false,poison:false,lights:0,countOut:false,countered:false})
   side.reviveTP=g.tp;result+=' · +1 HP'
  }
 }
 if(act==='comms'&&side.commsTP!==g.tp){
  side.commsTP=g.tp
  const [roll]=yield rollRequest(a,tr('Comms','通讯')+' · 4+');result='D6 → '+roll
  if(roll>=4){g.cp[n]++;result+=' · +1 CP'}
 }
 g.lastPlay=a.title+' '+result
 recordExchange(g)
}
function prepareExchange(g,i,j,target){
 const n=g.side||0,a=combatant(g,n,i),enemy=sideAt(g,1-n)
 const b=combatant(g,1-n,target??enemy.units.findIndex(v=>v.hp))
 j=j??a.weapons[0]
 const melee=a.melee(j)
 exchange={g,actors:[a,b],weapons:[j,b.weapons.find(k=>b.melee(k))],melee,flags:[activeFlags(g,a,b,melee,false),activeFlags(g,b,a,melee,true)],spec:[],pools:[],log:[],beganFrenzy:b.u.frenzy,activate:upkeepDue(a.u)||activationDue(a,g),free:!a.u.ap,cover:0,frenzyHits:0}
 setupExchange()
}
function fightModal(body){
 const c=exchange,[a,b]=c.actors
 popup(c.melee?tr('Fight & retaliate','近战与反击'):tr('Shoot','射击'),'<div class="resolve"><div class="ruleAccess">'+button('refOpen',icon('book')+tr('Rules reference','规则速查'),'text')+'</div><div class="pair">'+[a,b].map((x,k)=>'<div><small>'+playerName(x.n)+' · '+x.u.hp+' / '+x.u.max+' HP</small><strong>'+esc(x.title)+'</strong></div>').join('')+'</div>'+body+'</div>','resolveModal')
}
const playBtn=(cmd,txt,style='outline')=>button('play:'+cmd,txt,style)
function setupExchange(){
 const c=exchange,[a,b]=c.actors
 const field=(id,label,items,selected)=>'<label>'+label+'<select data-combat="'+id+'">'+items.map(([key,name])=>'<option value="'+key+'" '+(key===selected?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>'
 const check=(key,label,on)=>'<label class="flag"><input type="checkbox" data-combat="'+key+'" '+(on?'checked':'')+'>'+esc(label)+'</label>'
 const list=(x,k)=>x.weapons.filter(j=>!k||x.melee(j)).map(j=>[j,(x.melee(j)?tr('Fight','近战'):tr('Shoot','射击'))+' · '+loc(x.op.wp)[j][0]])
 const enemy=b.side.units.flatMap((u,i)=>u.hp?[[i,combatant(c.g,b.n,i).title+' · '+u.hp+' HP']]:[])
 let body=field('weapon',tr('Weapon','武器'),list(a,0),c.weapons[0])+field('target',tr('Enemy','敌方'),enemy,b.index)
 if(c.melee&&c.weapons[1]!=null)body+=field('ret',tr('Retaliation','反击武器'),list(b,1),c.weapons[1])
 const unsupported=[]
 for(const k of [0,1]){
  const x=c.actors[k],j=c.weapons[k]
  if(k&&(!c.melee||j==null))continue
  const w=x.op.wp[0][j],s=c.spec[k]=attackSpec(x,c.actors[1-k],j,c.flags[k],!!k)
  const opts=situational(x,c.actors[1-k],c.melee,k,w)
  const manual=/\*|Blast|Torrent|Limited/i.test(w[4])
  if(s.damage.length!==2||s.damage.some(isNaN))unsupported.push(w[0])
  body+='<section class="spec"><b>'+playerName(x.n)+' · '+s.atk+' D6 · '+s.hit+'+ · '+(s.damage.length===2?s.damage.join('/'):w[3])+'</b><small>'+esc(loc(x.op.wp)[j][4])+'</small>'+
   (manual?'<small>'+tr('Resolve special text and secondary targets on the card.','特殊条款和次要目标请按卡片结算。')+'</small>':'')+
   (opts.length?'<details '+((c.focus===k||opts.some(([key])=>!['assist','obscured'].includes(key)))?'open':'')+'><summary>'+tr('Confirm conditions','确认生效条件')+' · '+opts.filter(([key])=>c.flags[k][key]).length+'</summary>'+opts.map(([key,name])=>check(k+':'+key,name,c.flags[k][key])).join('')+'</details>':'')+
   (s.accurate?field('keep'+k,tr('Accurate · retain','精准 · 保留'),Array.from({length:s.retain+1},(_,i)=>[i,String(i)]),Math.min(c.flags[k].keep??s.retain,s.retain)):'')+'</section>'
 }
 if(!c.melee&&!c.spec[0].saturate)body+=field('cover',tr('Cover saves','掩体豁免'),[[0,tr('None','无')],[1,tr('One normal','一个普通')],...(coverChoice(b)?[[2,tr('Two normal','两个普通')]]:[]),...(coverChoice(b)&&!b.is('blooded')?[[3,tr('One critical','一个关键')]]:[]),...(b.is('angels-of-death',8)&&b.tactic(3)?[[4,tr('Normal and critical','普通与关键各一')]]:[])],c.cover)
 if(upkeepDue(a.u)||activationDue(a,c.g))body+=check('activate',tr('Start activation · resolve tokens','开始激活 · 结算标记'),c.activate)
 if(a.u.ap)body+=check('free',tr('Free action or AP already paid','免费行动或已支付 AP'),c.free)
 if(a.is('wrecka-krew',0))body+=check('guard',tr('Guard · no Boss point','戒备 · 不获得头目点数'),c.guard)
 body+=combatHints(c,[c.melee?'fight':'shoot','damage','roll'])
 body+='<small>'+tr('Confirm legality, range and active ploys at the table. AP cost ','请确认行动合法、距离与已启用计谋。消耗 AP ')+(c.free?0:1)+'</small>'
 fightModal(body+(unsupported.length?'<p>'+tr('Special damage · resolve using card','特殊伤害 · 请按原卡结算')+'</p>':playBtn('start',tr('Resolve dice','结算骰子'),'outline primary')))
}
document.addEventListener('change',e=>{
 const el=e.target,id=el.dataset.combat,c=exchange
 if(!id||!c)return
 const v=+el.value,[a,b]=c.actors
 if(id==='weapon'||id==='target')return prepareExchange(c.g,a.index,id==='weapon'?v:c.weapons[0],id==='target'?v:b.index)
 if(id==='ret')c.weapons[1]=v
 else if(id==='cover')c.cover=v
 else if(id==='free'||id==='guard'||id==='activate')c[id]=el.checked
 else if(id.startsWith('keep'))c.flags[+id[4]].keep=v
 else{
  const [k,key]=id.split(':')
  c.flags[k][key]=el.checked;c.focus=+k
 }
 const y=modal.scrollTop;setupExchange();modal.scrollTop=y
})
function startPool(k){
 const c=exchange,s=c.spec[k]
 c.k=k;c.faces=[];c.spend=0;c.used={indices:[]}
 if(!s.save)s.retain=Math.min(s.retain,s.flags.keep??s.retain)
 c.size=s.atk-s.retain
 displayPool()
}
function displayPool(){
 const c=exchange,k=c.k,s=c.spec[k],x=c.actors[k],done=c.faces.length===c.size
 if(forcedRerolls(c,s))return
 const pool=retained(s,c.faces,c.spend),opts=c.rerolls=rerollOptions(s,c.faces,c.used)
 const desc=s.save?tr('Defence','防御'):k?tr('Retaliation','反击'):tr('Attack','攻击')
 const effects=s.save?[]:keywords.filter(pair=>s[pair[0][0].toLowerCase()]).map(pair=>loc(pair)[0])
 if(s.dev)effects.push(tr('Devastating ','毁灭 ')+s.dev)
 if(s.pierce)effects.push(tr('Piercing ','穿刺 ')+s.pierce)
 if(s.pc)effects.push(tr('Piercing Crits ','关键穿刺 ')+s.pc)
 if(s.obscured)effects.push(tr('Obscured','遮挡'))
 if(s.flags.nightmare)effects.push(tr('Nightmare Shroud','梦魇笼罩'))
 const info=[...s.notes,...effects,s.retain?tr('Auto-retained ','自动保留 ')+s.retain:''].filter(Boolean).join(' · ')
 let body='<h3>'+playerName(x.n)+' · '+desc+' · '+c.size+' D6 · '+s.hit+'+ / '+s.crit+'+</h3><small>'+esc(info)+'</small>'+
 '<div class="rolled">'+c.faces.map((v,j)=>playBtn('remove:'+j,v,'die result'+classifyDie(v,s.hit,s.crit))).join('')+'</div>'+
 '<div class="diceTotals">'+[pool.fail,pool.normal,pool.crit].map((v,j)=>'<span class="result'+j+'"><b>'+v+'</b>'+[tr('Failed','失败'),tr('Normal','普通'),tr('Critical','关键')][j]+'</span>').join('')+'</div>'
 body+=diceMode()
 if(!done)body+='<div class="dicePrompt">'+tr('Enter or tap results','输入或点选骰点')+'<span>'+c.faces.length+' / '+c.size+'</span></div>'+diceEntry()+'<div class="faceKeys">'+[1,2,3,4,5,6].map(v=>playBtn('face:'+v,v,'die')).join('')+'</div>'+playBtn('roll',c.faces.length?tr('Roll remaining','掷剩余骰子'):tr('Auto-roll','自动掷骰'),'outline primary')
 else{
  const command=!s.flags.nightmare&&!c.used.command&&!c.used.tactical
  const tactical=x.is('phobos-strike-team')&&[0,7,11].includes(x.i)&&!x.u.tacticalUsed
  if(command&&(tactical||c.g.cp[x.n]>0)){
   for(let j=0;j<c.faces.length;j++)if(!c.used.indices.includes(j)){
    if(tactical)opts.push(['tactical',[j]])
    if(c.g.cp[x.n]>0)opts.push(['command',[j]])
   }
  }
  const names={fate:tr('Protected by Fate','命运庇护'),command:tr('Re-roll · 1 CP','重掷 · 1 CP'),tactical:tr('Tactical Advantage · 0 CP','战术优势 · 0 CP'),balanced:tr('Balanced','平衡'),ceaseless:tr('Ceaseless','无休'),relentless:tr('Relentless','无情'),hunt:tr('Black Hunt','黑暗狩猎')}
  const rerolls=new Map()
  opts.forEach(([key,ids],i)=>{
   const caption=names[key]+' ↻ '+ids.map(j=>c.faces[j]).join(', ')
   if(!rerolls.has(caption))rerolls.set(caption,playBtn('reroll:'+i,caption))
  })
  if(rerolls.size)body+='<details><summary>'+tr('Re-roll options','重掷选项')+' · '+c.g.cp[x.n]+' CP</summary><div class="rollChoices">'+[...rerolls.values()].join('')+'</div></details>'
  if(pool.points!=null)body+='<div class="rollChoices">'+tr('Wrecka · spend','破坏点 · 消耗')+Array.from({length:pool.maxSpend+1},(_,j)=>playBtn('spend:'+j,j,'outline '+(c.spend===j?'primary':''))).join('')+' → '+pool.points+'/6</div>'
  body+=playBtn('accept',tr('Confirm results','确认结果'),'outline primary')
 }
 fightModal(body)
 if(!done)bindDiceEntry(6,()=>c.size-c.faces.length,values=>{c.faces.push(...values);displayPool()})
}
function acceptPool(){
 const c=exchange,k=c.k,s=c.spec[k],x=c.actors[k],target=c.actors[1-k],p=c.pools[k]=retained(s,c.faces,c.spend)
 if(p.points!=null)x.side.wrecka=p.points
 c.log.push(playerName(x.n)+' ['+c.faces.join(' ')+'] · '+p.normal+tr(' normal / ',' 普通 / ')+p.crit+tr(' critical',' 关键'))
 if(p.crit&&s.stun&&!target.tactic(2)&&!target.u.stun){
  affectAPL(target,'stun')
 }
 if(c.melee&&hasAbility(target,'Vicious Duellist')&&p.fail){
  loseWounds(x,p.fail);c.log.push(esc(abilityName(target,'Vicious Duellist'))+' −'+p.fail)
 }
 resolveHits(c,k,s.dev?Array.from({length:p.crit},()=>['dev',s.dev]):[],()=>afterPool(c,k,p,s,target))
}
function afterPool(c,k,p,s,target){
 if(c.stop||!c.actors.every(a=>a.u.hp))return finishExchange()
 if(!k){
  if(!c.melee){
   if(!p.crit&&!p.normal)return finishExchange()
   c.spec[1]=defenceSpec(target,s,p.crit,c.cover)
  }else if(c.weapons[1]==null){
   c.pools[1]={normal:0,crit:0};c.spec[1]={};return meleeTurn(0)
  }
  return startPool(1)
 }
 if(c.melee)return retaliationOrder(c)
 // One critical save can cancel either type. Two normal saves cancel a critical.
 const [atk,def]=c.pools,options=[]
 for(let crit=0;crit<=atk.crit;crit++){
  const cost=Math.min(crit,def.crit)+2*Math.max(0,crit-def.crit)
  if(cost>def.crit+def.normal)continue
  const normal=Math.min(atk.normal,def.normal+def.crit-cost)
  options.push({normal,crit,prevent:normal*c.spec[0].damage[0]+crit*c.spec[0].damage[1]})
 }
 c.blocks=options.filter(o=>!options.some(v=>v!==o&&v.normal>=o.normal&&v.crit>=o.crit)).sort((a,b)=>b.prevent-a.prevent)
 if(c.blocks.length===1)return shootResult(0)
 fightModal('<h3>'+tr('Choose saves to block hits','选择抵消的命中')+'</h3>'+c.blocks.map((o,j)=>playBtn('block:'+j,tr('Cancel ','抵消 ')+o.normal+tr(' normal + ',' 普通 + ')+o.crit+tr(' critical',' 关键')+' · −'+o.prevent+' HP')).join(''))
}
function shootResult(j){
 const c=exchange,p=c.pools[0],block=c.blocks[j]
 c.log.push(tr('Blocked · ','抵消 · ')+block.normal+' / '+block.crit)
 const hits=[]
 for(const [i,kind] of ['normal','crit'].entries())
  for(let h=block[kind];h<p[kind];h++)hits.push([kind,c.spec[0].damage[i]])
 resolveHits(c,0,hits,finishExchange)
}
function meleeTurn(k){
 const c=exchange
 const left=j=>c.pools[j].normal+c.pools[j].crit
 if(c.stop||!c.actors.every(x=>x.u.hp)||!left(0)&&!left(1))return finishExchange()
 if(!left(k))k=1-k
 c.k=k
 const p=c.pools[k],enemy=c.pools[1-k],a=c.actors[k]
 let body='<h3>'+playerName(a.n)+' · '+tr('Resolve one die','结算一枚骰子')+'</h3>'
 for(const [j,v] of c.pools.entries())body+='<small>'+playerName(c.actors[j].n)+' · '+v.normal+tr(' normal / ',' 普通 / ')+v.crit+tr(' critical',' 关键')+'</small>'
 const kinds=['normal','crit'],labels=[tr('Normal','普通'),tr('Critical','关键')]
 for(const [i,kind] of kinds.entries())if(p[kind]){
  body+='<div class="rollChoices">'+(c.firstBlock?'':playBtn('strike:'+i,labels[i]+tr(' strike','出击')+' −'+c.spec[k].damage[i],'outline primary'))
  for(const [j,v] of kinds.entries())if(enemy[v]&&(i||!c.spec[1-k].brutal&&(!j||a.tactic(1))))body+=playBtn('parry:'+i+':'+j,labels[i]+tr(' blocks ','格挡')+labels[j])
  body+='</div>'
 }
 fightModal(body)
}
function finishExchange(){squeezeCheck(exchange,()=>runDice(completeExchange()))}
function* completeExchange(){
 const c=exchange
 for(const [k,a] of c.actors.entries()){
  if(c.spec[k]?.hot&&a.u.hp){
   const [v]=yield rollRequest(a,tr('Hot','过热')+' · '+c.spec[k].hit+'+');c.log.push(tr('Hot','过热')+' · '+v)
   if(v<c.spec[k].hit)loseWounds(a,v*2)
  }
 }
 const g=c.g;refreshScore(g)
 const changes=c.actors.map(a=>playerName(a.n)+' '+sideAt(battles[g.slug],a.n).units[a.index].hp+' → '+a.u.hp+' HP').join(' · ')
 g.lastPlay=changes
 fightModal((c.actors.some(x=>!x.u.hp)?combatHints(c,['out']):'')+'<strong>'+changes+'</strong><div class="playLog">'+c.log.join('<br>')+'</div><h3>VP · '+g.vp.join(' – ')+'</h3><small>'+tr('Apply to both teams. Undo reverses this exchange.','同时更新双方。可撤销本次结算。')+'</small><div class="rollChoices">'+button('close',tr('Cancel','取消'),'outline')+playBtn('apply',tr('Apply result','应用结果'),'outline primary')+'</div>')
}
function combatAction(cmd){
 if(!cmd.startsWith('play:'))return false
 const [,act,value,extra]=cmd.split(':'),v=+value,g=battles[team.slug]
 if(!g||g.finished)return true
 if(act==='ploys'){playPloys(g);return true}
 if(act==='ploy'){activatePloy(g,v,+extra);return true}
 if(['poison','lights','revive','repair','comms'].includes(act)){runDice(playAbility(cloneRoster(g),act,v,extra==null?null:+extra));return true}
 if(act==='open'){
  const a=combatant(g,g.side||0,v)
  if(extra!=null&&!a.weapons.includes(+extra)){popup(esc(a.title),'<p>'+tr('This weapon has no uses remaining.','此武器的使用次数已用完。')+'</p>');return true}
  prepareExchange(cloneRoster(g),v,extra==null?null:+extra);return true
 }
 const c=exchange
 if(!c)return true
 if(act==='start'){
  const a=c.actors[0]
  const begin=()=>{
   if(c.activate){
    c.log.push(esc(c.g.lastPlay))
    if(!a.u.hp){recordExchange(c.g);return}
    for(let k=0;k<=Number(c.melee&&c.weapons[1]!=null);k++)c.spec[k]=attackSpec(c.actors[k],c.actors[1-k],c.weapons[k],c.flags[k],!!k)
   }
   if(!c.free)a.u.ap--
   weaponUse(a,c.weapons[0])
   if(c.melee&&c.weapons[1]!=null)weaponUse(c.actors[1],c.weapons[1])
   if(a.is('wrecka-krew',0)&&!c.guard)c.spec[0].wrecka=Math.min(6,c.spec[0].wrecka+1)
   if(/Mindburn/i.test(c.spec[0].wr))for(const u of c.actors[1].side.units)u.mindburn=false
   openingAttack(c)
  }
  if(c.activate)startActivation(c.g,a,begin)
  else begin()
 }else if(act==='accept')acceptPool()
 else if(act==='apply')recordExchange(c.g)
 else if(act==='block')shootResult(v)
 else if(act==='answer'){const answer=c.answer;c.answer=null;answer?.(v)}
 else if(act==='strike'||act==='parry')meleeResolution(c,act,v,extra)
 else{
  if(act==='reroll'){
   const [key,indices]=c.rerolls[v]
   const rolling=c.actors[c.k]
   const original=indices.map(i=>c.faces[i]).join(', ')
   withDice(rollRequest(rolling,tr('Re-roll','重掷')+' · '+original,6,indices.length),values=>{
    if(key==='command')c.g.cp[rolling.n]--
    if(key==='tactical')rolling.u.tacticalUsed=true
    c.log.push(playerName(rolling.n)+' ↻ '+original+' → '+values.join(', ')+(key==='command'?' · −1 CP':''))
    c.used[key]=true;c.used.indices.push(...indices)
    indices.forEach((j,i)=>c.faces[j]=values[i])
    c.spend=0
    displayPool()
   },displayPool)
   return true
  }
  if(act==='face'||act==='roll'){
   const typed=modal.querySelector('.diceEntry').take()
   if(!typed)return true
   c.faces.push(...typed)
   if(act==='face'&&c.faces.length<c.size)c.faces.push(v)
   if(act==='roll')c.faces.push(...randomFaces(6,c.size-c.faces.length))
  }
  if(act==='remove'&&!c.used.indices.length){c.faces.splice(v,1);c.spend=0}
  if(act==='spend')c.spend=v
  displayPool()
 }
 return true
}
