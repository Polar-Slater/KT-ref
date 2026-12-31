// A game owns a snapshot. Editing a roster must never move damage to another operative.
const battles=JSON.parse(localStorage.getItem('fieldguide.games.v1')||'{}')
const battleHistory={}
function makeBattle(d,roster,equipment){
 const state=JSON.parse(JSON.stringify({roster,equipment}))
 state.units=state.roster.rows.map(row=>{
  const stats=get(row.from||d.slug).ops[row.i].stats[0]
  const apl=Number(stats[0]),max=Number(stats[3])
  return {apl,max,hp:max,ap:apl,engage:false,spent:false,note:''}
 })
 return {...state,slug:d.slug,tp:1,initiative:-1,cp:[2,2],vp:[0,0],finished:false}
}
function health(u){
 return !u.hp?tr('Incapacitated','残废'):u.hp*2<u.max?tr('Injured','受创'):u.hp<u.max?tr('Wounded','受伤'):''
}
function battleCounter(field,n,name,value,max,locked,caption){
 const change=step=>'<button data-do="game:'+field+':'+n+':'+step+'" aria-label="'+esc(caption+' '+name+(step>0?' +1':' −1'))+'" '+(locked||(step<0?value<=0:value>=max)?'disabled':'')+'>'+(step>0?'+':'−')+'</button>'
 return '<div class="counter '+field+'">'+change(-1)+'<span><small>'+name+'</small><b>'+value+(field==='hp'?'<em> / '+max+'</em>':'')+'</b></span>'+change(1)+'</div>'
}
function battleUnit(g,u,n){
 const side=activeSide(g),row=side.roster.rows[n],d=get(row.from||side.slug||team.slug),{i,k}=row,o=d.ops[i]
 const id=String(n+1).padStart(2,'0'),cap=id+' '+loc(o.name)
 const locked=g.finished||!u.hp
 const toggle=(cmd,txt,cls)=>'<button class="'+cls+'" data-do="game:'+cmd+':'+n+'" '+(locked?'disabled':'')+'>'+txt+'</button>'
 return '<section class="fighter '+(!u.hp?'out':u.spent?'spent':'')+'">'+
 '<div class="fighterHead">'+button('game:card:'+n,'<span class="portrait">'+img(d.slug,i,k)+'</span><span><strong><b class="serial">'+id+'</b> '+short(o)+'</strong><small>'+esc(kitLabel(d,i,k,lang))+'</small></span>','fighterProfile')+
 button('game:note:'+n,icon('file'),'battleNote'+(u.note?' marked':''),tr('Status notes','状态备注'))+'</div>'+
 (casualtyLabel(g,u,n)?'<div class="healthFlag">'+casualtyLabel(g,u,n)+'</div>':'')+
 (u.note?'<div class="fieldNote">'+esc(u.note)+'</div>':'')+
 '<div class="healthLine"><span style="width:'+100*u.hp/u.max+'%"></span></div>'+
 '<div class="fighterControls">'+battleCounter('hp',n,tr('Wounds','耐伤'),u.hp,u.max,g.finished,cap)+
 battleCounter('ap',n,'AP',u.ap,u.apl+1,locked||u.spent,cap)+
 '<div class="battleTokens">'+toggle('order',u.engage?tr('Engage','交战'):tr('Conceal','隐匿'),u.engage?'engage':'conceal')+
 toggle('ready',u.spent?tr('Expended','待机'):tr('Ready','就绪'),u.spent?'expended':'ready')+'</div></div>'+
 mpUnitControl(g,u,n)+gameEffects(g,u,n)+counterButton(g,u,n)+(health(u)?'<div class="healthFlag '+(u.hp*2<u.max?'danger':'')+'">'+health(u)+'</div>':'')+'</section>'
}
function battleView(){
 const s=team.slug,g=battles[s],roster=currentRoster(),hasTeam=!!roster.rows.length
 if(!g){
  if(editingOpponent&&drafts[s])return opponentEditor()
  return '<div class="mpPicker">'+mpBtn('hub',icon('map')+tr('Select mission pack or season','选择任务包或赛季')+icon('right'))+'</div>'+briefingBanner()+'<section class="panel battleIntro"><h3>'+icon('target')+tr('Game tracker','对战记录')+'</h3><p>'+
   (hasTeam?tr('Start with a copy of this roster. This device saves one game per team.','使用当前编成的副本开始对战。本机为每支小队保存一场对战。'):tr('Add operatives or load an example in Roster to start a game.','请先在编成中添加特工或载入示例，再开始对战。'))+'</p>'+
   (hasTeam?'<div class="battleReview">'+rosterStatus()+'</div>'+opponentSetup():'')+
   '<div class="rosterBar">'+(hasTeam&&drafts[s]?.roster.rows.length!==0?button('game:guided',tr('Guided · Approved Ops 2026','引导对战 · 认证行动 2026'),'outline primary')+button('game:start',tr('Manual game','手动对战'),'outline'):'')+
   button('showRoster',tr('Open roster','查看编成'),'outline')+'</div></section>'
 }
 const side=activeSide(g)
 const ready=side.units.filter(u=>u.hp&&!u.spent).length,alive=side.units.filter(u=>u.hp).length
 const teams=[tr('You','我方'),tr('Opponent','对手')]
 const changed=!g.flow?.snapshot&&(JSON.stringify(g.roster)!==JSON.stringify(roster)||JSON.stringify(g.equipment)!==JSON.stringify(gear[s]||[]))
 const disabled=g.finished||g.flow&&![0,2].includes(g.flow.phase)?'disabled':''
 if(g.pack&&!g.flow)return '<div class="battle">'+mpGame(g)+mpPackBar(g)+sideTabs(g)+
 (g.pack.heroes?mpBtn('heroes',tr('Player operatives','玩家特工')+' · '+g.pack.heroes.filter(u=>u.hp).length+'/3')+diceMode():
 reserveControl(g,side)+playTools(g,side)+'<div class="fighters">'+side.units.map((u,n)=>battleUnit(g,u,n)).join('')+'</div>')+
 '<div class="battleFoot">'+button('game:reset',tr('New game','新对战'),'outline')+'</div></div>'
 return '<div class="battle">'+(g.pack?mpGame(g):gameMapLink(g))+
 '<div class="battleTop"><strong>'+tr('Turning point','转折点')+' <b>'+g.tp+'</b><small> / 4</small></strong>'+
 button('dice:open',tr('Dice','骰子'),'outline')+
 '<button class="outline" data-do="game:undo" '+(battleHistory[s]?.length?'':'disabled')+'>'+tr('Undo','撤销')+'</button>'+
 (g.flow?'':button(g.finished?'game:resume':'game:advance',g.finished?tr('Resume','继续对战'):g.tp===4?tr('Finish game','结束对战'):tr('Next turn','下一转折点'),'outline primary'))+'</div>'+(g.flow?phaseBar(g):'')+
 (g.finished?'<div class="result">'+tr('Final score','最终比分')+'　'+g.vp[0]+' – '+g.vp[1]+'</div>':'')+
 '<div class="scoreGrid">'+teams.map((name,n)=>'<section class="score '+(n===0?'friendly':'enemy')+'">'+
 '<button class="priority" data-do="game:initiative:'+n+'" aria-pressed="'+(g.initiative===n)+'" '+disabled+'><strong>'+name+'</strong><span>'+icon('target')+tr('Initiative','先手')+'</span></button>'+
 '<div>'+['vp','cp'].map(field=>g.flow&&field==='vp'?button('game:score:'+n,'<small>VP</small> <b>'+g.vp[n]+'</b>'+icon('right'),'scoreLink'):field==='vp'&&g.opponent?battleCounter('vp',n,tr('Other VP','其他 VP'),g.otherVP[n],99,g.finished,name):battleCounter(field,n,field.toUpperCase(),g[field][n],99,g.finished,name)).join('')+'</div>'+sideScore(g,n)+'</section>').join('')+'</div>'+
 sideTabs(g)+reserveControl(g,side)+playTools(g,side)+
 '<div class="battleSummary">'+(g.opponent?'<strong>'+tr('Operatives','特工')+' · '+playerName(g.side)+'</strong>':'<strong>'+ready+' / '+alive+' '+tr('ready','就绪')+'</strong><span>'+tr('Out','残废')+' · '+(side.units.length-alive)+'</span>')+
 button('markers:'+side.slug,icon('grid')+tr('Tokens','指示物'),'text')+button('game:help',tr('How to track','操作说明'),'text')+'</div>'+
 (changed?'<div class="warning">'+tr('Roster changed. This game still uses the original lineup.','编成已变更，本场对战仍使用开局时的阵容。')+'</div>':'')+
 '<div class="fighters">'+side.units.map((u,n)=>battleUnit(g,u,n)).join('')+'</div>'+
 '<div class="battleFoot"><span>'+tr('Saved on this device','已保存在本机')+'</span>'+button('game:reset',tr('New game','新对战'),'outline')+'</div></div>'
}
function battleConfirm(title,body,cmd,ok){
 popup(title,'<p>'+body+'</p><div class="rosterBar">'+button('close',tr('Cancel','取消'),'outline')+button('game:'+cmd,ok,'outline primary')+'</div>')
}
function battleAction(cmd){
 if(!cmd.startsWith('game:'))return false
 const [,act,index,delta]=cmd.split(':'),n=Number(index),s=team.slug
 const g=battles[s],side=g&&activeSide(g),u=side?.units[n],history=battleHistory[s] ||= []
 if(g&&!g.finished&&((act==='hp'&&u?.hp===1&&+delta===-1)||act==='out')&&u?.hp&&!u.frenzy&&rawRescue(g,n))return true
 if(act==='kill'){killDialog(g,n);return true}
 if(g&&missionDialog(g,act,n))return true
 if(act==='help'){
  const dual=g.opponent?'<p>'+tr('Switch teams using the two roster tabs. The Kill row shows grade and eligible enemy losses. Zero wounds count immediately. Healing reverses that loss. Use the note icon to mark a casualty or count a living operative for a special rule. Tap Kill to override a grade.','点击小队标签切换双方。击杀栏显示等级和计入的敌方损失。耐伤降至零时自动计分，恢复后撤回。点击备注图标可标记残废，或根据特殊规则把存活特工计入损失。点击击杀可手动修正等级。')+'</p>':''
  popup(tr('Game tracker','对战记录'),'<p>'+tr('Tap or type dice (e.g. 6431), then Add. Auto-roll can fill the remaining dice. Set Re-rolls & effects to Manual to enter physical rolls for both teams.','可点选骰点，或输入 6431 等点数后点击添加。剩余骰子可以自动掷出。将“重掷与效果”设为“手动输入”即可为双方记录实际骰点。')+'</p>'+(g.opponent?'<p>'+tr('Attack opens the selected loadout against an enemy. Choose conditions, roll or enter the dice, then apply the result. The tracker resolves supported modifiers for both sides. Dice alone is a scratchpad.','点击攻击，选择敌人与适用条件，掷骰或输入骰点，再应用结果。系统自动结算双方已支持的修正。单独的骰子工具只用于检定。')+'</p>':'')+(g.flow?'<p>'+tr('Open VP → Mission scoring to calculate both players’ scores from the board events.','点击 VP → 任务计分，按战场事件计算双方得分。')+'</p>':'')+dual+'<p>'+(g.flow?tr('Choose initiative, then confirm Ready to receive CP and refresh survivors once. Tap VP to enter points per turn. The primary bonus is half its total, rounded up, added at the end.','选择先手后确认就绪，每转折点仅结算一次 CP 并重置存活特工。点击 VP 填写各转折点得分。终局时主要行动额外计入其总分的一半，向上取整。'):g.opponent?tr('Tap the player with initiative. Adjust CP and Other VP manually. Total VP includes Kill Op.','点击玩家选择先手，手动调整 CP 和其他 VP，总分已包含击杀得分。'):tr('Tap a player to mark initiative. Adjust victory points (VP) and command points (CP) manually, including gains at the start of each turning point. Both sides start with 2 CP.','点击玩家标记先手。双方初始各有 2 CP。请手动调整胜利点（VP）和指挥点（CP），包括每个转折点开始时获得的点数。'))+'</p><p>'+
   tr('Tap an operative’s name for weapons and equipment. Tap the page icon for notes. Toggle the order and Ready / Expended separately. Marking an operative expended clears its action points (AP).','点击特工姓名查看武器和装备，点击文档图标记录状态。命令和就绪状态可分别切换，进入待机时行动点（AP）归零。')+'</p><p>'+
   tr('Below half wounds shows Injured. At zero the operative is out. Resolve effects outside the listed modifiers at the table. Advancing readies survivors and restores AP, keeping wounds, orders, notes and scores.','耐伤低于一半时显示受创，降至零时标记为残废。未列出的特殊效果需在桌面上结算。进入下一转折点时，存活特工恢复就绪和行动点，保留耐伤、命令、备注和比分。')+'</p>')
  return true
 }
 if(act==='reset'){
  battleConfirm(tr('Replace this game?','替换当前对战？'),tr('Clear the current game and return to setup. Your roster and equipment will be kept.','清除本场进度并返回准备界面，保留编成和装备。'),'clear',tr('New game','新对战'))
  return true
 }
 if(act==='advance'){
  if(g.tp===4)battleConfirm(tr('Finish game?','结束对战？'),tr('Save the final score. You can resume to make corrections.','保存最终比分。可继续对战以修改记录。'),'finish',tr('Finish','结束'))
  else if(g.flow)battleConfirm(tr('Next turning point?','进入下一转折点？'),tr('Review this turn’s scores first. Select initiative again before gaining CP and readying operatives.','请先核对本转折点得分。下一转折点选择先手后再获得 CP 并让特工就绪。'),'next',tr('Advance','确认'))
  else battleConfirm(tr('Next turning point?','进入下一转折点？'),tr('Ready surviving operatives and restore AP. Choose initiative and adjust CP manually.','所有存活特工恢复就绪和行动点。请重新选择先手并手动调整指挥点。'),'next',tr('Advance','确认'))
  return true
 }
 if(act==='card'){
  previewMember(n,side.roster,side.equipment,get(side.slug))
  if(g.opponent&&!g.finished&&u.hp&&sideAt(g,1-g.side).units.some(v=>v.hp)){
   for(const b of modal.querySelectorAll('.diceWeapon')){
    b.dataset.do='play:open:'+n+':'+b.dataset.do.split(':').pop()
    b.title=b.ariaLabel=tr('Resolve attack','结算攻击')
   }
  }
  return true
 }
 if(act==='note'){
  popup(tr('Status notes','状态备注')+' · '+(n+1),casualtyField(g,u,n)+'<div class="rosterBar"><input inputmode="text" id="fieldNote" maxlength="140" placeholder="'+tr('e.g. Guard, +1 APL','例如：戒备、APL +1')+'" value="'+esc(u.note)+'" '+(g.finished?'readonly':'')+'>'+
    (!g.finished&&u.hp?button('game:out:'+n,tr('Set to 0 wounds','耐伤归零'),'outline'):'')+
    (g.finished?'':button('game:saveNote:'+n,tr('Save','保存'),'outline primary'))+'</div>')
  if(matchMedia('(pointer:fine)').matches)$('#fieldNote').focus()
  else modal.querySelector('.dialogtop button').focus()
  return true
 }
 if(act==='start'||act==='guided'){
  if(g||!currentRoster().rows.length||drafts[s]?.roster.rows.length===0)return true
  battles[s]=makeBattle(team,currentRoster(),gear[s]||[])
  if(act==='guided')beginSequence(battles[s])
  if(drafts[s])addOpponent(battles[s],drafts[s])
  history.length=0
 }else if(act==='side'&&g.opponent){
  g.side=n
 }else if(act==='clear'){
  delete battles[s]
  history.length=0
 }else if(act==='undo'){
  if(!history.length)return true
  battles[s]=history.pop()
  if(g.opponent)battles[s].side=g.side
 }else{
  if(!g||g.finished&&act!=='resume')return true
  // Manual Ready rolls must all finish before changing CP, wounds or turn.
  if(manualDice&&(act==='step'&&g.flow?.phase===2&&g.initiative!==-1||act==='next'&&g.tp<4&&!g.flow)){
   const next=cloneRoster(g),advance=act==='step'?advancePhase:newTurn
   advance(next,()=>{recordExchange(next);if(act==='next')window.scrollTo(0,0)})
   return true
  }
  const prior=JSON.stringify(g)
  if(act==='grade'&&g.opponent)g.gradeOverride[n]=+delta?Number(delta)-1:null
  if(act==='reserve')side.reserveUsed=side.reserveUsed===g.tp?null:g.tp
  if(act==='step')advancePhase(g)
  if(act==='choose')g.flow.primary[n]=Number(delta)
  if(act==='countered'){u.countered=true;if(u.frenzy)u.hp=0}
  if(act==='record'){
   const [, , ,turn,op,points]=cmd.split(':').map(Number)
   if(g.opponent&&op===2)return true
   const row=g.flow.scores[n][turn]
   const max=(op===2?5:6)-tally(g,n).sums[op]+row[op]
   if(turn<g.tp&&Number.isInteger(points)&&points>=0&&points<=max)row[op]=points
  }
  if(act==='saveNote'||act==='out'){
   u.note=$('#fieldNote').value.trim()
   if($('#countOut'))u.countOut=$('#countOut').checked
  }
  if(act==='initiative')g.initiative=g.initiative===n?-1:n
  if(act==='vp'||act==='cp'){
   const values=act==='vp'&&g.opponent?g.otherVP:g[act]
   values[n]=Math.max(0,Math.min(99,values[n]+Number(delta)))
  }
  if(act==='order'&&u.hp&&!u.frenzy)u.engage=!u.engage
  if(act==='ready'&&u.hp){
   u.spent=!u.spent;u.ap=u.spent?0:aplValue(u)
   if(u.spent){
    afterExpended(g,g.side||0,n)
    if(u.frenzy)u.hp=0
    if(u.stun)u.stun=false
    if(u.mindburn)u.mindburn=false
   }
  }
  if(act==='ap'&&!u.spent&&u.hp)u.ap=Math.max(0,Math.min(u.apl+1,u.ap+Number(delta)))
  if(act==='hp'||act==='out'){
   u.hp=act==='out'?0:Math.max(0,Math.min(u.max,u.hp+Number(delta)))
   if(!u.hp){u.spent=true;u.ap=0;clearCombatTokens(u)}
  }
  if(act==='next'&&g.tp<4)newTurn(g)
  if(act==='finish'){g.finished=true;for(const unit of allUnits(g))if(unit.frenzy)unit.hp=0}
  if(act==='resume')g.finished=false
  refreshScore(g)
  if(JSON.stringify(g)!==prior)history.push(JSON.parse(prior))
  if(history.length>20)history.shift()
 }
 localStorage.setItem('fieldguide.games.v1',JSON.stringify(battles))
 if(act==='grade'){render();killDialog(g,n);return true}
 if(act==='record'){render();showScores(g,n);return true}
 if(modal.open)modal.close()
 render()
 if(act==='side'&&$('.sideTabs').getBoundingClientRect().top<=1)$('.sideTabs').scrollIntoView()
 if(['next','start','guided','clear','finish'].includes(act))window.scrollTo(0,0)
 return true
}
