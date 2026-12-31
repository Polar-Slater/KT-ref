// Values with a leading * are turn events. Others persist across turns.
const mpFields={
 half:['Escaped|已逃脱'],third:['Escaped|已逃脱'],sniper1:['Escaped over NPO edge|从非玩家特工边缘逃脱'],
 breach:['Open features breached|已破墙且仍开启的地形'],carrier:['?Carrier escaped|携带标识者已逃脱'],
 destroy:['Destruction points|破坏点数'],scout:['Rooms scouted outside A|已侦察非 A 区房间'],
 group:['?All survivors in B, clear of NPOs and within 3″ of a teammate|全员在 B 区、不受非玩家特工控制且各自距友军 3″ 内'],
 tunnels:['Tunnels destroyed|已摧毁隧道'],scan:['Escaped|已逃脱','?Scan carrier escaped|携带扫描标识者已逃脱'],
 lair:['Lairs present|巢穴总数','Lairs controlled|控制巢穴数'],regen:['Regeneration tokens gained|累计再生标记','?Underground after third token|第三枚标记后潜入地下'],
 secure:['?All survivors in one drop zone, Red Terror outside|幸存者在同一降落区且红色恐魔未完全在内','Eligible friendly APL|有效友方 APL','Eligible NPO APL|有效非玩家特工 APL'],
 execute:['?Red Terror Wounds stat ≤ 0|红色恐魔耐伤属性已降至 0 或以下'],beacon:['Cumulative beacon damage|信标累计伤害'],
 survive:['?Reached TP5 with survivors|有特工幸存至第五转折点'],
 purge:['Purged objectives|已净化目标'],source:['Sarcophagus scans|石棺扫描次数'],integrity:['Integrity removed|已移除完整度'],
 depths:['Secured markers|已占领标识','Controlled markers|控制标识'],vault:['?Unlocked vault|已解锁宝库','?Control unlocked objective|控制已解锁目标','Entryway pairs held|控制入口对数'],awaken:['?Carrier escaped|携带标识者已逃脱'],
 drone:['Sites with drones|已部署无人机地点','Alarm raised in TP (0 if silent)|触发警报的转折点（未触发填 0）'],sacs:['Sacs destroyed|已摧毁孕育囊'],nodes:['Nests and mounds destroyed|已摧毁巢穴与土丘'],
 bomb:['?Descended with bomb|携带炸弹进入核心'],swarm:['?All NPOs incapacitated|所有非玩家特工残废'],
 gun:['*Transmitting markers held|控制的传输标识'],hidden:['Removed objectives|已移除目标','Escaped|已逃脱'],
 siphon:['*Siphon actions|抽取能量次数','?Killed Ambull|击杀蚁牛','Borewyrm markers carried|携带钻地虫标识'],
 betray:['?Objective in player territory|目标位于玩家领地','?Player carrying it|玩家携带目标','?Archivist contesting|归档者争夺目标'],
 negotiate:['?Killed Archivist|击杀归档者','Infocores controlled|控制信息核心'],
 sniper0:['?Carrier escaped|携带者已逃脱','?Ready and end-of-turn NPO loss condition met|就绪与回合末均满足敌军获胜条件','Escaped|已逃脱'],
 sniper2:['?Stronghold controlled|控制据点'],
 siege:['?Centre controlled|控制中央目标','Kill grade if tied on control|未控制时的击杀等级','?Enemy team wiped|敌方全灭'],
 blood:['Base mission VP|基础任务分','Blood discards|弃置的炽血卡','Zeal discards|弃置的虔诚卡'],
 overlay:['Crit VP|关键分','Tac VP|战术分','Primary bonus|主要行动奖励'],
 campaign:['Campaign points|战役点','Supply points|补给点','Explored hexes|已探索六角格','Wins|胜场','Supply spent|已用补给','Games|对战场数','Weighted kills|加权击杀'],
}
const mpLimits={breach:7,destroy:20,scout:3,tunnels:3,beacon:35,purge:3,source:3,integrity:2,drone:4,nodes:4,sacs:2}
const mpVars=(m,n,t,k)=>mpFields[k].map((s,j)=>+(s.startsWith('*')?m.turns[t]:m.values)?.[n+'_'+j]||0)
function mpScoreSide(g,n){
 const m=g.pack,k=mpScenario(g).key,[a,b,c]=mpVars(m,n,g.tp,k),[x,y,z]=mpVars(m,1-n,g.tp,k)
 const total=fn=>Array.from({length:g.tp},(_,j)=>fn(j+1,mpVars(m,n,j+1,k)[0],mpVars(m,1-n,j+1,k)[0])).reduce((s,v)=>s+v,0)
 if(k==='gun')return total((t,v,w)=>t>1?+(v>0)+Number(v>w):0)
 if(k==='siphon')return total((t,v)=>Math.min(2,v))+b*2+c
 if(k==='negotiate'||k==='depths')return a+b
 if(k==='vault')return a+b+c
 if(k==='blood')return a+Number(b>y)+Number(c>z)
 if(k==='overlay'){
  const own=killInfo(g,n).grade
  return Math.min(6,a)+Math.min(6,b)+Math.min(3,c)+own+Number(g.finished&&own>killInfo(g,1-n).grade)
 }
 if(k==='hidden'){const removed=Math.min(5,mpVars(m,0,g.tp,k)[0]);return n?5-removed+Math.floor(3*g.units.filter(u=>!u.hp).length/g.units.length):removed}
 return a
}
function mpAwards(m){
 const labels=['Warlord|军阀','Pioneer|开拓者','Explorer|探索者','Trooper|战士','Warrior|勇士','Headhunter|猎头者']
 const diff=f=>(m.values['0_'+f]||0)-(m.values['1_'+f]||0)
 return [0,4,2,5,3,6].map((f,j)=>{
  const d=[f,0,3,1,2].map(diff).find(x=>x!==0)||0
  return mpText(labels[j])+' '+(d===0?tr('Tied','并列'):playerName(d<0?1:0))
 }).join(' · ')
}
function mpResult(g){
 const m=g.pack,k=mpScenario(g).key,t=g.tp,[a,b,c]=mpVars(m,0,t,k),[x,y,z]=mpVars(m,1,t,k)
 const squad=m.heroes||g.units,count=squad.length,out=squad.filter(u=>!u.hp).length,dead=out===count
 const escaped=['sniper0'].includes(k)?c:k==='hidden'?b:a
 const gone=escaped+out>=count
 const win=tr('Victory','胜利'),lose=tr('Defeat','失败'),tie=tr('Draw','平局'),pending=tr('In progress','进行中')
 const vp=[0,0]
 let result='',status=''
 if(g.opponent||k==='hidden'){
  vp[0]=mpScoreSide(g,0);vp[1]=mpScoreSide(g,1)
  result=vp[0]===vp[1]?tie:vp[0]>vp[1]?win:lose
  status=vp.join(' – ')+' VP'
  if(k==='awaken')result=a?win:x?lose:tie
  if(k==='hidden'&&!gone&&!g.finished)result=''
  if(k==='depths'&&t<4&&!dead&&!g.finished)result=''
 }
 if(k==='campaign'){
  const threat=m.values.threat||0
  result=g.opponent?mpAwards(m):threat>=10||g.finished?(a>=10?win:lose):''
  status=tr('Threat ','威胁 ')+threat+'/'+m.values.limit+' · '+tr('Campaign points ','战役点 ')+a+(g.opponent?' – '+x:'')
 }else if(k==='siege'){
  const own=g.opponent?mpGrade(g,0):Math.min(5,b),enemy=g.opponent?mpGrade(g,1):Math.min(5,y)
  const eOut=g.opponent?g.opponent.units.every(v=>!v.hp):c
  result=dead?lose:eOut?win:a?win:x?lose:own===enemy?tie:own>enemy?win:lose
  status=tr('Grades ','等级 ')+own+' – '+enemy
  vp[0]=own;vp[1]=enemy
 }else if(!g.opponent&&k!=='hidden'){
  let ok=false,loss=dead||g.finished
  if(mpLimits[k]){ok=a>=mpLimits[k];status=a+' / '+mpLimits[k]}
  if(k==='drone'&&b&&t>=b+3&&!ok)loss=true
  if(['half','third','scan','sniper1'].includes(k)){
   const need=k==='half'?Math.ceil(count/2):k==='sniper1'?Math.floor(count/2)+1:Math.ceil(count/3)
   ok=gone&&a>=need&&(k!=='scan'||!!b);loss=gone||g.finished
   status=tr('Escaped ','逃脱 ')+a+' / '+need+' · '+tr('Out ','残废 ')+out
  }
  if(k==='sniper0'){ok=a&&gone&&!b;loss=b||gone||g.finished}
  if(k==='sniper2')ok=t>=4&&a&&!dead
  if(k==='group')ok=a&&!dead
  if(k==='lair'){ok=t>=4&&a===3&&b>=2;loss=g.finished||dead}
  if(k==='regen')ok=a>=3&&b
  if(k==='secure')ok=t>=4&&a&&b>=c+4&&!dead
  if(k==='survive')ok=t>=5&&(a||!dead||m.reachedFive)
  if(k==='swarm')ok=t>=5&&a
  if(['execute','bomb','carrier'].includes(k))ok=a
  result=ok?win:loss?lose:''
  if(k==='betray')result=t<5&&!g.finished?'':a&&b?win:a&&!c?tie:lose
 }
 const text=result&&!g.finished?tr('If ending now · ','当前结算 · ')+result:result||pending
 return {vp,message:[status,text].filter(Boolean).join(' · ')}
}
function mpGrade(g,n){
 const e=sideAt(g,1-n)
 const lost=e.units.filter(v=>!v.hp).length
 return (e.units.length===6?[1,2,4,5,6]:killTable[e.units.length]||[]).filter(v=>lost>=v).length
}
const legacyInputs={
 1:['Secured|占领数'],2:['Loot actions|搜刮次数'],3:['Transmitting markers held|控制的传输标识'],
 2024:[['Upload points cashed in|已结算上传点'],['Intel controlled|控制情报点'],['Search VP (1/2/1)|搜索得分（1/2/1）','?Extraction controlled|控制撤离点'],['Sabotages|破坏次数','?Home held & intact|控制己方完好目标','?Centre held|控制中央'],['Reroutes|改道次数','?Surged marker held|控制激增目标','All markers held|控制目标总数'],['Markers with points|有点数的标识','?Enemy marker included|含敌方标识','Markers leading|点数领先的标识']],
 2025:[['Non-Orb markers held|控制无宝珠目标'],['Markers held|控制目标','?Claim met|达成宣告'],['Markers held|控制目标','Cells carried|携带电池'],['Downloads|下载次数','Undownloaded markers held|控制的未下载目标'],['Compilations|编译次数','Data sent|发送数据'],['Active markers held|控制启用目标']]
}
function legacyPoints(g,n){
 const {i,j,turns}=g.pack,m=j+1,t=g.tp,d=turns[t]||{}
 const a=d[n+'_0']||0,b=d[n+'_1']||0,c=d[n+'_2']||0,more=Number(a>(d[(1-n)+'_0']||0))
 if(t===1)return 0
 if(m===1||m===3)return +(a>0)+more
 if(m===2)return Math.min(2,a)
 if(i===2024)return [a,t===4?a:0,a+b*(t===4?2:1),Math.min(2,a+b+c),Math.min(2,a+b+Number(c>(d[(1-n)+'_2']||0))),t===4?a+b+c:0][m-4]
 return [Math.min(a,2),more+b,more+(t===4?b:0),Number(b>(d[(1-n)+'_1']||0))+(t>=3?a*(t-2):0),t===4?b:more,a][m-4]
}
function mpTracker(g){
 const copy=cloneRoster(g),m=copy.pack,{i,j}=m,r=mpScenario(copy),t=g.tp,season=!!g.flow,k=r.key
 const fields=season?[...(legacyInputs[j+1]||legacyInputs[i][j-3]),'Tac VP this turn|本回合战术得分']:mpFields[k]
 const events=m.turns[t]||={}
 const bind=[]
 function field(label,obj,id,max=99){
  const flag=label.includes('?'),value=obj[id]||0
  const n=bind.push([obj,id,max])-1
  return '<label class="mpMetric">'+esc(mpText(label.replace(/^[*?]+/,'')))+'<input data-metric="'+n+'" '+(flag?'type="checkbox" '+(value?'checked':''):'type="number" min="'+(id==='limit'?1:0)+'" max="'+max+'" value="'+value+'"')+(g.finished?' disabled':'')+'></label>'
 }
 const side=n=>'<section class="mpSideBox"><h3>'+(n&&!g.opponent?'NPO':playerName(n))+'</h3>'+fields.map((label,h)=>{
  if(k==='siege'&&(g.opponent&&h>0||n&&h===2))return ''
  if(season&&h===fields.length-1&&m.revealed[n]){
   const id=m.tac[n]
   return '<b>'+mpText(oldTac[i][id])+'</b>'+mpTacFacts[i][id].map((title,index)=>field(title,events,n+'t'+index,12)).join('')
  }
  if(season&&h===fields.length-1&&events[n+'_'+h]==null)events[n+'_'+h]=g.flow.scores[n][t-1][1]
  if(i===0&&h===1)return field(label,m.values,n+'_'+h,10)
  return field(label,season||label.startsWith('*')?events:m.values,n+'_'+h,season?6:k==='hidden'&&!h?5:k==='siege'?5:99)
 }).join('')+'</section>'
 let body=season?'<p>'+esc(oldHint(i,j+1))+'</p>':''
 if(i===2&&r.kind==='joint')body+=field('Threat|威胁',m.values,'threat',15)
 if(i===0){
  body+=field('Threat|威胁',m.values,'threat',g.opponent?99:10)
  if(g.opponent)body+=field('Threat limit|威胁上限',m.values,'limit',99)+'<small>'+tr('Next round adds one threat. Count enemy operatives by Wounds for Headhunter. 5 or fewer count as zero, 6–10 as one, 11+ as two.','进入下一轮时威胁增加 1。猎头者按敌方特工耐伤计数。5 以下（含 5）不计，6–10 计 1，11 以上计 2。')+'</small>'
  else body+='<small>'+tr('Adjust threat each round. Aim for 10 campaign points by the time threat reaches 10.','每轮调整威胁。威胁达到 10 时，战役点须达到 10。')+'</small>'
 }
 body+=side(0)+(g.opponent||k==='siege'?side(1):'')
 popup(esc(mpText(r.name))+' · TP '+t,'<div class="mpBody">'+body+'<div id="mpTotal" class="mpOutcome" aria-live="polite"></div>'+
 '<label>'+tr('Mission notes','任务备注')+'<textarea id="mpNotes" maxlength="1400" '+(g.finished?'readonly':'')+'>'+esc(m.notes)+'</textarea></label>'+
 '<small>'+tr('Confirm timing and board conditions using the mission rules. End the battle when the conditions apply.','按任务规则确认结算时机与战场条件，满足条件时结束对战。')+'</small>'+
 '<div class="mpFlex">'+button('close',tr('Cancel','取消'),'outline')+(g.finished?'':'<button class="outline primary" id="mpApply">'+tr('Apply','应用')+'</button>')+'</div></div>','mpDialog')
 function recalc(){
  if(season){
   for(const n of [0,1]){
    const row=copy.flow.scores[n][t-1]
    for(const h of [0,1]){
     const rest=copy.flow.scores[n].reduce((v,x)=>v+(x===row?0:x[h]),0)
     row[h]=Math.min(6-rest,h?(m.revealed[n]?mpTacPoints(copy,n):events[n+'_'+(fields.length-1)]||0):legacyPoints(copy,n))
    }
   }
   $('#mpTotal').textContent=[0,1].map(n=>playerName(n)+' · '+tr('Crit ','关键 ')+copy.flow.scores[n][t-1][0]+' · '+tr('Tac ','战术 ')+copy.flow.scores[n][t-1][1]).join(' / ')
  }else $('#mpTotal').textContent=mpResult(copy).message
 }
 for(const el of modal.querySelectorAll('[data-metric]'))el.oninput=()=>{
  const [obj,key,max]=bind[+el.dataset.metric]
  obj[key]=el.type==='checkbox'?Number(el.checked):Math.max(0,Math.min(max,Math.trunc(+el.value)))
  if($('#mpApply'))$('#mpApply').disabled=!!modal.querySelector('input:invalid')
  recalc()
 }
 recalc()
 if($('#mpApply'))$('#mpApply').onclick=()=>{m.notes=$('#mpNotes').value;recordExchange(copy)}
}

