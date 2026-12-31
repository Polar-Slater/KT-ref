// Tournament Companion 2026, pp. 3–4. This edition classifies the four most recent seasons.
const seasons=[
 ['Octarius','奥克塔琉斯','death-korps kommandos hunter-clade warpcoven novitiates pathfinders legionaries corsair-voidscarred phobos-strike-team blooded elucidian-starstriders gellerpox-infected wyrmblade void-dancer-troupe'],
 ['Gallowdark','加洛暗域','imperial-navy-breachers farstalker-kinband kasrkin hierotek-circle exaction-squad hand-of-the-archon hearthkyn-salvagers fellgor-ravagers'],
 ['Bheta-Decima','贝赫塔-狄希玛','chaos-cult inquisitorial-agents blades-of-khaine scout-squad nemesis-claw mandrakes brood-brothers hernkyn-yaegris'],
 ['Volkus','沃库斯','tempestus-aquilons vespid-stingwings plague-marines angels-of-death ratlings wrecka-krew goremongers sanctifiers battleclade raveners'],
 ['Tomb World','墓穴世界','deathwatch canoptek-circle wolf-scouts xv26-stealth-battlesuits celestian-insidiants murderwing spectre-squad exodite-dragon-masters'],
 ['Armageddon','哈米吉多顿','nobz-mob legion-of-the-damned']
]
const rotation=new Set(seasons.slice(2).flatMap(s=>s[2].split(' ')))
const factions=[
 ['Imperium','帝国','death-korps hunter-clade novitiates phobos-strike-team elucidian-starstriders imperial-navy-breachers kasrkin exaction-squad inquisitorial-agents scout-squad tempestus-aquilons angels-of-death ratlings sanctifiers battleclade deathwatch wolf-scouts celestian-insidiants spectre-squad legion-of-the-damned'],
 ['Chaos','混沌','warpcoven legionaries blooded gellerpox-infected fellgor-ravagers chaos-cult nemesis-claw plague-marines goremongers murderwing'],
 ['Aeldari','灵族','corsair-voidscarred void-dancer-troupe hand-of-the-archon blades-of-khaine mandrakes exodite-dragon-masters'],
 ['Other Xenos','其他异形','kommandos pathfinders wyrmblade farstalker-kinband hierotek-circle hearthkyn-salvagers brood-brothers hernkyn-yaegris vespid-stingwings wrecka-krew raveners canoptek-circle xv26-stealth-battlesuits nobz-mob']
]
const rotationOptions=[['Classified','分类小队'],['Non-Classified','非分类小队']]
const zhAliases={'拼骰':'对掷','规则优先级':'规则冲突与优先级','眩晕':'晕眩','目标标记':'目标标识','工厂废墟':'制造厂废墟','沃尔库斯':'沃库斯','贝塔德西玛':'贝赫塔-狄希玛','贝赫塔狄希玛':'贝赫塔-狄希玛','巢都蔓延区':'巢城节区','阿米吉多顿':'哈米吉多顿','幽暗沉船':'加洛暗域','审判庭特勤':'审判厅特勤','审判庭特工':'审判厅特勤','帝国海军跳帮队':'帝国海军跳帮者','侦察小队':'侦查小队','对齐机魂':'校准数据之灵','密钥提取':'提取密钥','解锁远古科技':'解锁古代科技','序列代码':'序列密码'}
const normalizeQuery=q=>Object.entries(zhAliases).reduce((s,[old,now])=>s.replaceAll(old,now),q)
function teamInfo(s){
 const find=rows=>rows.findIndex(r=>r[2].split(' ').includes(s))
 const f=find(factions),season=find(seasons),status=rotation.has(s)?0:1
 const labels=[factions[f],seasons[season],rotationOptions[status]]
 return {f,season,status,caption:labels.map(loc).join(' · '),search:labels.flatMap(pair=>pair.slice(0,2)).join(' ')}
}
function fieldSelect(key,label,options,value){
 return '<label>'+esc(label)+'<select id="'+key+'">'+options.map(([id,text])=>'<option value="'+esc(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>'
}
function teamFilters(){
 const filter=(id,name,items)=>fieldSelect(id,name,[['',tr('All','全部')],...items.map((pair,i)=>[i,loc(pair)])],'')
 return '<div class="filters">'+filter('faction',tr('Faction','阵营'),factions)+filter('season',tr('Season','赛季'),seasons)+filter('rotation',tr('Format','分类模式'),rotationOptions)+
 '<div><b id="filterCount" aria-live="polite"></b>'+button('doc:ops-companion:3',tr('2026 rotation','2026 分类名单'),'text')+'<button id="resetTeams">'+tr('Reset','重置')+'</button></div><small hidden>'+tr('Inquisitorial Agents can still requisition operatives from non-Classified teams.','审判厅特勤仍可从非分类小队征用特工。')+'</small></div>'
}
function bindFilters(input){
 const fields=modal.querySelectorAll('.filters select')
 const update=()=>{$('.filters small').hidden=$('#rotation').value!=='0';input.oninput()}
 fields.forEach(el=>el.onchange=update)
 $('#resetTeams').onclick=()=>{fields.forEach(el=>el.value='');input.value='';update()}
}
function filterTeam(info){
 return ['faction','season','rotation'].every((key,i)=>{
  const v=$('#'+key).value
  return v===''||+v===[info.f,info.season,info.status][i]
 })
}
const ruleShelves=[['All','全部'],['Core rules','核心规则'],['Killzones','杀戮区'],['Universal equipment','通用装备'],['Weapon rules','武器规则'],['Appendix','附录'],['Approved Ops 2026','认证行动 2026']]
let shelfIndex=0,shelfExpanded=false
function inShelf(t,i=shelfIndex){
 return [true,t.group<=4,t.group===5,t.group===8,t.group===7,t.group===3||t.group===6&&!['prelim','kill','crit'].includes(t.id),t.group===9||['prelim','kill','crit','deploy','setup','initiative'].includes(t.id)][i]
}
function terminologyIndex(q,l){
 const pairs=[...new Set(termLookup.values())].map(id=>topicById.get(id))
 const results=pairs.filter(t=>normalizeQuery(q).split(/\s+/).every(w=>[...t.name,...(fieldTerms[t.id]||[])].join(' ').toLowerCase().includes(w)))
 return results.length?'<details class="panel missionText" '+(q||shelfExpanded?'open':'')+'><summary>'+(l?'中英术语对照':'English & Chinese terminology')+' · '+results.length+'</summary>'+results.map(t=>button('topic:'+t.id,ruleName(t,l)+'<small>'+ruleName(t,1-l)+'</small>'+icon('right'),'row')).join('')+'</details>':''
}
function ruleLibrary(){
 const nav=ruleShelves.map((pair,i)=>button('field:shelf:'+i,title(pair)+'<small>'+topics.filter(t=>inShelf(t,i)).length+'</small>',i===shelfIndex?'chosen':'')).join('')
 return '<div class="shelves">'+nav+'</div><div class="libraryTools">'+button('field:expand',icon('book')+(shelfExpanded?tr('Collapse all','全部收起'):tr('Expand all','全部展开')),'outline')+
 button('field:maps',icon('target')+tr('Deployment maps','部署地图'),'outline')+'</div>'
}
function inlineTopics(rows,l){
 return rows.map(t=>'<section class="inlineTopic">'+button('topic:'+t.id,ruleName(t,l)+icon('right'))+'<p>'+esc(t.body[l])+'</p></section>').join('')
}
// Original scoring reminders keyed to the same objectives as the game tracker.
const missionNotes=[
 ['Enter points directly on the scorecard.','直接在计分表上填写得分。'],
 ['Record secured objectives from TP2. Score 1 VP for at least one and 1 more for a majority over the opponent.','从第 2 转折点起，至少占领一个目标得 1 分，比对手占领更多再得 1 分。'],
 ['From TP2 mark who looted each objective. Each loot earns 1 VP, up to 2 per turn.','从第 2 转折点起，记录每个目标的搜刮方，每次 1 分，每轮至多 2 分。'],
 ['From TP2 count only transmitting objectives you control. Score 1 VP for any and 1 more for holding more than the opponent.','从第 2 转折点起，只统计控制且正在传输的目标。有此类目标得 1 分，多于对手再得 1 分。'],
 ['From TP2 score 1 VP per objective aligned to you, up to 2 per turn.','从第 2 转折点起，每个校准至己方的目标得 1 分，每轮至多 2 分。'],
 ['Record controlled, consecrated markers even in TP1. Add desecrations from TP2.','首轮就要记录控制且已祝圣的标识。从第 2 转折点起加计亵渎次数。'],
 ['From TP2 check the objective majority and the first extraction. At battle end record whether the key is contested or controlled.','从第 2 转折点起核对目标数量优势和首次提取。终局时记录密钥的争夺或控制状态。'],
 ['From TP2 track activated objectives you control. Separately record the count held when directing the signal.','从第 2 转折点起统计已激活且受己方控制的目标，另记发送信号时控制的数量。'],
 ['From TP2 check who holds more objectives. Record where the first code was entered and who controls the unlocked marker at battle end.','从第 2 转折点起比较控制的目标数量。记录首次输入密码的位置和终局时已解锁标识的控制方。'],
 ['From TP2 log each collected code. At battle end count the longest consecutive run of distinct values from 1 to 6.','从第 2 转折点起记录收集的密码。终局时在 1 至 6 中统计不重复的最长连续数字串。']
]
function critLibrary(q,l){
 const extra=['','确保','掠夺']
 const results=critNames.slice(1).map((pair,j)=>{
  const i=j+1,hay=[...pair,...missionNotes[i],extra[i]||'','crit op 关键行动'].join(' ').toLowerCase()
  if(!normalizeQuery(q).split(/\s+/).every(w=>hay.includes(w)))return ''
  return '<details class="missionText" '+(shelfExpanded?'open':'')+'><summary>'+i+' · '+esc(pair[l])+'</summary><p>'+esc(missionNotes[i][l])+'</p></details>'
 }).join('')
 return results?'<section class="panel"><h3>'+(l?'关键行动 · 计分速查':'Crit Ops · scoring reminders')+'</h3>'+results+'</section>':''
}
// Exact aliases, never inject markup into source documents or user notes.
const fieldTerms={
 initiative:['initiative','先手'],strategy:['strategy phase','战略阶段'],orders:['engage order','conceal order','firefight phase','交战阶段','交战命令','隐匿命令'],counteract:['counteract','counteraction','反应行动','反应'],
 control:['control range','控制范围'],markers:['objective marker','objective markers','目标标识'],damage:['injured','受创'],out:['incapacitated','残废'],attack:['attack dice','攻击骰'],saves:['cover save','cover saves','掩体豁免','defence dice','defense dice','防御骰'],strike:['retaliate','retaliating','反击'],dice:['roll-off','roll-offs','对掷','re-roll','重掷'],stats:['APL','行动点上限'],ploys:['strategic gambit','strategy ploy','firefight ploy','战略计划','交战计谋','战略计谋'],
 move:['reposition','转移'],charge:['charge','冲锋'],dash:['dash','冲刺'],fallback:['fall back','后撤'],fight:['fight action','近战行动'],shoot:['shoot action','射击行动'],cover:['cover','掩护'],obscure:['obscured','obscuring','遮挡'],target:['visibility','visible','valid target','可见性','有效目标'],priority:['rules precedence','规则冲突与优先级'],lines:['targeting lines','瞄准线'],vantage:['vantage','制高点'],climb:['climb','攀爬'],jump:['jump','跳跃'],guard:['guard action','戒备行动'],kill:['kill op','击杀行动'],crit:['crit op','关键行动'],deploy:['drop zone','降落区'],terrain:['heavy terrain','light terrain','重型地形','轻型地形']
}
const termLookup=new Map()
for(const [id,words] of Object.entries(fieldTerms))for(const word of words)termLookup.set(word.toLowerCase(),id)
keywords.forEach((pair,i)=>pair.forEach(([name])=>{
 const word=name.toLowerCase().replace(/\s*x[+"″]?$/,'').trim()
 if(word.length>1&&!['heavy','range','limited','重型','范围','有限'].includes(word))termLookup.set(word,'weapon'+i)
}))
const termPattern=new RegExp([...termLookup.keys()].sort((a,b)=>b.length-a.length).map(w=>{
 const safe=w.replace(/[.*+?^&{}()|[\]\\]/g,'\\$&')
 return /^[a-z]/.test(w)?'\\b'+safe+'\\b':safe
}).join('|'),'gi')
function linkTerms(root,current){
 for(const block of root.querySelectorAll('p,.howTo li,.ruleLimit,.ruleAdvice,.currentRule,.currentProfile,.phaseBar .desc,.resolve small,.missionText p,.briefNote,.tacMismatch,.ruleNotes li,.battleReview li')){
  if(block.closest('button,summary,.localReader,.viewer:not(.nativeViewer),.fieldNote'))continue
  const seen=new Set([current,...Array.from(block.querySelectorAll('.termLink'),b=>b.dataset.do.split(':')[2])]),walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),nodes=[]
  while(walker.nextNode())nodes.push(walker.currentNode)
  for(const node of nodes){
   if(node.parentElement.closest('button,summary,svg,a,select,label,strong'))continue
   const value=node.nodeValue,frag=document.createDocumentFragment()
   let start=0
   for(const m of value.matchAll(termPattern)){
    const id=termLookup.get(m[0].toLowerCase())
    if(seen.has(id)||!topicById.has(id))continue
    seen.add(id)
    const b=document.createElement('button')
    b.type='button';b.className='termLink';b.dataset.do='field:term:'+id;b.textContent=m[0]
    frag.append(value.slice(start,m.index),b);start=m.index+m[0].length
   }
   if(start){frag.append(value.slice(start));node.replaceWith(frag)}
  }
 }
}
