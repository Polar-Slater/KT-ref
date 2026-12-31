// Approved Ops 2026. Inputs describe the board, never infer position from casualties.
const critNames=[['Manual','手动'],['Secure','占领'],['Loot','搜刮'],['Transmission','传输'],['Align Data-Spirits','校准数据之灵'],['Sacred Ground','圣地'],['Key Extraction','提取密钥'],['Signal Pulse','信号脉冲'],['Unlock Archeotech','解锁古代科技'],['Sequence Code','序列密码']]
const tacNames=[['Manual','手动'],['Scout Ahead','前出侦察'],['Flare Signal','信号弹'],['Scan Enemy Position','扫描敌方阵地'],['Targeted for Elimination','定点清除'],['Blood Rites','鲜血仪式'],['Trophies','战利品'],['Seekers','搜寻者'],['Secure Perimeter','确保周界'],['Ritual','仪式'],['Sabotage','破坏'],['Place Devices','放置装置'],['Intercept Enemy Plans','截获敌方计划']]
function objectiveTurn(g,t=g.tp){
 const f=g.flow
 f.events ||= {}
 return f.events[t] ||= {markers:[0,0,0],codes:[0,0,0],sides:[{},{}]}
}
function critPoints(g,n){
 const m=g.flow.mission,e=objectiveTurn(g),x=e.sides[n],final=g.tp===4
 if(g.tp===1&&m!==5)return 0
 const count=who=>e.markers.filter(v=>v===who+1).length
 const own=count(n),more=+(own>count(1-n))
 const past=Object.entries(g.flow.events).filter(([t])=>+t<g.tp).map(([,v])=>v.sides[n])
 if(m===1||m===3)return +(own>0)+more
 if(m===2||m===4)return Math.min(own,2)
 if(m===5)return own+(x.desecrate||0)
 if(m===6)return more+Number(!past.some(o=>o.extract)&&!!x.extract)+(final?x.key||0:0)
 if(m===7)return +(own>0)+Math.max(0,(x.direct||0)-1)
 if(m===8){
  const token=past.find(o=>o.code)?.code||0
  return more+(token?0:x.code||0)+(final&&x.unlock&&(token||x.code)?(token||x.code)+1:0)
 }
 if(m===9&&final){
  const all=new Set()
  for(const entry of Object.values(g.flow.events))entry.markers.forEach((who,j)=>{if(who===n+1&&entry.codes[j])all.add(entry.codes[j])})
  let max=0,len=0
  for(let i=1;i<=6;i++){len=all.has(i)?len+1:0;max=Math.max(max,len)}
  return max
 }
 return 0
}
function tacPoints(g,n){
 const t=g.flow.tac?.[n],x=objectiveTurn(g).sides[n]
 if(t===5)return g.tp===4?(x.blood||0)+Math.min(x.blood||0,x.anoint||0):0
 if(g.tp===1)return 0
 if(t===3)return x.scan>=8?2:x.scan>=6?1:0
 if(t===8)return +(!!x.clear)+Number((x.apl||0)>(x.enemy||0))
 if(t===1)return Math.min(2,(x.scouts||0)+Number(!!x.both))
 return x['total'+t]||0
}
function scoreTarget(c,k){
 const {g,actors}=c
 const attacker=actors[k],n=attacker.n,b=actors[1-k]
 if(g.tp<2||g.flow?.tac?.[n]!==4||excluded(b.side,b.index))return
 const event=objectiveTurn(g).sides[n],key='target'+b.index
 if(!event[key])return
 event[key]=false
 const row=g.flow.scores[n][g.tp-1]
 if(row[1]<2&&tally(g,n).sums[1]<6)row[1]++
 event.total4=row[1]
}
function recalcObjectives(g){
 for(const n of [0,1]){
  const line=g.flow.scores[n][g.tp-1]
  for(const op of [0,1]){
   if(op?!g.flow.tac?.[n]:!g.flow.mission)continue
   const remaining=Math.max(0,6-tally(g,n).sums[op]+line[op])
   line[op]=Math.min(remaining,op?tacPoints(g,n):critPoints(g,n))
  }
 }
 refreshScore(g)
}
let missionDraft
function objectiveDialog(g){
 const f=g.flow,m=f.mission||0,e=objectiveTurn(g)
 const select=(key,label,items,val=0)=>'<label>'+label+selectControl('data-objective="'+key+'"',items,val,label)+'</label>'
 const number=(key,label,max,val)=>select(key,label,Array.from({length:max+1},(_,i)=>i),val)
 const checked=(key,label,val)=>'<label class="flag"><input type="checkbox" data-objective="'+key+'" '+(val?'checked':'')+'>'+label+'</label>'
 let html=select('mission',tr('Crit Op · shared mission','关键行动 · 双方任务'),critNames.map(loc),m)
 const captions=['',tr('Secured by','占领方'),tr('Looted by','搜刮方'),tr('Transmitting and controlled by','传输且控制方'),tr('Aligned to','校准方'),tr('Controlled and consecrated by','控制并祝圣方'),tr('Controlled by','控制方'),tr('Activated and controlled by','激活且控制方'),tr('Controlled by','控制方'),tr('Code collected by','密码收集方')]
 if(m&&(g.tp>1||m===5)){
  html+='<strong>'+captions[m]+'</strong><div class="markers">'
  for(let i=0;i<3;i++)html+='<div>'+select('marker:'+i,[tr('Home','我方'),tr('Centre','中央'),tr('Away','对方')][i],['—',playerName(0),playerName(1)],e.markers[i])+(m===9?number('code:'+i,tr('Code','密码'),6,e.codes[i]):'')+'</div>'
  html+='</div>'
 }
 if(g.tp===1)html+='<small>'+tr('Most missions begin scoring in TP2. Choose Tac Ops when revealed.','多数任务从第二转折点计分，公开后再选择战术行动。')+'</small>'
 for(const n of [0,1]){
  const x=e.sides[n],t=f.tac?.[n]||0,key='event:'+n+':'
  const num=(k,l,max=2)=>number(key+k,l,max,x[k]),box=(k,l)=>checked(key+k,l,x[k]),pick=(k,l,items)=>select(key+k,l,items,x[k])
  html+='<section class="spec"><strong>'+playerName(n)+'</strong>'
  if(g.tp>1){
   if(m===5)html+=num('desecrate',tr('Desecrate actions','亵渎次数'),3)
   if(m===6)html+=box('extract',tr('Extracted this TP','本转折点提取密钥'))+(g.tp===4?pick('key',tr('Key at end','终局密钥'),['—',tr('Contested','争夺'),tr('Controlled','控制')]):'')
   if(m===7)html+=num('direct',tr('Held at Direct Signal','发送信号时控制数'),3)
   if(m===8)html+=pick('code',tr('Input Code this TP','本转折点输入密码'),['—',tr('Centre','中央'),tr('Enemy','敌方')])+(g.tp===4?box('unlock',tr('Control unlocked marker','控制已解锁目标')):'')
  }
  html+=f.sealed?.[n]?button('objective:reveal:'+n,playerName(n)+' · '+tr('Reveal locked Tac Op','公开已锁定的战术行动'),'outline'):tacPicker(sideAt(g,n),n,t)
  if(t){
   const topic=tacTopics[t]
   if(topic)html+=button('topic:'+topic,icon('book')+tr('Reveal & scoring rules','公开与计分规则'),'text')
  }
  if(t===5&&g.tp===4)html+=num('blood',tr('Blooded','染血'),3)+num('anoint',tr('Also anointed','同时受膏'),3)
  if(g.tp>1){
   if(t===4&&g.opponent){
    const enemy=sideAt(g,1-n),options=enemy.units.flatMap((u,i)=>excluded(enemy,i)||!u.hp||u.countOut?[]:[i])
    html+='<small>'+tr('Mark up to two targets. Confirmed combat kills will score automatically.','标记最多两名目标，确认战斗击杀后自动计分。')+'</small>'
    for(const i of options)html+=box('target'+i,combatant(g,1-n,i).title)
   }
   if(t===1)html+=box('both',tr('Both qualify in enemy territory','两名侦察兵均符合敌境条件'))+num('scouts',tr('Eligible near drop zone','符合降落区条件人数'))
   if(t===3)html+=num('scan',tr('Removed scan points','移除的扫描点数'),8)
   if(t===8)html+=box('clear',tr('Territory clear','己方领土安全'))+num('apl',tr('Friendly centreline APL','中线己方 APL'),45)+num('enemy',tr('Enemy centreline APL','中线敌方 APL'),45)
   const label={2:tr('Sites fired','已发射信号点'),4:tr('Designated targets killed','消灭指定目标数'),6:tr('Trophies claimed','取得战利品数'),7:tr('Eligible distinct objectives','符合条件的不同目标'),9:tr('Ritual site','仪式地点'),10:tr('Active sabotage markers','生效的破坏标识'),11:tr('Eligible devices','符合条件的装置'),12:tr('Controlled plans','控制的计划标识')}[t]
   if(label)html+=t===9?pick('total9',label,['—',tr('Control','控制'),tr('Control unopposed','独占')]):num('total'+t,label)
  }
  html+='<b class="orange">'+tr('This TP · Crit / Tac / Kill','本转折点 · 关键 / 战术 / 击杀')+'　'+f.scores[n][g.tp-1].join(' / ')+'</b></section>'
 }
 popup(tr('Mission scoring','任务计分')+' · TP '+g.tp,'<div class="resolve"><small>'+tr('Enter eligible events for this turn. Apply replaces this turn’s selected scores for both players. Manual columns are preserved.','填写本转折点符合条件的事件。应用后更新双方本转折点已选项目，手动列保持不变。')+'</small>'+html+button('objective:apply',tr('Apply to both sides','应用于双方'),'outline primary')+'</div>')
}
function objectivesAction(cmd){
 if(cmd==='objective:open'&&battles[team.slug]?.pack){mpTracker(battles[team.slug]);return true}
 if(!cmd.startsWith('objective:'))return false
 if(cmd.startsWith('objective:reveal:')&&missionDraft){
  const n=+cmd.split(':')[2],f=missionDraft.flow
  if(f.sealed?.[n]){
   f.tac[n]=f.sealed[n];f.sealed[n]=0
   recalcObjectives(missionDraft);objectiveDialog(missionDraft)
  }
 }else if(cmd==='objective:open'){
  missionDraft=cloneRoster(battles[team.slug])
  objectiveDialog(missionDraft)
 }else if(missionDraft){
  const g=missionDraft,e=objectiveTurn(g),codes=e.codes.filter(Boolean)
  if(g.flow.mission===9&&g.tp>1&&(new Set(codes).size!==codes.length||e.markers.some((v,i)=>v&&!e.codes[i]))){
   $('#modal .resolve small').textContent=tr('Enter distinct codes for each collected marker.','请为每个已收集的目标输入不同密码。')
   modal.scrollTop=0;return true
  }
  recalcObjectives(g);recordExchange(g);missionDraft=null
 }
 return true
}
document.addEventListener('change',evt=>{
 const el=evt.target,cmd=el.dataset.objective
 if(!cmd)return
 const g=missionDraft,f=g.flow,e=objectiveTurn(g),[act,i,k]=cmd.split(':'),v=el.type==='checkbox'?el.checked:+el.value
 if(act==='mission'){f.mission=v;e.markers=[0,0,0]}
 if(act==='tac'){f.tac ||= [0,0];f.tac[i]=v}
 if(act==='marker')e.markers[i]=v
 if(act==='code')e.codes[i]=v
 if(act==='event'){
  const data=e.sides[i]
  if(k.startsWith('target')&&v&&Object.keys(data).filter(z=>z.startsWith('target')&&data[z]).length>=2){el.checked=false;return}
  data[k]=v
 }
 if(!f.mission||!f.tac?.[0]||!f.tac?.[1])for(const n of [0,1])for(const op of [0,1]){
  if(op?!f.tac?.[n]:!f.mission)f.scores[n][g.tp-1][op]=battles[team.slug].flow.scores[n][g.tp-1][op]
 }
 recalcObjectives(g)
 const y=modal.scrollTop
 objectiveDialog(g);modal.scrollTop=y
})
