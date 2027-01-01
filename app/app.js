const $=s=>document.querySelector(s),modal=$('#modal'),head=$('header'),main=$('main')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
 map:'M3 5 9 2l6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
 teams:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 book:'M12 6C9 4 6 4 2 4v15q5-1 10 1 5-2 10-1V4q-6 0-10 2v14',
 bag:'M5 6h14l2 4v10H3V10z M8 6V3h8v3M3 11h18M9 11v3h6v-3',
 link:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.8M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.8-1.8',
 external:'M14 3h7v7M21 3 10 14M10 5H4v15h15v-6',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 star:'M6 3h12v18l-6-4-6 4z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 right:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',close:'M5 5l14 14M5 19 19 5',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 1v6M12 17v6M1 12h6M17 12h6',
 apl:'M13 2 4 14h7l-1 8 10-13h-8z',move:'M4 5l7 7-7 7M12 5l7 7-7 7',save:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z',wounds:'M2 12h5l3-8 4 16 3-8h5',
 check:'m4 12 5 5L20 6',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',back:'M15 6l-6 6 6 6'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
const button=(action,content,cls='',label='')=>'<button class="'+cls+'" data-do="'+esc(action)+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+content+'</button>'
const teams=DB.filter(d=>d.team).sort((a,b)=>a.title[0].localeCompare(b.title[0]))
const get=s=>DB.find(t=>t.slug===s)||missionDocs.find(t=>t.slug===s),lite=get('kill-team-lite-rules'),log=get('warcom-core-rules'),uni=get('universal-equipment')
initSelection()
// Resolve saved profiles only after the team and loadout tables are ready.
const library=readRosterLibrary()
const prefs=readSavedCollection('fieldguide',{},cleanFavorites)
let lang=prefs.lang||0, team=get(prefs.team)||get('wrecka-krew'), page='team',tab=0,idx=0,coreTab=0,eqTab=0
let choices=prefs.choices||{},stars=prefs.stars||[],gear=prefs.gear||{},rosters=prefs.rosters||{}
function store(){localStorage.fieldguide=JSON.stringify({lang,team:team.slug,choices,stars,gear,rosters})}
const tr=(en,zh)=>lang?zh:en,loc=a=>a[lang],title=a=>esc(loc(a)),id=()=>team.slug+':'+idx
const nameCase=s=>s===s.toUpperCase()?s.toLowerCase().replace(/(^|[ -])([a-z])/g,(_,x,y)=>x+y.toUpperCase()):s
const clean=s=>esc(nameCase(s)),label=o=>clean(loc(o.name)),short=o=>clean(loc(o.name).replace(/^(BATTLECLADE |战斗支队)/,''))
const tabnames=()=>[tr('Operatives','特工'),tr('Team rules','小队规则'),tr('Ploys','计谋'),tr('Equipment','装备'),tr('Updates','更新')]
const sections=()=>[tr('Team selection','小队编成'),tr('Faction rules','阵营规则'),tr('Strategy ploys','战略计谋'),tr('Firefight ploys','交战计谋'),tr('Faction equipment','阵营装备'),tr('Markers & tokens','标识与指示物'),tr('Universal equipment','通用装备'),tr('Upgrades','升级'),tr('Inquisitorial requisition','审判庭征用命令')]
const tabs=(names,active,cmd)=>'<div class="tabs">'+names.map((n,i)=>button(cmd+':'+i,n,active===i?'on':'')).join('')+'</div>'
const img=(s,i,k=choices[s+':'+i]||0)=>figure(s,i,k,true)
function render(){
 const opened=[...main.querySelectorAll('details[open]')].map(el=>el.dataset.section)
 document.documentElement.lang=lang?'zh-CN':'en'
 head.innerHTML='<div class="bar"><div class="brand"><button type="button" class="logo" aria-label="'+tr('Kill Team logo','杀戮小队标志')+'"></button><div>KILL TEAM<small>'+tr('FIELD GUIDE','战地指南')+'<span class="version">v'+appVersion+'</span></small></div></div><nav>'+[
 ['team','teams',tr('Kill teams','杀戮小队')],['game','target',tr('Game','对战')],['missions','map',tr('Missions','任务')],['core','book',tr('Rules','规则')],['equip','bag',tr('Equipment','装备')],['saved','star',tr('Saved','收藏')],['links','link',tr('Links','链接')]].map(([p,k,n])=>button('nav:'+p,icon(k)+n,page===p?'on':'')).join('')+'</nav>'+
 button('search',icon('search')+'<span>'+tr('Search','搜索')+'</span><kbd>/</kbd>','search',tr('Search all rules','搜索全部规则'))+
 '<div class="lang">'+button('lang:0','EN',!lang?'on':'')+button('lang:1','中文',lang?'on':'')+'</div></div>'
 main.innerHTML=page==='missions'?mpHub():page==='game'?gameView():page==='team'?teamView():page==='core'?coreView():page==='equip'?equipView():page==='links'?linksView():savedView()
 linkTerms(main)
 localReader.mount()
 for(const key of opened){const el=main.querySelector('details[data-section="'+key+'"]');if(el)el.open=true}
 const strip=main.querySelector('.tabs'),active=strip?.querySelector('.on')
 if(active&&active.offsetLeft+active.offsetWidth-strip.offsetLeft>strip.clientWidth)strip.scrollLeft=active.offsetLeft-strip.offsetLeft-20
 store()
}
function teamView(){
 const s=team.slug,w=s==='wrecka-krew',b=s==='battleclade'
 return '<section class="banner '+(w?'ork':b?'mech':'other')+'"'+(banners.includes(s)?' style="--bgimg:url(img/'+s+'-banner.webp)"':'')+'><div class="inner"><div class="teamJump">'+button('teams',icon('grid')+tr('All teams','所有小队')+icon('down'),'pick')+recentTeams()+'</div>'+
 '<h1>'+title(team.title)+'</h1><div class="meta">'+(w?tr('Ork','欧克蛮人'):b?tr('Adeptus Mechanicus','机械修会'):esc(team.title[1-lang]))+' &nbsp; / &nbsp; '+esc(teamOptions(s,currentRoster().rows).map(groupLabel).join(' + '))+'</div>'+
 button('doc:'+s+':1',icon('file')+tr('Team guide','小队手册'),'pdfLink')+'</div></section><div class="inner">'+
 teamTabs()+(tab===7?markerView(s):tab===6?tacView():tab===5?rosterView():tab===0?operativeView():tab===4?updatesView():(tab===1?teamOverview():'')+ruleGroups(team,[[0,1,8,7,5],[2,3],[4]][tab-1]))+'</div>'
}
function operativeView(){
 const op=team.ops[idx],s=team.slug, key=id(), choice=choices[key]||0
 const isSaved=stars.includes(key), armor=gear[s]?.includes('EXTRA ARMOUR')&&s==='wrecka-krew'&&idx!==1
 const abilities=loc(op.tags).map(a=>a.filter(x=>!/[一-鿿]{15}/.test(x)&&!x.match(/^(You |Select |Whenever |If |This |若|每当)/)).map(esc).join(' · '))
 const model=button('figure:'+s+':'+idx+':'+choice,figure(s,idx,choice)+icon('search'),'model',figureTitle(s,idx,choice))
 return '<div class="split"><aside><div class="eyebrow">'+tr('Operatives','特工')+' <span>'+team.ops.length+'</span></div><div class="list">'+team.ops.map((o,i)=>button('op:'+i,'<span class="portrait">'+img(s,i)+'</span><strong>'+short(o)+'</strong>'+(stars.includes(s+':'+i)?icon('star'):icon('right')),i===idx?'active':'')).join('')+'</div></aside>'+
 '<article><section class="identity"><div class="blueprint"></div>'+model+'<div class="content"><div class="eyebrow orange">'+(op.selectionOnly?sections()[0]:tr('Datacard','数据卡'))+' &nbsp;/&nbsp; '+String(idx+1).padStart(2,'0')+(buildView(s,idx,choice)===true?'':'<span class="exampleTag">'+tr('Example model','参考模型')+'</span>')+'</div><h2>'+short(op)+'</h2>'+
 profileStats(op,armor)+'</div>'+
 button('save',icon('star'),'bookmark '+(isSaved?'marked':''),isSaved?tr('Remove from saved','取消收藏'):tr('Save operative','收藏特工'))+'</section>'+
 '<div class="equipment">'+loadoutControl(team,idx,choice)+
 (selection[s].exclude?.includes(idx)?'<span class="kit">'+tr('In-game transformation only','仅限对战中变异')+'</span>':button('addMember:'+idx,'+ '+tr('Add to roster','加入编成'),'outline primary'))+
 button('tab:3',icon('bag')+tr('Equipment','装备')+((gear[s]?.length)?' · '+gear[s].length:''),'outline')+button(sourceLink(team,idx),icon('file')+(op.selectionOnly?sections()[0]:tr('Full card','完整数据卡')),'outline')+'</div>'+
 weaponTable(team,idx,choice,armor)+
 selectedGear(team)+
 '<div class="panel"><h3>'+icon('book')+tr('Abilities & actions','技能与行动')+'</h3>'+button(sourceLink(team,idx),(op.selectionOnly?sections()[0]:abilities[0]||tr('Read original datacard','查看原始数据卡'))+icon('right'),'row')+
 actionLinks(team,idx)+(op.back?button('card:'+s+':back:'+idx,(abilities[1]||tr('Reverse side','背面规则'))+icon('right'),'row'):'')+
 (s==='wrecka-krew'&&idx===0?'<p><b>'+tr('Wrecka Boss','破坏头目')+'</b>　'+tr('Gain 1 Wrecka point each time this operative performs Shoot or Fight, excluding Guard.','每当这名特工进行射击或近战行动时，获得 1 点破坏点数（戒备除外）。')+'</p>':'')+'</div></article></div>'
}
function profileStats(op,armor){
 const stats=[...loc(op.stats)]
 if(armor){stats[1]=(parseInt(stats[1])-1)+'"';stats[2]=(parseInt(stats[2])-1)+'+'}
 const statNames=['APL',tr('Move','移动'),tr('Save','豁免'),tr('Wounds','耐伤')]
 return '<div class="stats">'+stats.map((v,i)=>'<div class="'+(armor&&(i===1||i===2)?'buff':'')+'"><small>'+statNames[i]+'</small><b>'+icon(['apl','move','save','wounds'][i])+esc(v)+'</b></div>').join('')+'</div>'
}
function weaponTable(d,i,k,armor){
 const op=d.ops[i],wp=loc(op.wp),rows=weaponRows(d,i,k,lang)
 const cols=[tr('Name','名称'),tr('ATK','攻击'),tr('Hit','命中'),tr('DMG','伤害'),tr('Weapon rules','武器规则')]
 const body=rows.map(n=>'<tr>'+wp[n].map((v,j)=>'<td>'+(j===4?ruleChips(v,sourceLink(d,i)):j===0?weaponDice(d,i,n,wp[n]):esc(v))+'</td>').join('')+'</tr>').join('')
 return profileCorrection(d,i)+(op.selectionOnly?warning(tr('Base stats from the 2024 English card, p. 8. The current edition omits this card and updates its abilities.','基础属性来自 2024 年英文版第 8 页。现行版本 未收录本卡，其技能以最新勘误为准。')+button('doc:'+d.slug+':10',tr('Errata','勘误'),'text')):'')+
 (op.diff||d.updated[0]!==d.updated[1]?warning(sourceNote(d)):'')+
 (armor?warning(tr('Extra Armour applied to Move and Save.','已计入附加装甲对移动和豁免的修正。')):'')+
 (wp.length?'<div class="panel"><h3>'+icon('target')+tr('Weapons','武器')+'</h3><table><thead><tr>'+cols.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>':'')
}
function selectedGear(d,r=currentRoster(),equipment=gear[d.slug]||[]){
 const items=itemList(d)
 return [...new Set(equipment)].map(key=>{
  const item=items.find(x=>x.key===key)
  if(!item)return ''
  const variant=gearVariants[key]?.[r.variants[key]||0]
  return button('card:'+item.doc.slug+':rule:'+item.i,icon('bag')+label(item)+(variant?' · '+title(variant):'')+icon('right'),'row')
 }).join('')
}
function warning(s){return '<div class="warning">'+s+'</div>'}
function ruleChips(s,source,l=lang){
 const split=s.replace(/\u0007/g,'').split(/[,，、;；]/).map(x=>x.trim()).filter(Boolean)
 return split.map(text=>{
  if(/^[-–—]$/.test(text))return esc(text)
  const normal=text.toLowerCase().replace(/^眩晕/,'晕眩').replace(/^距离/,'范围').replace(/^关键穿刺|^穿刺暴击/,'穿刺')
  const i=keywords.findIndex(pair=>{
   const stem=pair[l][0].split(' ')[0].toLowerCase()
   return (normal.startsWith(stem)&&(!normal.includes('*')||!normal.startsWith('爆炸物')))||hasDevastatingRadius(stem,normal)
  })
  if(i>=0)return button((source?'key:':'weaponHelp:')+i,esc(text),'chip')
  return source?button(source,esc(text),'chip'):'<span class="chip">'+esc(text)+'</span>'
 }).join(' ')
}
function hasDevastatingRadius(stem,value){
 return (stem==='毁灭'||stem==='devastating')&&/^\d+["″”]\s*/.test(value)&&value.includes(stem)
}
function ruleRow(d,i){
 const r=d.rules[i],toggle=r.kind===4,on=gear[d.slug]?.includes(r.name[0])
 const from=r.at[0],to=d.rules[i+(r.parts||1)-1].at[0]
 const pages=from===to?tr('p. '+from,'第 '+from+' 页'):tr('pp. '+from+'–'+to,'第 '+from+'–'+to+' 页')
 const count=r.parts?'<span class="partcount">'+tr(r.parts+' parts',r.parts+' 部分')+'</span>':''
 return '<div class="rule">'+button('card:'+d.slug+':rule:'+i,'<span>'+label(r)+count+'</span><small>'+pages+'</small>'+icon('right'),'row')+(toggle?button('gear:'+i,on?icon('check'): '+',on?'added':'add',tr('Track equipment','标记装备')+' · '+loc(r.name)):'')+'</div>'
}
function ruleGroups(d,kinds){
 return (kinds.includes(4)&&d===team?rosterStatus()+'<p class="muted">'+button('showRoster',tr('Edit roster & universal equipment','编辑编成与通用装备'),'text')+' · '+tr('Only Extra Armour changes displayed stats.','仅附加装甲会自动调整显示的属性。')+'</p>':'')+
 (d.team?kinds.map(k=>ruleDeck(d,k)).join(''):
 '<div class="columns">'+kinds.map(k=>{let rows=d.rules.map((r,i)=>r.kind===k&&r.start==null?ruleRow(d,i):'').join('');return rows?'<section class="panel"><h3>'+sections()[k]+'</h3>'+rows+'</section>':''}).join('')+'</div>')
}
function sourceNote(d){
 const l=priority(d),which=l?tr('Chinese','中文'):tr('English','英文')
 return tr('Rules source · ','规则依据 · ')+which+' · '+esc(d.updated[l])+(d.team?tr(' · English governs team rules.',' · 小队规则以最新英文版为准。'):tr(' · Newest first, English on equal dates.',' · 优先使用最新版，同日以英文为准。'))
}
function updatesView(){
 return warning(sourceNote(team))+reviewPanel(team)+'<div class="panel"><h3>'+tr('Team documents','小队文件')+'</h3>'+teamLogRow(team)+
 button('doc:'+team.slug+':1',tr('Complete team guide','完整小队手册')+icon('right'),'row')+'</div>'+updatePanel()
}
function frame(t,body){return '<div class="inner separate"><h1>'+t+'</h1>'+body+'</div>'}
function pages(d,items){return '<div class="panel">'+items.map(([p,t])=>button('doc:'+d.slug+':'+p,esc(t)+'<small>'+p+' / '+loc(d.pages)+'</small>'+icon('right'),'row')).join('')+'</div>'}
function coreView(){
 const titles=[tr('Reference','实战速查'),tr('Weapon rules','武器规则'),tr('Updates','规则更新'),tr('Lite Rules','简化规则')]
 const ruleTabs='<div class="tabs">'+[0,1,2,3,5,...(localReader.enabled?[4]:[])].map(n=>button('core:'+n,n===4?tr('Core Book','核心书'):n===5?sections()[5]:titles[n],coreTab===n?'on':'')).join('')+'</div>'
 return frame(tr('Rules','规则'),ruleTabs+
 [()=>ruleLibrary()+fieldList(mainIndex,lang,false),
 ()=>'<div class="panel">'+keywords.map((k,i)=>button('key:'+i,title([k[0][0],k[1][0]])+'<small>'+esc(k[1-lang][0])+'</small>'+icon('right'),'row')).join('')+'</div>',
 ()=>updatePanel()+pages(log,updates[lang].map((t,i)=>[i+1,[tr('Latest errata','最新勘误'),tr('Latest commentary','最新规则注解'),tr('Previous errata','先前勘误'),tr('Terrain & Vantage','地形与制高点'),tr('Killzones','杀戮区'),tr('Previous commentary','先前规则注解'),tr('Dice & actions','骰子与行动'),tr('Weapons & terrain','武器与地形'),tr('Examples','示例')][i]])),
 ()=>'<div class="panel">'+button('doc:'+lite.slug+':1',icon('file')+tr('Read Lite Rules','阅读简化规则')+icon('right'),'row orange')+guide.map((g,i)=>button('guide:'+i,esc(g[lang+1])+icon('right'),'row')).join('')+'</div>',
 ()=>'<section class="localReader"></section>',()=>markerView('core')][coreTab]())
}
function equipView(){return frame(tr('Equipment','装备'),tabs([tr('Universal','通用装备'),title(team.title)],eqTab,'eq')+(eqTab?ruleGroups(team,[4]):button('showRoster',tr('Choose equipment','选择装备')+' · '+title(team.title),'outline')+'<p></p>'+ruleGroups(uni,[6])+button('doc:universal-equipment:1',tr('Universal equipment guide','通用装备手册'),'outline')))}
function linksView(){
 const sites=[
  ['https://www.warhammer-community.com/en-gb/downloads/kill-team/','download',tr('Official downloads','官方下载'),'Warhammer Community',tr('Download Kill Team rules, team PDFs and the latest updates.','下载杀戮小队规则、小队 PDF 和最新勘误。')],
  ['https://battlekit.killteam.ru/','book',tr('Community reference','社区速查'),'BattleKit',tr('Look up rules, operative cards, ploys and equipment.','查阅规则、特工数据卡、计谋与装备。')],
  ['https://killteam.cn/','target',tr('Chinese companion','中文助手'),'Killteam.cn',tr('Explore the Chinese rules library, team guides and battle planner.','查阅中文规则和小队指南，使用对战助手。')]
 ]
 return frame(tr('Useful links','常用链接'),'<div class="resourceGrid">'+sites.map(([url,symbol,category,name,description])=>
  '<a class="resourceCard" href="'+esc(url)+'" rel="noopener noreferrer"><span class="resourceKind">'+icon(symbol)+category+icon('external')+'</span><strong>'+name+'</strong><span>'+description+'</span><small>'+esc(new URL(url).hostname.replace(/^www\./,''))+'</small></a>'
 ).join('')+'</div><div class="linkHint">'+tr('Links open in your browser. Your game stays in the guide.','链接将在浏览器中打开，对战进度保留在本应用中。')+'</div><div class="warning" id="linkError" role="status" hidden></div>')
}
function linkUnavailable(){
 const notice=$('#linkError')
 if(notice){notice.hidden=false;notice.textContent=tr('Unable to open this link. Check your default browser.','无法打开链接，请检查默认浏览器。')}
}
function savedView(){return frame(tr('Saved','收藏'),savedLists()+'<h2>'+tr('Saved operatives','收藏特工')+'</h2><div class="panel">'+(stars.map(s=>{const [slug,i]=s.split(':'),t=get(slug);return button('go:'+s,short(t.ops[i])+'<small>'+title(t.title)+'</small>'+icon('right'),'row')}).join('')||'<p>'+tr('Use the bookmark on a datacard to save an operative and its latest loadout.','点击数据卡上的书签，收藏特工及其最新配置。')+'</p>'+button('teams',tr('Browse teams','浏览小队'),'outline'))+'</div>')}

function popup(t,body,cls=''){
 modal.className=cls
 modal.innerHTML='<div class="dialogtop"><h3>'+t+'</h3>'+button('close',icon('close'),'',tr('Close','关闭'))+'</div>'+body
 linkTerms(modal)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function search(teamsOnly){
 const rows=[],add=(act,names,group,more='')=>rows.push({act,names,group,q:(names.join(' ')+ ' '+more).toLowerCase()})
 for(const t of teams){
  const info=teamInfo(t.slug)
  add('go:'+t.slug+':0',t.title,teamsOnly?info.caption:t.ops.length+' '+tr('profiles','种特工'),info.search)
  rows.at(-1).info=info
 }
 if(!teamsOnly){
  topics.forEach(t=>add('topic:'+t.id,t.name,loc(topicGroups[t.group]),(fieldTerms[t.id]||[]).join(' ')+' '+t.body.join(' ')+' '+detailSearch(t)))
  guide.forEach((g,i)=>add('guide:'+i,g.slice(1,3),tr('Lite Rules','简化规则'),g.slice(3).join(' ')))
  keywords.forEach((k,i)=>add('key:'+i,k.map(a=>a[0]),tr('Weapon rules','武器规则'),k.map(a=>a[1]).join(' ')))
  for(const t of [uni,...teams]){
   t.ops.forEach((o,i)=>add('go:'+t.slug+':'+i,o.name,loc(t.title),o.wp.flat(2).join(' ')+' '+o.tags.flat(3).join(' ')+' '+forCard(t,'op',i).flat().join(' ')))
   t.rules.forEach((r,i)=>r.start==null&&add('card:'+t.slug+':rule:'+i,r.name,loc(t.title)+' · '+sections()[r.kind],forCard(t,'rule',i).flat().join(' ')))
  }
  for(const i of [2026,2025,2024,...mpOrder]){
   const names=i>2000?['Approved Ops '+i,'认证行动 '+i]:mpPair(mpLabels[i])
   add('mp:book:'+i,names,tr('Missions','任务'),(mpRows[i]||[]).map(r=>r.name).join(' '))
  }
  addMarkerSearch(add)
  addNativeSearch(add)
  updates[0].forEach((u,i)=>add('doc:'+log.slug+':'+(i+1),['Update log · '+(i+1),'更新日志 · '+(i+1)],loc(log.title),u+' '+updates[1][i]))
 }
 popup(teamsOnly?tr('All teams · 50','所有小队 · 50'):tr('Search field guide','搜索战地指南'),'<input id="q" autocomplete="off" placeholder="'+(teamsOnly?tr('Team name in English or Chinese','输入小队中文或英文名称'):tr('Teams, operatives, weapons, rules…','小队、特工、武器、规则…'))+'">'+(teamsOnly?teamFilters():'')+'<div class="results"></div>','lookup')
 const input=$('#q')
 if(teamsOnly)bindFilters(input)
 input.oninput=()=>{
  let q=input.value.trim().toLowerCase(),matches=rows.filter(r=>(!teamsOnly||filterTeam(r.info))&&normalizeQuery(q).split(/\s+/).every(w=>r.q.includes(w))).sort((a,b)=>Number(b.names.join(' ').toLowerCase().includes(q))-Number(a.names.join(' ').toLowerCase().includes(q)))
  if(!teamsOnly&&q&&localReader.enabled)matches.splice(6,0,...localReader.matches(q))
  if(teamsOnly)$('#filterCount').textContent=matches.length+' / '+teams.length
  $('.results').innerHTML=matches.slice(0,q?180:50).map(r=>button(r.act,'<div>'+clean(loc(r.names))+'<sub>'+clean(r.names[1-lang])+'</sub></div><small>'+esc(r.group)+'</small>'+icon('right'),'row')).join('')||'<p>'+tr('No matches','无匹配结果')+'</p>'
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('.results button')?.click()}
 input.oninput();input.focus()
}
function partLinks(d,index,l){
 const root=d.rules[index].start??index
 const first=d.rules[root]
 if(!first.parts)return ''
 return '<div class="parts">'+Array.from({length:first.parts},(_,j)=>{
  const n=root+j,page=d.rules[n].at[0]
  const text=l?'第 '+(j+1)+' 部分':'Part '+(j+1)
  const ref=l?'第 '+page+' 页':'p. '+page
  return button('part:'+n,text+'<small>'+ref+'</small>',n===index?'selected':'',text+' · '+ref)
 }).join('')+'</div>'
}
function action(cmd,inside=false){
 if(cmd.startsWith('mp:'))return mpAction(cmd)
 if(cmd.startsWith('field:'))return fieldAction(cmd.split(':').slice(1))
 if(cmd.startsWith('localPage:'))return localReader.open(Number(cmd.split(':')[1]))
 if(refAction(cmd,inside))return
 if(intelAction(cmd))return
 const [a,b,c,f]=cmd.split(':'),n=Number(b),v=window.currentDoc
 if(abilityAction(cmd)||objectivesAction(cmd)||libraryAction(cmd)||combatAction(cmd)||currentAction(cmd)||duelAction(cmd)||battleAction(cmd)||galleryAction(cmd)||rosterEditor().rosterAction(cmd))return
 if(a==='markers'||a==='token'){markerDialog(b,a==='token'?+c:null);return}
 if(a==='weaponHelp'){refAction('topic:weapon'+n,false);if(v&&rulePanel.open&&ruleLang!==v.l){ruleLang=v.l;paintReference()}return}
 if(a==='close'){modal.close();return}
 if(a==='search'||a==='teams'){search(a==='teams');return}
 if(a==='guide'||a==='key'){
  let isKey=a==='key',k=keywords[n],g=guide[n]
  popup(esc(isKey?loc(k)[0]:g[lang+1]),'<div class="definition"><p>'+esc(isKey?loc(k)[1]:g[lang+3])+'</p>'+correctionLink(isKey,n)+button('doc:'+lite.slug+':'+(isKey?3:g[0]),icon('book')+tr('Lite Rules','简化规则'),'outline')+button('translate:'+cmd,lang?'EN':'中文','outline')+'</div>')
  return
 }
 if(a==='translate'){lang=1-lang;render();action(b+':'+c);return}
 if(a==='amendment'){
  const d=get(b),l=b==='wrecka-krew'?priority(d):lang
  nativePage(d,teamUpdates[b][l],null,1,l);return
 }
 if(a==='doc'){nativePage(get(b),+c);return}
 if(a==='original'){const d=get('battleclade'),at=d.rules[n].at;nativePage(d,at[0],['rule',at[1],n]);return}
 if(a==='card'){
  if(c==='rule'&&(updatedCard(get(b),+f)||reviewedCard(get(b),+f)))return
  const t=get(b),o=c==='rule'?t.rules[f]:t.ops[f],at=c==='back'?o.back:o.at
  nativePage(t,at[0],at[1]===null?null:[c,at[1],+f]);return
 }
 if(a==='part'){
  const [p,j]=v.d.rules[n].at
  nativePage(v.d,p,['rule',j,n],v.zoom,v.l);return
 }
 if(['turn','whole','zoom','switch','retry'].includes(a)){
  nativePage(v.d,v.p+(a==='turn'?n:0),['turn','whole'].includes(a)?null:v.cut,a==='zoom'?Math.min(2,Math.max(.85,v.zoom+n*.15)):v.zoom,a==='switch'?1-v.l:v.l);return
 }
 if(modal.open)modal.close()
 if(a==='go'){team=get(b);idx=+c;tab=0;tacFilter='all';page='team'}
 if(a==='nav'){if(page==='team'&&b==='team'){search(true);return}page=b}
 if(a==='lang')lang=n
 if(a==='eq')eqTab=n
 if(a==='core')coreTab=[0,1,2,3,5].includes(n)||(n===4&&localReader.enabled)?n:0
 if(a==='tab')tab=n
 if(a==='op')idx=n
 if(a==='save')stars=stars.includes(id())?stars.filter(s=>s!==id()):[id(),...stars]
 if(a==='gear'){
  const key=team.rules[n].name[0],list=gear[team.slug]||[]
  gear[team.slug]=list.includes(key)?list.filter(x=>x!==key):[...list,key]
 }
 render()
 if(['go','nav','tab'].includes(a))window.scrollTo(0,0)
 if(page==='team'&&tab===0&&matchMedia('(max-width:760px)').matches)$('.list .active')?.scrollIntoView({block:'nearest',inline:'center'})
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)action(b.dataset.do,rulePanel.contains(b));else if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()})
document.addEventListener('change',e=>{
 if(e.target.dataset.score){battleAction('game:record:'+e.target.dataset.score+':'+e.target.value);return}
 if(e.target.id==='opponent'){chooseOpponent(e.target.value);return}
 if(e.target.dataset.grade!=null){battleAction('game:grade:'+e.target.dataset.grade+':'+e.target.value);return}
 if(e.target.dataset.edit){rosterEditor(editingOpponent?drafts[team.slug]:null).rosterChange(e.target);return}
 if(e.target.id==='choice')choices[id()]=+e.target.value
 if(e.target.id!=='choice')return
 render()
})
document.addEventListener('keydown',e=>{if(e.key==='/'&&!modal.open&&!rulePanel.open&&!e.target.matches('input,textarea')){e.preventDefault();search(false)}})
modal.addEventListener('close',()=>{if(!modal.open){modal.replaceChildren()}})
window.backAction=()=>{if(rulePanel.open)return refAction('refBack',true);if(modal.open){if(!backBriefing())modal.close();return true}if(editingOpponent){editingOpponent=false;render();return true}if(page!=='team'||tab){page='team';tab=0;render();return true}return false}
render()
