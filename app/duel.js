// Opponent drafts live separately from both saved teams, even in a mirror match.
const drafts=JSON.parse(localStorage.getItem('fieldguide.opponents.v1')||'{}')
let editingOpponent=false
function saveDraft(){
 localStorage.setItem('fieldguide.opponents.v1',JSON.stringify(drafts))
 render()
}
function chooseOpponent(slug,source){
 const previous=drafts[team.slug]
 if(previous?.source==='custom')drafts[team.slug+':'+previous.slug]=previous
 if(!slug)delete drafts[team.slug]
 else if(!source&&drafts[team.slug+':'+slug])drafts[team.slug]=drafts[team.slug+':'+slug]
 else{
  delete drafts[team.slug+':'+slug]
  const saved=source!=='example'&&rosters[slug]?.rows.length
  const roster=saved?rosters[slug]:exampleRoster(slug),equipment=saved?gear[slug]||[]:[]
  drafts[team.slug]=JSON.parse(JSON.stringify({slug,roster,equipment,source:saved?'saved':'example'}))
 }
 saveDraft()
}
function opponentSetup(){
 const draft=drafts[team.slug],s=draft?.slug
 const opts=teams.map(d=>'<option value="'+d.slug+'" '+(s===d.slug?'selected':'')+'>'+title(d.title)+'</option>').join('')
 const pick='<label>'+tr('Opponent team','对手小队')+'<select id="opponent"><option value="">'+tr('Track my roster only','仅记录我方编成')+'</option>'+opts+'</select></label>'
 if(!draft)return '<div class="opponentPick">'+pick+'<small>'+tr('Choose a team to track both sides and score Kill Op.','选择对手后可记录双方状态并自动计算击杀行动得分。')+'</small></div>'
 const st=inspectRoster(get(s),draft.roster,draft.equipment,lang)
 const src={example:tr('Example','示例'),saved:tr('Saved copy','已保存的副本'),custom:tr('Custom','自定义')}
 return '<div class="opponentPick">'+pick+namedPicker(s,true)+'<small>'+(draft.name?esc(draft.name)+' · ':'')+src[draft.source]+' · '+draft.roster.rows.length+' '+tr('operatives','名特工')+' · '+(st.ok?tr('Checks passed','检查通过'):tr('Review selection','请检查编成'))+'</small>'+
 '<div class="rosterBar">'+button('duel:edit',tr('Edit opponent roster','编辑对手编成'),'outline')+
 (rosters[s]?.rows.length?button('duel:saved',tr('Copy working roster','复制当前编成'),'text'):'')+
 (draft.source!=='example'?button('duel:example',tr('Use example','使用示例'),'text'):'')+'</div></div>'
}
function opponentEditor(){
 const d=drafts[team.slug]
 return '<div class="opponentTitle"><strong>'+tr('Opponent','对手')+' · '+title(get(d.slug).title)+'</strong>'+button('duel:done',tr('Done','完成'),'outline primary')+'</div>'+rosterEditor(d).rosterView()
}
function duelAction(cmd){
 const [act,key]=cmd.split(':')
 if(act==='dice'){diceAction(cmd);return true}
 if(['nav','go','op','tab'].includes(act))editingOpponent=false
 if(act==='duel'){
  const draft=drafts[team.slug]
  if(!draft)return true
  if(key==='edit'||key==='done'){editingOpponent=key==='edit';render();window.scrollTo(0,0)}
  else if(key==='example'||key==='saved'){
   if(draft.source==='custom')popup(tr('Replace opponent edits?','替换对手的自定义编成？'),'<div class="rosterBar">'+button('close',tr('Cancel','取消'),'outline')+button('duel:replace:'+key,tr('Replace','替换'),'outline primary')+'</div>')
   else chooseOpponent(draft.slug,key)
  }else if(key==='replace'){modal.close();chooseOpponent(draft.slug,cmd.split(':')[2])}
  return true
 }
 if(editingOpponent&&page==='game'&&rosterEditor(drafts[team.slug]).rosterAction(cmd))return true
 return false
}

const activeSide=g=>g.side&&g.opponent?g.opponent:g
const allUnits=g=>g.opponent?g.units.concat(g.opponent.units):g.units
const sideAt=(g,n)=>n?g.opponent:g
function addOpponent(g,draft){
 const {slug,roster,equipment,units}=makeBattle(get(draft.slug),draft.roster,draft.equipment)
 g.opponent={slug,roster,equipment,units}
 g.side=0
 g.gradeOverride=[null,null]
 if(!g.flow)g.otherVP=[0,0]
 refreshScore(g)
}

