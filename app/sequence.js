// Mission scoring and prompts are optional. v1.7 saves remain free-form games.
function beginSequence(g){
 g.flow={phase:0,previous:-1,primary:[-1,-1],initiative:[],scores:[[],[]]}
 for(const side of g.flow.scores)for(let t=0;t<4;t++)side.push([0,0,0])
}
const playerName=n=>n?tr('Opponent','对手'):tr('You','我方')
const objectiveNames=()=>[tr('Crit','关键'),tr('Tac','战术'),tr('Kill','击杀')]
const hasPrimary=g=>g.flow.primary.every(n=>n>=0)
function tally(g,n){
 const sums=g.flow.scores[n].reduce((tot,row)=>tot.map((v,i)=>v+row[i]),[0,0,0])
 const otherGrade=g.flow.scores[1-n].reduce((sum,row)=>sum+row[2],0)
 const lead=g.finished&&sums[2]>otherGrade?1:0
 const points=[sums[0],sums[1],sums[2]+lead]
 const bonus=g.finished?Math.ceil((points[g.flow.primary[n]]||0)/2):0
 return {sums,lead,bonus,total:points.reduce((a,b)=>a+b,0)+bonus}
}
function refreshScore(g){
 if(g.pack&&!g.flow){g.vp=mpResult(g).vp;return}
 if(g.opponent)updateKills(g)
 if(g.flow)g.vp=[0,1].map(n=>tally(g,n).total)
}
function advancePhase(g,done){runDice(phaseSteps(g),done)}
function* phaseSteps(g){
 const f=g.flow
 if(f.phase===0&&g.initiative===-1||f.phase===2&&g.initiative===-1)return
 if(f.phase===1){f.previous=g.initiative;g.initiative=-1}
 if(f.phase===2){
  f.initiative.push(g.initiative)
  for(const n of [0,1]){
   g.cp[n]+=g.tp===1||g.initiative===n?1:2
   const side=sideAt(g,n)
   yield* readyEffects(g,side);yield* readyAbilities(g,side)
   if(g.tp===1&&side?.slug==='hearthkyn-salvagers'&&side.roster.rows.some(row=>row.i===9))g.cp[n]++
  }
  for(const u of allUnits(g))if(u.hp){u.spent=false;u.ap=aplValue(u);u.countered=false;if(u.poisonTick)u.poisonTick=false}
 }
 if(f.phase===3&&!hasPrimary(g))return
 if(f.phase<5)f.phase++
}
function newTurn(g,done){runDice(turnSteps(g),done)}
function* turnSteps(g){
 g.tp++
 if(g.flow){
  g.flow.previous=g.initiative
  g.flow.phase=2
 }else{
  for(const side of [g,g.opponent])yield* readyAbilities(g,side)
  for(const u of allUnits(g))if(u.hp){u.spent=false;u.ap=aplValue(u);u.countered=false;if(u.poisonTick)u.poisonTick=false}
 }
 g.initiative=-1
}
function phaseBar(g){
 const f=g.flow,p=f.phase
 const phases=[tr('Set up','布置战场'),tr('Deployment','部署'),tr('Initiative','先手'),tr('Gambits','战略计划'),tr('Firefight','交战'),tr('Scoring','计分')]
 const choose=p===0||p===2
 const next=[phases[1],tr('Begin TP 1','开始第 1 转折点'),tr('Ready & gain CP','就绪并获得 CP'),phases[4],phases[5]][p]
 const tie=f.previous<0?'':tr(' Tie winner · ',' 平局胜方 · ')+playerName(1-f.previous)
 const desc=[
  tr('Agree on terrain, the Crit Op and markers. Roll off. Tap the player chosen for initial initiative. They choose a drop zone. The other player takes the re-roll card.','确认地形、关键行动和目标标识。掷骰后点击获得初始先手的一方，由其选择降落区，另一方获得重掷卡。'),
  tr('Reveal rosters, then equipment. Secretly select Tac Ops. Initiative goes first. Alternate placing equipment items, then deploy in thirds, rounding up, with Conceal orders.','依次公开编成和装备，秘密选择战术行动。先手方先放置，双方逐件交替放置装备，再轮流部署各自三分之一的特工（向上取整），使用隐匿命令。'),
  tr('Roll off, resolve team rules and play initiative cards. Tap the player chosen by the winner.','掷骰争夺先手，先处理小队规则，再打出先手卡。点击胜者指定的先手方。')+tie+
    (g.tp<4?tr(' Roll loser takes ±','。掷骰负方获得 ±')+g.tp+tr(' card.',' 卡。'):'')+
    (g.tp===1?tr(' Both gain 1 CP.',' 双方各获得 1 CP。'):tr(' Gain 1 CP with initiative, 2 without.',' 先手方获得 1 CP，另一方获得 2 CP。')),
  (g.tp===1?tr('Pass the device to record each secret Primary Op. ','轮流使用本机秘密记录各自的主要行动。'):'')+tr('Starting with initiative, alternate strategic gambits until both pass in succession.','从先手方开始，轮流执行战略计划，直至双方连续跳过。'),
  tr('Alternate activations from the initiative player. Track orders and AP below. Mark each operative expended when done.','从先手方开始轮流激活，在下方记录命令和行动点。激活结束后标记为待机。'),
  tr('Resolve end-of-turn effects. Tap VP to check both scorecards. Enter only new points earned this turn.','结算转折点结束时的效果。点击 VP 核对双方计分表，只填写本转折点新增的分数。')
 ]
 if(g.pack?.i===2024){
  desc[0]=tr('Agree terrain, select the 2024 layout and roll off. The winner assigns initiative. Choose zones and prepare your Tac Ops.','确认地形并选择 2024 布局。对掷胜者指定先手，选择降落区并准备战术行动。')
  if(g.tp===1){
   phases[2]=tr('Scouting','侦察')
   desc[2]=tr('Reveal secret scouting choices together. Apply their effects and tap the player with initiative.','同时公开秘密侦察选择，结算效果后点击获得先手的玩家。')
  }else desc[2]=tr('Roll off for initiative. On ties the previous non-initiative player chooses. No initiative cards.','对掷决定先手，平局由上回合后手方选择。不使用先手卡。')
 }
 const disabled=(choose&&g.initiative===-1)||(p===3&&!hasPrimary(g))
 const cta=g.finished?button('game:resume',tr('Resume','继续对战'),'outline'):p===5?button('game:advance',g.tp===4?tr('Reveal & finish','揭晓并结算'):tr('Next turn','下一转折点'),'outline primary'):
  '<button class="outline primary" data-do="game:step" '+(disabled?'disabled':'')+'>'+next+icon('right')+'</button>'
 const secrets=p===3&&g.tp===1?'<div class="secretPicks">'+[0,1].map(n=>button('game:secret:'+n,playerName(n)+' · '+(f.primary[n]<0?tr('Choose primary','选择主要行动'):tr('Locked in','已选择')),'outline')).join('')+'</div>':''
 const rail=phases.map((phase,i)=>'<span title="'+phase+'" class="'+(i===p?'current':i<p?'passed':'')+'"></span>').join('')
 return '<div class="flowPanel"><div class="phaseRail" aria-hidden="true">'+rail+'</div><div class="flowLine"><strong>'+ (g.finished?tr('Game over','对战结束'):phases[p])+'</strong>'+
 button('game:refs',tr('Errata','勘误'),'text')+cta+'</div>'+
 (g.finished?finalBreakdown(g):'<p>'+desc[p]+'</p>'+secrets+
 (p===2&&g.pack&&(g.pack.i===2025||g.tp===1)?mpBtn('cards:'+g.pack.i+':24:game',g.pack.i===2025?tr('Initiative cards','先手卡'):tr('Compare scouting','比较侦察'),'outline'):'')+
 ([3,4].includes(p)?button('game:ploys',icon('book')+(p===3?sections()[2]:sections()[3]),'text'):'')+
 (p===4?button('topic:counteract',tr('Counteract','反应'),'text'):'')+
 ([2,3,4].includes(p)?button('topic:'+(p===4?'orders':'strategy'),tr('Phase guide','阶段流程'),'text'):'')+
 (p===5?button('objective:open',tr('Mission scoring','任务计分'),'outline')+button('game:score:0',tr('Review scores','查看计分表'),'text'):''))+'</div>'
}
function finalBreakdown(g){
 return [0,1].map(n=>{
  const {lead,bonus}=tally(g,n)
  return '<p>'+playerName(n)+' · '+objectiveNames()[g.flow.primary[n]]+tr(' primary +','主要行动 +')+bonus+(lead?tr(' · Higher kill grade +1',' · 击杀等级领先 +1'):'')+'</p>'
 }).join('')
}
function showScores(g,n){
 const f=g.flow,t=tally(g,n)
 const headings=objectiveNames()
 const rows=f.scores[n].map((row,j)=>'<div class="scoreRow '+(j===g.tp-1?'current':'')+'"><b>TP '+(j+1)+'</b>'+
  row.map((v,k)=>{
   const max=(k===2?5:6)-t.sums[k]+v
   const cap='TP '+(j+1)+' '+headings[k]
   return j>=g.tp?'<span>–</span>':g.finished||g.opponent&&k===2?'<span>'+v+'</span>':selectControl('data-score="'+[n,j,k].join(':')+'"',Array.from({length:max+1},(_,i)=>String(i)),v,cap)
  }).join('')+'</div>').join('')
 popup(tr('Scorecard','计分表')+' · '+playerName(n),'<div class="scoreSheet"><div class="rosterBar">'+[0,1].map(i=>button('game:score:'+i,playerName(i)+' · '+g.vp[i]+' VP','outline'+(i===n?' primary':''))).join('')+'</div>'+
 (g.finished?'':button('objective:open',tr('Mission scoring','任务计分'),'outline'))+(g.opponent?killDetails(g,n):'')+
 '<div class="scoreRow"><b>TP</b>'+headings.map(h=>'<b>'+h+'</b>').join('')+'</div>'+rows+
 '<div class="scoreRow"><b>'+tr('Sum','小计')+'</b>'+t.sums.map(v=>'<b>'+v+'</b>').join('')+'</div>'+
 '<p>'+(g.opponent?tr('Enter new Crit and Tac points each turn. Kill shows the change in grade, including reversals. The higher grade earns 1 more VP at the end.','每转折点填写新增的关键和战术得分。击杀栏显示等级变化，复活可扣分。终局时等级较高方额外得 1 分。'):tr('Record VP gained, not running totals. Use the mission cards for Crit and Tac (6 each). Enter new Kill grades only (5 total). The higher grade earns 1 more at the end.','记录新增分数，不填累计值。关键和战术按任务卡计分，各限 6 分。击杀只填新增等级，合计上限 5 级，终局时等级较高方额外得 1 分。'))+'</p>'+
 (g.finished?finalBreakdown(g):'')+button('close',tr('Done','完成'),'outline primary')+'</div>')
}
function missionDialog(g,act,n){
 const owner=get(activeSide(g).slug||team.slug)
 if(act==='score'){showScores(g,n);return true}
 if(act==='secret'){
  popup(playerName(n)+' · '+tr('Primary Op','主要行动'),'<p>'+tr('Choose in private. The selection stays hidden on the scorecard until the game ends.','请单独选择。计分表将在终局揭晓所选行动。')+'</p><div class="rosterBar">'+objectiveNames().map((v,i)=>button('game:choose:'+n+':'+i,v,'outline')).join('')+'</div>')
  return true
 }
 if(act==='refs'){
  popup(title(owner.title)+' · '+tr('Rules & corrections','规则与勘误'),reviewPanel(owner)+teamLogRow(owner)+updatePanel())
  return true
 }
 if(act==='ploys'){
  const kind=g.flow.phase===3?2:3
  popup(title(owner.title),ruleDeck(owner,kind),'matchPloys')
  return true
 }
 if(act==='counter'){
  battleConfirm(tr('Record Counteract?','记录反应？'),tr('Confirm the opponent still has a ready operative. One free 1 AP action, excluding Guard. Movement and removal followed by setup are limited to 2″.','请确认对手仍有就绪特工。可免费执行一次 1 AP 行动，不可戒备，移动或移除后重新部署均不得超过 2″。'),'countered:'+n,tr('Record','记录'))
  return true
 }
 return false
}
function counterButton(g,u,n){
 if(!g.flow||g.flow.phase!==4||g.finished||!u.hp||!u.spent)return ''
 if(u.countered)return '<div class="healthFlag">'+tr('Counteracted','已反应')+'</div>'
 if(g.opponent&&!sideAt(g,1-g.side).units.some(v=>v.hp&&!v.spent))return ''
 const side=activeSide(g),either=side.slug==='warpcoven'&&side.roster.rows[n].i<=5
 if(!u.engage&&!either||activeSide(g).units.some(v=>v.hp&&!v.spent))return ''
 return button('game:counter:'+n,tr('Counteract','反应'),'text')
}
function teamLogRow(d){
 const page=teamUpdates[d.slug][lang]
 const cards=d.slug==='battleclade'?[2,13,14,15,16].map(i=>button('card:battleclade:rule:'+i,label(d.rules[i])+'<small>'+tr('Updated','已修订')+'</small>'+icon('right'),'row')).join(''):''
 return page?cards+button('doc:'+d.slug+':'+page,tr('Team errata & commentary','小队勘误与注解')+'<small>'+loc(d.updated)+'</small>'+icon('right'),'row'):
 '<p>'+tr('This team booklet has no update section.','本版小队文件没有独立的更新章节。')+'</p>'
}
function updatePanel(){
 return '<div class="panel"><h3>'+tr('Rules references','规则参考')+'</h3>'+[
 [log,1,tr('Core updates','核心规则更新')],[log,3,tr('Counteract, cover & weapon corrections','反应、掩护与武器勘误')],
 [get('ops-companion'),1,tr('Approved Ops 2026 · Tournament companion','认证行动 2026 · 锦标赛手册')],
 [get('ops-log'),1,tr('2025 card pack · Errata','2025 卡包 · 勘误')],
 [get('ops-log'),5,tr('2024 card pack · Errata','2024 卡包 · 勘误')]
 ].map(([d,p,title])=>button('doc:'+d.slug+':'+p,title+'<small>'+loc(d.updated)+'</small>'+icon('right'),'row')).join('')+'</div>'
}
function correctionLink(key,n){
 return (key?[6,17,21]:[3,9,12]).includes(n)?button('doc:warcom-core-rules:3',icon('file')+tr('Core errata · p. 3','核心勘误 · 第 3 页'),'outline'):''
}


// Reviewed changes stay next to the operative in both the roster preview and the game.
const profileCorrections={
 'battleclade:0':['Servo-arc claw hits on 3+. This is included in the profile.','伺服电弧爪命中为 3+，已计入武器属性。'],
 'battleclade:5':['Network Override can be used twice per activation on different friendlies. It cannot be used in enemy control range.','每次激活可使用两次网络覆盖，须选择不同的己方特工。在敌方控制范围内不可使用。']
}
function profileCorrection(d,i){
 const note=profileCorrections[d.slug+':'+i]
 if(!note)return reviewedProfile(d,i)
 return button('amendment:'+d.slug,icon('file')+'<span><b>'+tr('Rules update','规则更新')+' · '+d.updated[priority(d)]+'</b>'+loc(note)+'</span>'+icon('right'),'amendment')
}
