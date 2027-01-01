// A cleaner returns the original collection if intact, or a repaired copy.
function readSavedCollection(key, fallback, cleanEntries){
 const raw=localStorage.getItem(key)
 if(raw===null)return fallback
 let value
 try{value=JSON.parse(raw)}catch(e){}
 const valid=value!==null&&typeof value==='object'&&Array.isArray(value)===Array.isArray(fallback)
 const result=valid?(cleanEntries?cleanEntries(value):value):fallback
 if(valid&&result===value)return value
 try{if(localStorage.getItem(key+'.invalid')===null)localStorage.setItem(key+'.invalid',raw)}catch(e){}
 console.warn('Skipped invalid saved data for '+key)
 return result
}
// Use the same bilingual weapon labels as the datacards.
const weaponNotes=[
 ['Set aside up to x attack dice as normal hits before rolling. Multiple instances can give Accurate 2.','掷骰前可将至多 x 枚攻击骰直接保留为普通成功。多个精准可改用精准 2。'],
 ['Re-roll one attack die.','可重掷一枚攻击骰。'],
 ['Shoot the primary first. Then make separate attacks in any order against every other operative visible to and within x of the primary, including allies. Copy the primary’s cover and obscuring status.','先射击主目标，再自选顺序分别射击主目标可见且在其 x 范围内的所有其他特工，包括友军。沿用主目标的掩护与遮挡状态。'],
 ['Only a critical success can be used to block this weapon.','对手只能用关键成功格挡此武器。'],
 ['Pick one die value and re-roll any attack dice showing it.','选一个点数，可重掷任意显示该点数的攻击骰。'],
 ['Each retained critical immediately inflicts x damage and stays available to resolve. If a radius is listed, also damage everyone visible to and within that radius of the target.','每个保留的关键成功立即造成 x 伤害，之后仍可结算。若注明半径，目标可见且在该范围内的其他特工也受伤。'],
 ['Movement and firing this profile are mutually exclusive throughout an activation or counteraction. A listed exception permits only that move. Guard itself remains possible.','在同一次激活或反应中，移动与使用此档案互斥。若列明例外，仅允许指定移动。仍可戒备。'],
 ['After use roll once per action. A D6 below the applicable Hit value deals twice the roll in damage to the user.','每项行动使用后掷一次 D6。低于适用命中值时，使用者受到点数两倍的伤害。'],
 ['Successful attacks rolling x or higher are critical.','成功攻击骰的点数达到 x 即为关键成功。'],
 ['Track uses across the battle. After x uses this operative loses the weapon. Multiple attacks with it in one action count once.','整场累计使用次数。用满 x 次后失去该武器。同一行动内多次使用只计一次。'],
 ['Reduce the defence pool by x dice. Piercing Crits needs at least one retained critical to trigger.','防御骰减少 x 枚。关键穿刺须至少保留一个关键成功才触发。'],
 ['With a retained critical, keep one failed die as a normal success.','若保留了关键成功，可将一枚失败骰保留为普通成功。'],
 ['The chosen target must be within x of the user.','所选目标须在使用者的 x 范围内。'],
 ['You may re-roll any of your attack dice.','可重掷任意己方攻击骰。'],
 ['With a retained critical, retain one normal success as critical instead. Each die may be retained only once.','若保留了关键成功，可将一个普通成功改为按关键成功保留。每枚骰只能保留一次。'],
 ['The defender must roll instead of taking cover saves. Check target eligibility normally.','防御方不可直接保留掩体豁免，须掷骰。仍正常判定目标资格。'],
 ['Ignore terrain cover when deciding target eligibility. Seek Light only ignores Light terrain. Cover saves still apply.','判定目标资格时忽略地形掩护。追踪轻型仅忽略轻型地形。掩体豁免仍然有效。'],
 ['If no critical was retained, you may upgrade one normal success. This can trigger Devastating and Piercing Crits, but cannot trigger Punishing or Rending.','未保留关键成功时，可把一个普通成功升级为关键成功。可触发毁灭和关键穿刺，不能触发重击或撕裂。'],
 ['On your first critical strike of the sequence, remove an unresolved enemy normal success or a critical if no normals remain.','本次流程首次以关键成功出击时，额外移除敌方一个未结算普通成功。没有普通成功则移除一个关键成功。'],
 ['You may shoot this weapon while on Conceal.','持隐匿命令时仍可以此武器射击。'],
 ['One or more retained criticals give the target −1 APL through the end of its next activation.','保留至少一个关键成功使目标 APL −1，持续到目标下次激活结束。'],
 ['Choose a normal primary and any other valid targets within x of it outside friendly control ranges. Resolve a separate shooting sequence per target in any order.','正常选择主目标，并任选其 x 范围内且不在友军控制范围内的其他有效目标。自选顺序对每个目标分别结算射击。']
]
topicGroups.push(['Weapon rules','武器规则'])
weaponNotes.forEach((body,i)=>topics.push({id:'weapon'+i,name:keywords[i].map(x=>x[0]),group:topicGroups.length-1,body,page:'111',update:({2:'6',6:'3',7:'8',14:'7',16:'7',17:'3',21:'3'})[i]||'',refs:['traits',[3,18].includes(i)?'strike':'attack']}))
topicGroups.push(['Universal equipment','通用装备'],['Tac Ops','战术行动'])
topics.push(...extendedTopics)
const topicById=new Map(topics.map(t=>[t.id,t]))
const ruleScroll=[]
const rulePins=new Set(readSavedCollection('fieldguide.rulePins.v1',[]))
const rulePanel=document.querySelector('#reference')
let ruleLang,trail=[]
const mainIndex={q:'',g:-1},miniIndex={q:'',g:-1}
function ruleName(t,l){return esc(t.name[l])}
function refPage(t,l){return (l?'第 '+t.page+' 页':'p. '+t.page)}
function quickTopics(l){
 const links=[['strategy','Strategy phase','战略阶段'],['orders','Firefight phase','交战阶段'],['shoot','Shoot','射击'],['fight','Fight','近战']]
 return '<div class="fastRules">'+links.map(([id,...names])=>button('topic:'+id,esc(names[l])+icon('right'))).join('')+'</div>'
}
function fieldList(state,l,compact){
 const choose=(a,b)=>l?b:a
 const groups=[choose('All topics','全部'),choose('Pinned','常用'),choose('Diagrams','图解'),...topicGroups.map(pair=>pair[l])]
 const fields=groups.map((g,j)=>{
  const i=j<3?-1-j:j-3
  if(!compact&&shelfIndex&&i>=0&&!topics.some(t=>t.group===i&&inShelf(t)))return ''
  return button('refGroup:'+i,esc(g),state.g===i?'active':'')
 }).join('')
 const placeholder=choose('Find a rule in English or Chinese','用中文或英文查找规则')
 return '<section class="fieldIndex'+(compact?' compact':'')+'"><div class="findRule">'+icon('search')+'<input type="search" autocomplete="off" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+esc(state.q)+'"></div><div class="fieldLayout"><div class="fieldNav">'+fields+'</div><div class="fieldRows">'+ruleRows(state,l)+'</div></div></section>'
}
function ruleRows(state,l){
 const q=state.q.toLowerCase().trim(),words=normalizeQuery(q).split(/\s+/)
 const visible=topics.filter(t=>{
  if(state===mainIndex&&!inShelf(t))return false
  if(state.g===-2&&!rulePins.has(t.id)||state.g===-3&&!ruleFigures.has(t.id)||state.g>=0&&state.g!==t.group)return false
  const hay=[...t.name,...(fieldTerms[t.id]||[]),...t.body,...topicGroups[t.group],t.page,detailSearch(t),ruleFigures.get(t.id)?.cases.flat().join(' ')].join(' ').toLowerCase()
  return words.every(w=>hay.includes(w))
 })
 const extras=state===mainIndex&&state.g===-1&&shelfIndex===5?terminologyIndex(q,l):''
 const missions=extras||(state===mainIndex&&state.g===-1&&(shelfIndex===6||!shelfIndex&&q)?critLibrary(q,l):'')
 if(!visible.length)return missions|| '<div class="panel"><p>'+(!q&&state.g===-2?(l?'在规则详情中点击星标，添加常用规则。':'Tap the star on a rule to pin it here.'):(l?'没有匹配的规则。':'No matching rules.'))+'</p>'+button('refReset',l?'显示所有规则':'Show all rules','outline')+'</div>'
 if(q){
  const term=normalizeQuery(q)
  const rank=t=>t.name.join(' ').toLowerCase().includes(term)?2:fieldTerms[t.id]?.includes(term)?1:0
  visible.sort((a,b)=>rank(b)-rank(a))
 }
 const row=t=>button('topic:'+t.id,(rulePins.has(t.id)?icon('star'):'')+'<span>'+ruleName(t,l)+'</span><small>'+refPage(t,l)+'</small>'+icon('right'),'row')
 if(state===mainIndex&&shelfExpanded)return missions+inlineTopics(visible,l)
 if(q||state.g===-2)return missions+'<div class="panel"><h3>'+(q?(l?'搜索结果':'Results'):(l?'常用规则':'Pinned'))+' · '+visible.length+'</h3>'+visible.map(row).join('')+'</div>'
 return missions+(state.g===-1&&(state!==mainIndex||!shelfIndex)?quickTopics(l):'')+topicGroups.map((g,i)=>{
  const rows=visible.filter(t=>t.group===i)
  return rows.length?'<div class="panel"><h3>'+esc(g[l])+' <small>'+rows.length+'</small></h3>'+rows.map(row).join('')+'</div>':''
 }).join('')
}
function refTable(t,l){
 const table=(head,rows)=>'<div class="refTable"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 if(t.id==='kill')return table([l?'敌方人数':'Enemies',1,2,3,4,5],Array.from({length:10},(_,i)=>[i+5,...[1,2,3,4,5].map(n=>Math.round((i+5)*n/5))]))
 if(t.id==='profiles')return table([l?'类型':'Type','APL',l?'豁免':'Save',l?'耐伤':'HP',l?'武器':'Weapons'],[
 [l?'普通格斗手':'Trooper Brawler',2,'5+',7,'4 · 4+ · 3/4'],
 [l?'强壮格斗手':'Tough Brawler',2,'4+',10,'4 · 4+ · 4/5'],
 [l?'重型格斗手':'Heavy Brawler',3,'3+',14,'5 · 3+ · 4/5'],
 [l?'普通射手':'Trooper Marksman',2,'5+',7,(l?'枪':'Gun')+' 4 · 4+ · 2/3<br>'+(l?'特殊':'Special')+' 4 · 4+ · 4/5<br>'+(l?'刀':'Knife')+' 3 · 4+ · 2/3'],
 [l?'战士射手':'Warrior Marksman',2,'4+',8,(l?'枪':'Gun')+' 4 · 4+ · 3/4<br>'+(l?'刀':'Knife')+' 3 · 4+ · 2/3'],
 [l?'重型射手':'Heavy Marksman',3,'3+',14,(l?'枪与刀':'Gun & knife')+' 4 · 3+ · 3/4']])
 return ''
}
function paintReference(){
 const id=trail.at(-1),t=topicById.get(id),l=ruleLang,choose=(a,b)=>l?b:a
 rulePanel.lang=l?'zh-CN':'en'
 const caption=choose('Rules reference','规则速查')
 let html='<div class="dialogtop">'+(trail.length>1?button('refBack',icon('back'),'',choose('Back','返回')):'')+'<h3>'+caption+'</h3>'+button('refLang',l?'EN':'中文','orange')+button('refClose',icon('close'),'',choose('Close','关闭'))+'</div>'
 if(!t)html+=fieldList(miniIndex,l,true)
 else{
  const pinned=rulePins.has(id)
  html+='<article class="ruleArticle"><div class="ruleMeta">'+esc(topicGroups[t.group][l])+button('refPin',icon('star'),pinned?'pinned':'',choose(pinned?'Unpin':'Pin',pinned?'取消常用':'设为常用'))+'</div><h2>'+ruleName(t,l)+'</h2><small>'+ruleName(t,1-l)+'</small>'+
  ruleContent(t,l)+'<div class="ruleSource">'+esc(sourceName(t,l))+' · '+refPage(t,l)+(t.update?'<br>'+choose('Update log applied · p. ','已纳入更新日志 · 第 ')+t.update+(l?' 页':''):'')+'</div>'+
  '<h4>'+choose('Related rules','相关规则')+'</h4><div class="refLinks">'+t.refs.map(k=>button('topic:'+k,ruleName(topicById.get(k),l),'outline')).join('')+'</div></article>'
 }
 rulePanel.innerHTML=html
 linkTerms(rulePanel,id)
 if(!rulePanel.open)rulePanel.showModal()
 rulePanel.scrollTop=0
 rulePanel.querySelector('.fieldNav .active')?.scrollIntoView({block:'nearest',inline:'center'})
}
function refAction(cmd,inside){
 const [act,key]=cmd.split(':')
 if(act==='refDiagram'){selectDiagram(+key);return true}
 if(act==='refStep'){scrollToRuleStep(+key);return true}
 if(act==='refBranch'){markBranch(+key);return true}
 if(act==='topic'||act==='refOpen'){
  if(act==='topic'&&!topicById.has(key))return true
  if(!rulePanel.open){ruleLang=lang;trail=[];ruleScroll.length=0;miniIndex.g=-1;miniIndex.q=''}
  else ruleScroll.push(rulePanel.scrollTop)
  trail.push(act==='refOpen'?'list':key)
  paintReference()
 }else if(act==='refGroup'||act==='refReset'){
  const target=inside?rulePanel:main,state=inside?miniIndex:mainIndex,l=inside?ruleLang:lang
  state.g=act==='refReset'?-1:+key
  if(act==='refReset'){state.q='';if(!inside&&shelfIndex){shelfIndex=0;render();return true}}
  const list=target.querySelector('.fieldIndex'),x=list.querySelector('.fieldNav').scrollLeft
  list.outerHTML=fieldList(state,l,inside)
  linkTerms(target)
  target.querySelector('.fieldNav').scrollLeft=x
  target.querySelector('.fieldNav .active')?.scrollIntoView({block:'nearest',inline:'center'})
  if(inside)rulePanel.scrollTop=0
  else if(target.querySelector('.findRule').getBoundingClientRect().top<70)window.scrollTo(0,0)
 }else if(act==='refPin'){
  const id=trail.at(-1)
  if(rulePins.has(id))rulePins.delete(id);else rulePins.add(id)
  localStorage.setItem('fieldguide.rulePins.v1',JSON.stringify([...rulePins]))
  if(main.querySelector('.fieldRows'))main.querySelector('.fieldRows').innerHTML=ruleRows(mainIndex,lang)
  if(shelfExpanded)linkTerms(main)
  const y=rulePanel.scrollTop;paintReference();rulePanel.scrollTop=y
 }else if(act==='refLang'){
  const pos=rulePanel.scrollTop/Math.max(1,rulePanel.scrollHeight-rulePanel.clientHeight)
  const chosen=rulePanel.querySelector('.branch[aria-pressed="true"]')?.dataset.do
  ruleLang=1-ruleLang;paintReference()
  if(chosen)markBranch(+chosen.split(':')[1])
  rulePanel.scrollTop=pos*(rulePanel.scrollHeight-rulePanel.clientHeight)
 }
 else if(act==='refBack'){if(trail.length>1){trail.pop();paintReference();rulePanel.scrollTop=ruleScroll.pop()||0}else rulePanel.close()}
 else if(act==='refClose')rulePanel.close()
 else return false
 return true
}
document.addEventListener('input',e=>{
 if(!e.target.closest('.findRule'))return
 const inside=rulePanel.contains(e.target),state=inside?miniIndex:mainIndex
 state.q=e.target.value
 e.target.closest('.fieldIndex').querySelector('.fieldRows').innerHTML=ruleRows(state,inside?ruleLang:lang)
 linkTerms(e.target.closest(".fieldIndex"))
})

