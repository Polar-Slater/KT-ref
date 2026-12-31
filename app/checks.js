// Reviewed against Battleclade's English equipment cards (pp. 7–8) and update log (p. 10).
const reserveKey='NEUROCYCLIC RESERVE CELLS'
const reviewedRules={
 'NOOSPHERIC NETWORK':[
  'Once per friendly Servitor activation, before or after an action, pay 1 AP to Transfer Power. Its APL stays the same. After that activation, before the enemy activates, another friendly Servitor may Network Counteract. Choose its order and perform a free 1 AP action, moving at most 2″. Both operatives need APL 2 or higher. A Network Counteract requires neither an Engage order nor an expended operative. A ready operative stays ready. It cannot Counteract or Network Counteract again this turning point.',
  '每名己方奴工每次激活限一次，可在一个行动前或后消耗 1 AP 转移功率。其 APL 保持不变。该次激活结束后、对手激活前，可让另一名己方奴工执行网络反应。先选择命令，再免费执行一次消耗 1 AP 的行动，期间最多移动 2″。双方奴工的 APL 均须至少为 2。网络反应无需交战命令或待机状态，就绪的奴工仍可照常激活。本转折点内，该奴工不能再次执行网络反应或反应。'],
 'COVERT GUISES':[
  'Roll a D3 when revealed. As a first-turn strategic gambit, that many friendly Battleclade operatives wholly in your drop zone can each Reposition for free, ending wholly within 3″ of your drop zone. The Technoarcheologist can only Reposition once in that Strategy phase, including Seeker of Divine Arcana.',
  '公开此装备后掷一枚 D3。在第一个转折点中，作为战略计划，选择等同于骰点数量、完全位于己方降落区内的己方战斗支队特工。每人可立即免费执行一次转移行动，结束时须完全位于己方降落区 3″ 内。科技考古学家在该战略阶段最多转移一次，包括其他规则赋予的转移。'],
 'ELECTROMANTIC CAPACITORS':[
  'Friendly Battleclade melee weapons gain Shock. While retaliating, they also gain Severe.',
  '己方战斗支队特工的近战武器获得震荡（Shock）。反击时还获得严重（Severe）。'],
 'CONCEALED APPARATUS':[
  'Once per battle, one Combat Servitor or Gun Servitor can use a different weapon option from its datacard that it did not choose for this battle.',
  '每场对战一次，一名战斗奴工或枪炮奴工可以使用其数据卡上本场对战未选择的另一种武器配置。'],
 [reserveKey]:[
  'Once per turning point, you may spend 0 AP to Transfer Power. This overrides the usual 1 AP cost in Noospheric Network.',
  '每个转折点一次，转移功率时可以改为消耗 0 AP。此效果优先于智慧圈网络通常的 1 AP 消耗。']
}
function updatedCard(d,i){
 if(d.slug!=='battleclade')return false
 const r=d.rules[i],copy=reviewedRules[r.name[0]]
 if(!copy)return false
 popup(label(r),'<div class="currentRule"><strong>'+tr('Current rule','现行规则')+' · EN · '+esc(d.updated[0])+'</strong><p>'+esc(loc(copy))+'</p>'+
 (r.name[0]===reserveKey?'<small>'+tr('No reveal roll. The roll for Covert Guises belongs to that equipment only.','此装备公开时无需掷骰。潜伏伪装的掷骰要求仅适用于该装备。')+'</small>':'')+
 '<div class="rosterBar">'+button('original:'+i,tr('Original card','原卡'),'outline')+button('doc:battleclade:10',tr('Update log · p. 10','勘误 · 第 10 页'),'outline')+'</div></div>')
 return true
}
function reserveControl(g,side){
 if(side.slug!=='battleclade'||!side.equipment.includes(reserveKey))return ''
 const used=side.reserveUsed===g.tp
 return '<div class="reserve">'+button('card:battleclade:rule:16',tr('Transfer Power · 0 AP','转移功率 · 0 AP')+icon('right'),'text')+
 '<button class="outline" data-do="game:reserve" aria-pressed="'+used+'" '+(g.finished?'disabled':'')+'>'+(used?tr('Used this turn','本转折点已用'):tr('Use reserve cells','使用后备电源'))+'</button></div>'
}

