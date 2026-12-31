// IDs correspond to the isolated marker illustrations. Only the captions and
// use reminders below are part of the searchable general guide.
const generalMarkers=[
 ['Engage order','交战命令','Light side ready, dark side expended.','亮面为就绪，暗面为待机。','orders'],
 ['Conceal order','隐匿命令','Flip when the operative is expended. Keep its order.','特工变为待机时翻面，保留原命令。','orders'],
 ['Injured','受创','Mark an operative below half its starting wounds.','剩余耐伤低于初始值的一半时放置。','damage'],
 ['Guard','戒备','Identify the operative on guard.','标出正在戒备的特工。','guard'],
 ['APL +1 / −1','行动点上限 +1 / −1','Show the current change to APL.','标明当前行动点上限的修正值。','stats'],
 ['Generic tokens','通用指示物','Agree on one symbol for each effect without a dedicated token.','没有专用指示物时，与对手约定每个符号代表的效果。','markers'],
 ['Recon','侦察','Tac Op archetype','战术行动类型','scout'],
 ['Security','安全保护','Tac Op archetype','战术行动类型','seekers'],
 ['Seek & Destroy','搜索与摧毁','Tac Op archetype','战术行动类型','eliminate'],
 ['Infiltration','渗透','Tac Op archetype','战术行动类型','sabotage'],
 ['Frag grenade','破片手雷','Track available frag grenades.','记录可用的破片手雷。'],
 ['Krak grenade','穿甲手雷','Track available krak grenades.','记录可用的穿甲手雷。'],
 ['Stun grenade','震荡手雷','Track available stun grenades.','记录可用的震荡手雷。'],
 ['Ammo pile','弹药堆（弹药储备）','Mark the equipment location.','标出弹药堆的位置。'],
 ['Comms device','通讯装置','Mark the equipment location.','标出通讯装置的位置。'],
 ['Mine','地雷','Mark the mine’s position.','标出地雷的位置。'],
 ['Smoke grenade','烟雾手雷','Mark the centre of the smoke.','标出烟雾中心。'],
 ['Generic markers','通用标识','Use the symbol side for a location without a dedicated marker.','没有专用标识时，用图案面标出位置。','markers'],
 ['Objective markers','目标标识','Match the numbers to the mission map.','按任务地图上的编号摆放。','markers'],
 ['Initiative','先手','Give this to the player with initiative.','交给拥有先手的玩家。','initiative']
].map(([en,zh,help,cn,topic],i)=>[en,zh,'core-'+i,topic?'topic:'+topic:'card:universal-equipment:rule:'+([7,7,6,0,2,3,11][i-10]),help,cn])
// These booklets have no symbol sheet. The generic counters below are
// suggestions only. Each entry links to its rule or operative.
const suggestedMarkers={
 wyrmblade:[['Soulsight token','侍仆魂视指示物','back:6'],['Soulsight · Sanctus Talon','侍仆魂视 · 利爪圣裁者','back:7']],
 'void-dancer-troupe':[['Humbling Cruelty token','残忍贬低指示物','op:1'],['Saedath','剧目','rule:2']],
 'gellerpox-infected':[['Techno-curse token','科技诅咒指示物','op:0']],
 'hunter-clade':[['Protector','守护者'],['Conqueror','征服者'],['Bulwark','壁垒'],['Aggressor','进攻者'],['Neutral','平衡']].map(([a,b],i)=>[a+' Imperative',b+'条令','rule:'+(i<3?4:5)]),
 'chaos-cult':[['Malefic Vortex marker','凶恶漩涡标识','op:3'],['Accursed Gifts','诅咒之礼','rule:1']],
 warpcoven:[['Temporal Flux marker','时空波涌标识','back:1'],['Mindburn token','焚却理智指示物','back:2'],['Alight token','点明标识','back:2']],
 'elucidian-starstriders':[['Claim marker','声明标识','rule:7'],['Warrant of Trade','贸易许可','rule:1']],
 'angels-of-death':[['Aggressive','猛攻'],['Dueller','决斗家'],['Resolute','坚决'],['Stealthy','隐匿'],['Mobile','机动'],['Hardy','强健'],['Sharpshooter','神射手'],['Siege Specialist','攻城战专家']].map(([en,zh],i)=>[en,zh,'rule:'+(3+Math.floor(i/3))]),
 'plague-marines':[['Poison token','毒素指示物','rule:2'],['Cloud of Flies marker','飞蝇群标识','rule:6']]
}
function markerList(s){
 if(s==='core')return generalMarkers
 if(teamMarkers[s])return teamMarkers[s]
 return (suggestedMarkers[s]||[]).map(([en,zh,cmd],i)=>[en,zh,'counter-'+(i+1),'card:'+s+':'+cmd])
}
function markerLabel(s){return s==='core'?tr('General','通用'):loc(get(s).title)}
function markerArt(row){
 const code=row[2]
 return code.startsWith('counter-')?'<span class="reverseCounter">'+code.slice(8).padStart(2,'0')+'</span>':'<img src="img/markers/'+esc(code)+'.png" alt="">'
}
function markerView(s){
 const general=s==='core',rows=markerList(s),generic=!!suggestedMarkers[s]
 const sections=general?[[0,6,'Orders & status','命令与状态'],[10,17,'Grenades & equipment','手雷与装备'],[17,20,'Mission & initiative','任务与先手'],[6,10,'Tac Ops','战术行动']]:[[0,rows.length]]
 const top='<div class="markerTop"><h2>'+esc(markerLabel(s))+' · '+rows.length+'</h2>'+
 (general?'':button('markers:core',icon('grid')+tr('General markers','通用标识'),'outline'))+'</div>'
 const note=generic?'<p class="markerHelp">'+tr('This team has no illustrated key. The numbered counters are optional reminders. Select one to find its rule.','本小队没有专用图表。下列编号仅供记录效果使用，可点选查看相关规则。')+'</p>':''
 return '<section class="markerView">'+top+note+sections.map(([a,b,en,zh])=>(en?'<h3>'+tr(en,zh)+'</h3>':'')+
 '<div class="markerGrid">'+rows.slice(a,b).map((row,i)=>button('token:'+s+':'+(a+i),'<span class="markerArt">'+markerArt(row)+'</span><b>'+esc(loc(row))+'</b>'+(general&&a===0&&i<2?'<small>'+tr('Ready / Expended','就绪 / 待机')+'</small>':''),'markerTile')).join('')+'</div>').join('')+
 (generic?'<div class="genericKey">'+markerArt(generalMarkers[5])+markerArt(generalMarkers[17])+'</div>':'')+
 [...new Set((teamMarkers[s]||[]).map(r=>r[3]))].map(i=>button('card:'+s+':rule:'+i,icon('book')+label(get(s).rules[i])+' · '+get(s).rules[i].at[0]+icon('right'),'text')).join('')+'</section>'
}
function markerDialog(s,index){
 const g=page==='game'?battles[team.slug]:null
 const related=[...new Set([g?.slug||team.slug,g?.opponent?.slug,s,'core'].filter(Boolean))]
 const tabs='<div class="markerSwitch">'+related.map(slug=>button('markers:'+slug,esc(markerLabel(slug)),slug===s?'outline primary':'outline')).join('')+'</div>'
 if(index==null){popup(sections()[5],tabs+markerView(s),'markerModal');return}
 const rows=markerList(s),row=rows[index]
 if(!row)return
 const cmd=typeof row[3]==='number'?'card:'+s+':rule:'+row[3]:row[3]
 const desc=s==='core'?row[4+lang]:suggestedMarkers[s]?tr('Suggested counter','建议使用的指示物'):tr('Team guide · p. ','小队手册 · 第 ')+get(s).rules[row[3]].at[0]+(lang?' 页':'')
 const turn=step=>button('token:'+s+':'+((index+step+rows.length)%rows.length),icon(step>0?'right':'back'),'outline',step>0?tr('Next','下一个'):tr('Previous','上一个'))
 popup(esc(markerLabel(s)),'<div class="markerFocus"><div>'+turn(-1)+markerArt(row)+turn(1)+'</div><h2>'+esc(loc(row))+'</h2><small>'+esc(row[1-lang])+'</small><p>'+esc(desc)+'</p>'+
 button('markers:'+s,icon('grid')+sections()[5],'outline')+button(cmd,icon('book')+(teamMarkers[s]?tr('Full guide','完整图表'):tr('Related rules','相关规则')),'outline')+'</div>','markerModal')
}
function addMarkerSearch(add){
 for(const s of ['core',...teams.map(t=>t.slug)])markerList(s).forEach((r,i)=>add('token:'+s+':'+i,r.slice(0,2),markerLabel(s)+' · '+sections()[5],(s==='core'?'general 通用':get(s).title.join(' '))+' marker token 标识 指示物'))
}
