// Keep setup separate from the live game, roster collection and opponent editor.
const briefingKey='fieldguide.briefings.v1'
const briefings=JSON.parse(localStorage.getItem(briefingKey)||'{}')
let brief,privateSide=-1
function saveBriefings(){localStorage.setItem(briefingKey,JSON.stringify(briefings))}
function briefingBanner(){
 return '<section class="briefBanner"><div><small>'+tr('APPROVED OPS 2026','认证行动 2026')+'</small><h2>'+tr('Battle setup','对战准备')+'</h2><span>'+tr('Mission · Rosters · Tac Ops · Deployment','任务 · 编成 · 战术行动 · 部署')+'</span></div>'+
 button('field:begin',(briefings[team.slug]?tr('Resume setup','继续准备'):tr('Set up game','开始准备'))+icon('right'),'outline primary')+'</section>'
}
function gameMapLink(g){
 return '<div class="gameMap">'+button(g.flow?.layout?'field:live':'field:maps',icon('target')+(g.flow?.layout?mapName(g.flow.layout):tr('Deployment maps','部署地图')),'text')+
 mpBtn('descent',tr('Descent','深入地下')+(g.descent?' '+(g.descent.id-1):''),'text')+
 (g.flow?.mission?button('field:missionInfo',title(critNames[g.flow.mission])+icon('book'),'text'):'')+'</div>'
}
function newBriefing(){
 const away=drafts[team.slug]?.slug||teams.find(t=>t.slug!==team.slug).slug
 return {step:0,away,mission:0,initiative:-1,homeZone:'A',layout:{zone:0,number:1},picks:[null,null],secret:[null,null]}
}
function sources(n){
 const slug=n?brief.away:team.slug
 const choices=[],custom=drafts[team.slug]
 if(n&&custom?.slug===slug&&custom.roster.rows.length)choices.push(['custom',tr('Opponent draft','对手草稿'),custom])
 if(working(slug).roster.rows.length)choices.push(['working',tr('Current roster','当前编成'),working(slug)])
 for(const x of namedFor(slug))choices.push(['saved-'+x.id,x.name,x])
 choices.push(['example',tr('Example roster','示例编成'),{slug,roster:exampleRoster(slug),equipment:[]}])
 return choices
}
function selectLineup(n,id){
 const choices=sources(n),[key,,data]=choices.find(x=>x[0]===id)||choices[0]
 const {slug,roster,equipment}=data
 brief.picks[n]=cloneRoster({key,slug,roster,equipment})
 brief.secret[n]=null
}
function lineupCheck(pick){return inspectRoster(get(pick.slug),pick.roster,pick.equipment,lang)}
function lineupPanel(n){
 const pick=brief.picks[n],{key,slug,roster,equipment}=pick,d=get(slug),v=lineupCheck(pick)
 const choices=sources(n).map(([k,name])=>[k,name])
 if(!choices.some(([k])=>k===key))choices.unshift([key,tr('Setup copy','准备阶段副本')])
 const items=itemList(d)
 return '<section class="lineup">'+fieldSelect('lineup'+n,playerName(n)+' · '+loc(d.title),choices,key)+
 '<small class="'+(v.ok?'checked':'warning')+'">'+(v.ok?tr('Checked','已通过'):v.errors.map(esc).join(' · '))+'</small>'+
 '<details><summary>'+roster.rows.length+tr(' operatives',' 名特工')+' · '+equipment.length+' / '+v.limit+tr(' equipment',' 项装备')+'</summary>'+
 roster.rows.map(row=>{const source=get(row.from||slug);return '<div>'+short(source.ops[row.i])+'<small>'+esc(kitLabel(source,row.i,row.k,lang))+'</small></div>'}).join('')+
 '<b>'+equipment.map(k=>title(items.find(x=>x.key===k)?.name||[k,k])).join(' · ')+'</b></details></section>'
}
function briefMission(){
 const options=critNames.map((pair,i)=>[i,(i?i+' · ':'')+loc(pair)])
 const initiative=brief.initiative
 return '<div class="mapPick">'+fieldSelect('enemyTeam',tr('Opponent','对手'),teams.map(d=>[d.slug,loc(d.title)]),brief.away)+fieldSelect('initial',tr('Setup initiative','布置先手'),[[-1,tr('Roll off…','请对掷…')],[0,playerName(0)],[1,playerName(1)]],initiative)+'</div>'+
 '<div class="briefNote">'+tr('Roll off. The winner chooses who has initiative. That player chooses a drop zone.','对掷胜者指定先手方。先手方选择降落区。')+(initiative<0?'':' '+tr('Re-roll card · ','重掷卡 · ')+playerName(1-initiative))+'</div>'+
 '<div class="drawMission">'+fieldSelect('missionPick',tr('Shared Crit Op','共同关键行动'),options,brief.mission)+button('field:random',tr('Random 1–9','随机 1–9'),'outline')+'</div>'+
 '<div class="briefNote" aria-live="polite">'+title(missionNotes[brief.mission])+'</div>'+mapPicker(brief.layout)+'<div class="boardHost">'+diagramBoard(brief.layout)+'</div>'
}
function tacPanel(){
 if(privateSide<0)return '<div class="briefNote">'+tr('Pass the device. Pick privately, then lock and pass it back. Reveal each choice in Mission scoring when its condition is met.','轮流使用设备。秘密选择并锁定后交还设备。满足公开条件时，在任务计分页分别公开。')+'</div>'+
 [0,1].map(n=>button('field:private:'+n,playerName(n)+' · '+(brief.secret[n]===null?tr('Choose privately','秘密选择'):tr('Locked · review','已锁定 · 查看'))+icon('right'),'outline privatePick')).join('')
 const n=privateSide,p=brief.picks[n],current=brief.secret[n]||0
 const groups=teamOptions(p.slug,p.roster.rows)
 return fieldSelect('hiddenTac',playerName(n)+' · '+loc(get(p.slug).title),[[0,tr('Choose at the table','在桌面上选择')],...groups.flatMap(k=>tacGroups[k].ids.map(i=>[i,groupLabel(k)+' · '+loc(tacNames[i])]))],current)+
 '<div id="tacHelp">'+tacHelp(current)+'</div>'+button('field:lock',tr('Lock and hide','锁定并隐藏'),'outline primary')
}
function tacHelp(n){
 return n?'<div class="briefNote">'+esc(loc(guideDetails[tacTopics[n]].condition))+'</div>'+button('topic:'+tacTopics[n],tr('View rules','查看规则'),'text'):''
}
function deploymentSizes(total){
 const size=Math.ceil(total/3),result=[]
 while(total>0){result.push(Math.min(size,total));total-=size}
 return result.join(' + ')
}
function deployPanel(){
 return '<div class="briefNote">'+title(critNames[brief.mission])+' · '+mapName(brief.layout)+'<br>'+playerName(brief.initiative)+tr(' deploys first. Alternate equipment, then groups on Conceal. Adjust for special deployment rules.','先部署。交替放置装备，再交替分组部署，初始为隐匿命令。如有特殊部署规则请调整。')+'</div>'+
 fieldSelect('homeZone',tr('Your drop zone','我方降落区'),[['A','A'],['B','B']],brief.homeZone)+
 brief.picks.map((p,n)=>'<div class="zoneLine"><b>'+((brief.homeZone==='A')!==!!n?'A':'B')+' · '+playerName(n)+'</b> '+title(get(p.slug).title)+'<strong>'+deploymentSizes(p.roster.rows.length)+'</strong></div>').join('')+
 '<div class="boardHost">'+diagramBoard(brief.layout)+'</div>'
}
function paintBrief(keep=false){
 const y=keep?modal.scrollTop:0,step=brief.step
 const titles=[tr('Mission','任务'),tr('Rosters','编成'),tr('Tac Ops','战术行动'),tr('Deployment','部署')]
 const rail='<div class="briefSteps">'+titles.map((t,i)=>'<span class="'+(step===i?'active':'')+'">'+(i+1)+' '+t+'</span>').join('')+'</div>'
 const body=[briefMission,()=>'<div class="briefNote">'+tr('Choose from saved or example rosters. Selections are copied. Reveal both rosters, then equipment.','选择收藏或示例编成，使用独立副本。双方同时公开编成，再公开装备。')+'</div>'+lineupPanel(0)+lineupPanel(1),tacPanel,deployPanel][step]()
 const enabled=[()=>brief.initiative>=0,()=>brief.picks.every(p=>lineupCheck(p).ok),()=>brief.secret.every(n=>n!==null),()=>true][step]()
 const next=step===3?tr('Start deployment','开始部署'):tr('Next','下一步')
 const foot='<div class="briefFoot">'+(step?button('field:back',tr('Back','返回'),'outline'):button('field:fresh',tr('Reset setup','重置准备'),'text'))+
 (privateSide<0?'<button class="outline primary" data-do="field:next" '+(enabled?'':'disabled')+'>'+next+icon('right')+'</button>':'')+'</div>'
 popup(tr('Setup · ','准备 · ')+title(team.title),rail+'<div class="briefBody">'+body+'</div>'+foot,'briefing wizard')
 modal.scrollTop=y
 saveBriefings()
}
function startBriefingGame(){
 const s=team.slug
 if(battles[s]||brief.picks[0].slug!==s||brief.initiative<0||!brief.picks.every(p=>p&&lineupCheck(p).ok)||brief.secret.includes(null))return
 const [home,away]=brief.picks,g=makeBattle(team,home.roster,home.equipment)
 beginSequence(g);addOpponent(g,away)
 g.initiative=brief.initiative
 Object.assign(g.flow,{mission:brief.mission,tac:[0,0],sealed:[...brief.secret],layout:{...brief.layout,edition:2026},homeZone:brief.homeZone,snapshot:home.key!=='working'})
 advancePhase(g)
 battles[s]=g;battleHistory[s]=[]
 localStorage.setItem('fieldguide.games.v1',JSON.stringify(battles))
 delete briefings[s];saveBriefings();modal.close();render();window.scrollTo(0,0)
}
function backBriefing(){
 if(!modal.matches('.wizard')||!brief||(!brief.step&&privateSide<0))return false
 if(privateSide>=0)privateSide=-1
 else brief.step--
 paintBrief()
 return true
}
function activeLayout(){return modal.matches('.wizard')?brief.layout:mapState}
function fieldAction([cmd,id]){
 if(cmd==='term')return refAction('topic:'+id,rulePanel.open)
 if(cmd==='shelf'||cmd==='expand'){
  if(cmd==='shelf'){shelfIndex=+id;mainIndex.g=-1;mainIndex.q=''}
  else shelfExpanded=!shelfExpanded
  render();return
 }
 if(cmd==='maps'||cmd==='live'){
  resetMapUI()
  if(cmd==='live')mapState={...battles[team.slug].flow.layout}
  mapsDialog(cmd==='live');return
 }
 if(cmd==='missionInfo'){
  const m=battles[team.slug].flow.mission
  popup(title(critNames[m]),'<p>'+title(missionNotes[m])+'</p>');return
 }
 if(['flip','zoom','hide','piece'].includes(cmd))return boardAction(cmd,id)
 if(cmd==='begin'||cmd==='fresh'){
  if(battles[team.slug])return
  resetMapUI();privateSide=-1
  if(cmd==='fresh')delete briefings[team.slug]
  brief=briefings[team.slug] ||= newBriefing()
  if(brief.layout.zone&&!brief.layout.edition)brief.step=0
  brief.layout.edition=2026
 }else if(cmd==='random')brief.mission=1+Math.floor(Math.random()*9)
 else if(cmd==='back')return backBriefing()
 else if(cmd==='next'){
  if(brief.step===3)return startBriefingGame()
  if(!brief.step)for(const n of [0,1])if(!brief.picks[n])selectLineup(n)
  brief.step++
 }else if(cmd==='private')privateSide=+id
 else if(cmd==='lock'){brief.secret[privateSide]=+$('#hiddenTac').value;privateSide=-1}
 paintBrief(cmd==='random')
}
document.addEventListener('change',e=>{
 const {id,value}=e.target
 if(!modal.contains(e.target)||!modal.matches('.briefing'))return
 if(id==='mapZone'||id==='mapNumber'){
  const layout=activeLayout()
  if(id==='mapZone')layout.zone=+value
  else layout.number=+value
  resetMapUI()
  if(modal.matches('.maps'))return mapsDialog()
 }else if(id==='initial')brief.initiative=+value
 else if(id==='missionPick')brief.mission=+value
 else if(id==='homeZone')brief.homeZone=value
 else if(id==='enemyTeam'){brief.away=value;brief.picks[1]=brief.secret[1]=null}
 else if(id.startsWith('lineup'))selectLineup(+id.at(-1),value)
 else if(id==='hiddenTac'){$('#tacHelp').innerHTML=tacHelp(+value);linkTerms($('#tacHelp'));return}
 else return
 paintBrief(true)
})