// Only resolve the dice pool. Damage and special rules depend on the combat sequence.
function weaponDice(d,i,n,row){
 if(!/^\d+$/.test(row[1])||!/[2-6]\+/.test(row[2])||+row[1]>12)return esc(row[0])
 return button('dice:weapon:'+d.slug+':'+i+':'+n,esc(row[0]),'diceWeapon',tr('Check dice · ','检定骰子 · ')+row[0])
}
// Physical dice and automatic rolls share the same resolution steps.
// Only the input preference is saved. Pending dice belong to the unsaved action.
const dicePref='fieldguide.manualDice.v1'
let manualDice=localStorage.getItem(dicePref)==='1'
function diceMode(){
 return '<div class="diceMode"><span>'+tr('Re-rolls & effects','重掷与效果')+'</span>'+
 [tr('Auto-roll','自动掷骰'),tr('Manual','手动输入')].map((v,i)=>'<button data-do="dice:mode:'+i+'" aria-pressed="'+(manualDice===!!i)+'">'+v+'</button>').join('')+'</div>'
}
function diceEntry(){
 const label=tr('Manual input','手动输入')
 return '<form class="diceEntry"><input inputmode="numeric" autocomplete="off" aria-label="'+label+'" placeholder="'+label+'"><button class="outline" type="submit">'+tr('Add','添加')+'</button><span role="alert"></span></form>'
}
function bindDiceEntry(sides,remaining,add){
 const form=modal.querySelector('.diceEntry')
 if(!form)return
 const input=form.querySelector('input'),error=form.querySelector('[role=alert]')
 const example=(sides===3?[3,1,2]:[6,4,3,1]).slice(0,remaining()).join(' ')
 input.placeholder=input.getAttribute('aria-label')+' · '+example
 const validate=()=>{
  const raw=input.value.normalize('NFKC').replace(/[\s,、]+/g,'')
  const values=Array.from(raw,Number)
  const message=input.value&&(!raw||values.some(v=>!(v>=1&&v<=sides)))?tr('Use digits 1–','请输入 1–')+sides:
    values.length>remaining()?tr('Dice remaining · ','剩余骰子数 · ')+remaining():''
  error.textContent=message
  input.setAttribute('aria-invalid',String(!!message))
  form.querySelector('button').disabled=!!message||!raw
  return message?null:values
 }
 input.oninput=validate
 form.onsubmit=e=>{
  e.preventDefault()
  const values=validate()
  if(!values?.length)return
  input.value=''
  add(values)
 }
 // Keep typed values when the user finishes the pool with a tap or auto-roll.
 form.take=()=>{
  const values=validate()
  if(values)input.value=''
  return values
 }
 validate()
}
function rollRequest(actor,reason,sides=6,count=1){
 return {actor,reason,sides,count}
}
function randomFaces(sides,count){
 return Array.from({length:count},sides===3?d3:d6)
}
function askForDice({actor,reason,sides,count},resume,back){
 const faces=[]
 const title=playerName(actor.n)+' · '+esc(actor.title)
 function paint(){
  const left=count-faces.length
  popup(tr('Manual roll','手动掷骰')+' · '+count+'D'+sides,
   '<div class="dicePanel"><strong>'+title+'</strong><p>'+esc(reason)+'</p>'+
   '<div class="dicePrompt">'+tr('Results','骰点')+'<span aria-live="polite">'+faces.length+' / '+count+'</span></div>'+
   '<div class="rolled">'+faces.map((v,i)=>'<button class="die" data-remove="'+i+'" aria-label="'+tr('Remove ','移除 ')+v+'">'+v+'</button>').join('')+'</div>'+
   (left?diceEntry()+'<div class="faceKeys keys'+sides+'">'+Array.from({length:sides},(_,i)=>'<button class="die" data-face="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>':'')+
   '<div class="rollButtons"><button class="outline" id="diceBack">'+(back?tr('Back','返回'):tr('Cancel action','取消行动'))+'</button>'+
   '<button class="outline primary" id="diceNext">'+(left?(faces.length?tr('Roll remaining','掷剩余骰子'):tr('Auto-roll','自动掷骰')):tr('Confirm results','确认结果'))+'</button></div>'+
   '<small>'+tr('Tap a result to remove it.','点击骰点即可移除。')+(sides===3?tr(' For a D3, enter 1, 2 or 3 after conversion.','D3 请输入换算后的 1、2 或 3。'):'')+'</small></div>','diceDialog')
  bindDiceEntry(sides,()=>left,values=>{faces.push(...values);paint()})
  for(const b of modal.querySelectorAll('[data-remove]'))b.onclick=()=>{faces.splice(+b.dataset.remove,1);paint()}
  function fill(v){
   const typed=modal.querySelector('.diceEntry').take()
   if(!typed)return
   faces.push(...typed)
   if(faces.length<count)faces.push(...(v?[v]:randomFaces(sides,count-faces.length)))
   paint()
  }
  for(const b of modal.querySelectorAll('[data-face]'))b.onclick=()=>fill(+b.dataset.face)
  $('#diceBack').onclick=back||(()=>modal.close())
  $('#diceNext').onclick=()=>left?fill():resume(faces)
 }
 paint()
}
function withDice(request,done,back){
 if(manualDice)return askForDice(request,done,back)
 done(randomFaces(request.sides,request.count))
}
// A sequence can ask for further dice based on earlier results without replaying effects.
function runDice(steps,done){
 function advance(values){
  const step=steps.next(values)
  if(step.done)return done?.(step.value)
  withDice(step.value,advance)
 }
 advance()
}

let dicePool=[]
function classifyDie(v,target,critical){
 if(v===1||v<target)return 0
 return v>=critical?2:1
}
function showRoll(){
 const target=+$('#hitTarget').value+2,critical=+$('#critTarget').value+2
 const counts=[0,0,0],names=[tr('Failed','失败'),tr('Normal','普通成功'),tr('Critical','关键成功')]
 const faces=dicePool.map((v,j)=>{
  const kind=classifyDie(v,target,critical)
  counts[kind]++
  return button('dice:remove:'+j,v,'die result'+kind,tr('Remove ','移除 ')+v+' · '+names[kind])
 }).join('')
 $('#readout').innerHTML='<div class="diceTotals">'+counts.map((v,j)=>'<span class="result'+j+'"><b>'+v+'</b>'+names[j]+'</span>').join('')+'</div><div class="rolled">'+faces+'</div>'
 $('#rollCount').textContent=dicePool.length+' / '+(+$('#poolSize').value+1)
 const left=+$('#poolSize').value+1-dicePool.length
 modal.querySelectorAll('.faceKeys button').forEach(b=>b.disabled=!left)
 const input=modal.querySelector('.diceEntry input')
 input.disabled=!left
 if(!left)input.value=''
 bindDiceEntry(6,()=>left,values=>{dicePool.push(...values);showRoll()})
 modal.querySelector('[data-do="dice:roll"]').textContent=!left?tr('Roll again','重新掷骰'):dicePool.length?tr('Roll remaining','掷剩余骰子'):tr('Auto-roll','自动掷骰')
}
function diceAction(cmd){
 const [,act,arg,i,n]=cmd.split(':')
 if(act==='mode'){
  manualDice=arg==='1'
  localStorage.setItem(dicePref,manualDice?'1':'0')
  for(const b of document.querySelectorAll('.diceMode button'))b.setAttribute('aria-pressed',String(b.dataset.do===cmd))
  return
 }
 if(act==='open'||act==='weapon'){
  dicePool=[]
  const row=act==='weapon'?loc(get(arg).ops[i].wp)[n]:null
  const lethal=row?.[4].match(/(?:Lethal|致命)\s*([2-6])\+/i)
  const select=(id,name,labels,value)=>'<label>'+name+selectControl('id="'+id+'"',labels,value,name)+'</label>'
  const values=['2+','3+','4+','5+','6+']
  popup(tr('Dice check','骰子检定')+(row?' · '+esc(row[0]):''),'<div class="dicePanel"><div class="diceFields">'+
   select('poolSize','D6',Array.from({length:12},(_,j)=>j+1),row?+row[1]-1:3)+
   select('hitTarget',tr('Target','目标'),values,row?parseInt(row[2])-2:1)+
   select('critTarget',tr('Critical','关键'),values,lethal?+lethal[1]-2:4)+'</div>'+
   '<div id="readout" aria-live="polite"></div><div class="dicePrompt">'+tr('Enter or tap results','输入或点选骰点')+'<span id="rollCount"></span></div>'+
   diceEntry()+'<div class="faceKeys">'+[1,2,3,4,5,6].map(v=>button('dice:face:'+v,v,'die')).join('')+'</div>'+
   '<div class="rollButtons">'+button('dice:clear',tr('Clear','清空'),'outline')+button('dice:roll',tr('Auto-roll','自动掷骰'),'outline primary')+'</div>'+diceMode()+
   '<small>'+tr('Tap a result to remove it. Only successful dice can be critical. Adjust thresholds for modifiers. Resolve re-rolls, other weapon rules and damage separately.','点击结果可移除骰子。只有成功的骰子才能成为关键成功。请根据修正调整门槛，另行处理重掷、其他武器规则和伤害。')+'</small></div>','diceDialog')
  for(const el of modal.querySelectorAll('select'))el.onchange=()=>{
   if(el.id==='poolSize'){dicePool=[];modal.querySelector('.diceEntry input').value=''}
   showRoll()
  }
 }else{
  const size=+$('#poolSize').value+1
  if(act==='face'||act==='roll'){
   const typed=modal.querySelector('.diceEntry').take()
   if(!typed)return
   if(act==='roll'&&dicePool.length===size)dicePool=[]
   dicePool.push(...typed)
   if(act==='roll')dicePool.push(...randomFaces(6,size-dicePool.length))
  }
  if(act==='remove')dicePool.splice(+arg,1)
  if(act==='face'&&dicePool.length<size)dicePool.push(+arg)
  if(act==='clear'){dicePool=[];modal.querySelector('.diceEntry input').value=''}
 }
 showRoll()
}