// Expendable and equivalent datacard rules. Match the source team of requisitions.
const excludedModels={
 'wrecka-krew':[1],kommandos:[1],'imperial-navy-breachers':[3,5],
 'inquisitorial-agents':[1],'xv26-stealth-battlesuits':[6,7],
 'spectre-squad':[11],'canoptek-circle':[3],'gellerpox-infected':[6,7,8]
}
function excluded(side,i){
 const row=side.roster.rows[i]
 return !!excludedModels[row.from||side.slug]?.includes(row.i)
}
// Approved Ops 2026, Kill Op. Indexed by eligible starting strength.
// In particular, three casualties against a six-model team reach grade 3.
const killTable={
 5:[1,2,3,4,5],6:[1,2,3,5,6],7:[1,3,4,6,7],8:[2,3,5,6,8],9:[2,4,5,7,9],
 10:[2,4,6,8,10],11:[2,4,7,9,11],12:[2,5,7,10,12],13:[3,5,8,10,13],14:[3,6,8,11,14]
}
function killInfo(g,n){
 const enemy=sideAt(g,1-n)
 const eligible=enemy.units.filter((u,i)=>!excluded(enemy,i))
 const start=eligible.length,out=eligible.filter(u=>(!u.hp||u.countOut)&&!u.npoKill).length
 const thresholds=oldCrit[g.pack?.i]?aoGrades(start):killTable[start]||[]
 const auto=thresholds.filter(t=>out>=t).length
 const grade=g.gradeOverride[n]??auto
 return {start,out,thresholds,grade,manual:g.gradeOverride[n]!=null||!thresholds.length}
}
function updateKills(g){
 const grades=[0,1].map(n=>killInfo(g,n).grade)
 for(const n of [0,1]){
  if(g.flow){
   // A reanimation can reverse VP without rewriting a completed turning point.
   const rows=g.flow.scores[n],past=rows.slice(0,g.tp-1).reduce((v,row)=>v+row[2],0)
   rows[g.tp-1][2]=grades[n]-past
  }else g.vp[n]=g.otherVP[n]+grades[n]+Number(g.finished&&grades[n]>grades[1-n])
 }
}
function killDetails(g,n){
 const {start,out,thresholds,grade,manual}=killInfo(g,n)
 const labels=[thresholds.length?tr('Automatic','自动'):tr('Outside table · set grade','超出表格范围 · 请设等级'),...'012345'.split('')]
 const field=selectControl('data-grade="'+n+'" '+(g.finished?'disabled':''),labels,(g.gradeOverride[n]??-1)+1,tr('Kill grade','击杀等级'))
 return '<div class="killDetails"><label>'+tr('Kill Op · Grade ','击杀等级 ')+grade+field+'</label><small>'+tr('Enemy casualties','敌方计入的损失')+' '+out+' / '+start+
 (thresholds.length?' · '+tr('Thresholds ','门槛 ')+thresholds.join(' / '):'')+'</small>'+
 (manual?'<small>'+tr('Manual grade active. Check the mission rules.','手动等级，请核对任务规则。')+'</small>':'')+'</div>'
}
function killDialog(g,n){
 if(g.flow)return showScores(g,n)
 popup(tr('Kill Op · ','击杀行动 · ')+playerName(n),'<div class="scoreSheet">'+killDetails(g,n)+'<p>'+tr('Total VP includes Kill Op and the endgame point for a higher grade. Enter all other points using Other VP.','总分包含击杀等级和终局领先的 1 分。请在其他 VP 中记录其余得分。')+'</p>'+button('close',tr('Done','完成'),'outline primary')+'</div>')
}
function sideTabs(g){
 if(!g.opponent)return ''
 return '<div class="sideTabs">'+[0,1].map(n=>{
  const side=sideAt(g,n),live=side.units.filter(u=>u.hp),ready=live.filter(u=>!u.spent).length
  return '<button data-do="game:side:'+n+'" aria-pressed="'+(g.side===n)+'"><small>'+playerName(n)+'</small><strong>'+title(get(side.slug).title)+'</strong><span>'+tr('Ready ','就绪 ')+ready+' / '+live.length+' · '+tr('Out ','残废 ')+(side.units.length-live.length)+'</span></button>'
 }).join('')+'</div>'
}
function sideScore(g,n){
 if(!g.opponent)return ''
 const {grade,manual,out,start}=killInfo(g,n)
 return button('game:kill:'+n,(g.flow?'':g.vp[n]+' VP · ')+tr('Kill ','击杀 ')+grade+(manual?' ✎':'')+' · '+out+'/'+start+icon('right'),'killLink',tr('Kill Op · enemy casualties','击杀行动 · 敌方损失'))
}
function casualtyLabel(g,u,n){
 if(g.pack&&!g.flow)return ''
 if(!g.opponent)return ''
 return excluded(activeSide(g),n)?tr('Excluded from Kill Op','不计入击杀行动'):u.countOut?tr('Counts as out for Kill Op','按击杀损失计入'):''
}
function casualtyField(g,u,n){
 if(g.pack&&!g.flow)return ''
 if(!g.opponent||g.finished||excluded(activeSide(g),n))return ''
 return '<label class="countOut"><input id="countOut" type="checkbox" '+(u.countOut?'checked':'')+'>'+tr('Count as a casualty with wounds remaining (e.g. Frenzy)','仍有耐伤时也计入击杀（如狂暴）')+'</label>'
}
