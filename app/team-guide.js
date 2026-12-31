// Each Tac Op keeps the same numeric ID as the mission scorer.
const tacTopics=['','scout','flare','scan','eliminate','blood','trophy','seekers','perimeter','ritual','sabotage','devices','plans']
const tacGroups={
 recon:{icon:'target',ids:[1,2,3]},
 destroy:{icon:'wounds',ids:[6,5,4]},
 security:{icon:'save',ids:[7,8,9]},
 infiltration:{icon:'move',ids:[10,11,12]}
}
const groupLabel=key=>loc(topicById.get(tacTopics[tacGroups[key].ids[0]]).name).split(' · ')[0]
function teamOptions(slug,rows=[]){
 const record=teamArchetypes[slug]
 if(!record)return []
 if(slug!=='blades-of-khaine'||rows.length!==8)return record.groups
 // Three Aspect pairs in profile order, Exarch then Warrior.
 const counts=[0,0,0]
 for(const row of rows)counts[Math.floor(row.i/2)]++
 return record.groups.filter((key,i)=>!i||counts[i-1]===Math.max(...counts))
}
function groupChips(keys,selected='',showAll=false){
 const chip=(key,content)=>'<button data-do="archetype:'+key+'" class="typeChip '+key+'" aria-pressed="'+(key===selected)+'">'+content+'</button>'
 return '<div class="typeFilters">'+(showAll?chip('all',tr('All','全部')):'')+keys.map(key=>chip(key,icon(tacGroups[key].icon)+esc(groupLabel(key)))).join('')+'</div>'
}
function aspectNote(slug,rows){
 if(slug===ia)return tr('Any archetype is available.','可选择任意一种类型。')
 if(slug!=='blades-of-khaine')return ''
 const rule=tr('Choose Seek and Destroy or the most common Aspect’s archetype. A tie allows either tied Aspect.','可选搜索与摧毁或编成中人数最多的武道对应类型。并列时可选其中一种。')
 return rule+(rows.length===8?'':' '+tr('Showing all possibilities until the roster has eight operatives.','编成满八人前显示所有可能类型。'))
}
let tacFilter='all'
function tacView(){
 const slug=team.slug,rows=currentRoster().rows,keys=teamOptions(slug,rows)
 if(!keys.includes(tacFilter))tacFilter='all'
 const visible=keys.filter(k=>tacFilter==='all'||k===tacFilter)
 const record=teamArchetypes[slug]
 const note=aspectNote(slug,rows)
 return '<section class="tacIndex"><div class="typeHeading">'+groupChips(keys,tacFilter,true)+
 button('doc:'+slug+':'+record.page,icon('file')+tr('Team selection','小队编成')+' · '+record.page,'text')+'</div>'+
 (note?'<p class="tacHint">'+esc(note)+'</p>':'')+visible.map(key=>{
  const group=tacGroups[key]
  return '<section class="tacBand '+key+'"><h2>'+icon(group.icon)+esc(groupLabel(key))+'</h2><div class="intelGrid">'+group.ids.map(n=>{
   const id=tacTopics[n],t=topicById.get(id)
   return '<article class="tacTile"><h3>'+title(tacNames[n])+'</h3><b>'+tr('Reveal & conditions','公开与条件')+'</b><p>'+esc(loc(guideDetails[id].condition))+'</p><b>'+tr('Play & scoring','执行与计分')+'</b><p>'+esc(loc(t.body))+'</p>'+
    button('topic:'+id,icon('book')+tr('Steps & tactics','步骤与战术')+icon('right'),'tacMore')+'</article>'
  }).join('')+'</div></section>'
 }).join('')+'</section>'
}
// Keep custom scenarios and previously saved choices available. Never rewrite a score.
function tacPicker(side,n,t){
 const keys=teamOptions(side?.slug,side?.roster?.rows)
 const label=tr('Tac Op','战术行动')
 const option=i=>'<option value="'+i+'"'+(i===t?' selected':'')+'>'+title(tacNames[i])+'</option>'
 const other=Object.keys(tacGroups).filter(k=>!keys.includes(k))
 const options=keys.length?option(0)+keys.map(k=>'<optgroup label="'+esc(groupLabel(k))+'">'+tacGroups[k].ids.map(option).join('')+'</optgroup>').join('')+
 (other.length?'<optgroup label="'+tr('Other archetypes','其他类型')+'">'+other.flatMap(k=>tacGroups[k].ids).map(option).join('')+'</optgroup>':''):tacNames.map((_,i)=>option(i)).join('')
 const mismatch=keys.length&&t&&!keys.some(k=>tacGroups[k].ids.includes(t))
 return '<label>'+label+'<select data-objective="tac:'+n+'" aria-label="'+label+'">'+options+'</select></label>'+
 (mismatch?'<small class="tacMismatch" role="status">'+tr('Outside this team’s archetypes. Check the mission pack.','超出该小队可选类型，请核对任务包。')+'</small>':'')
}
function recentTeams(){
 const key='fieldguide.recentTeams.v1'
 const prev=JSON.parse(localStorage.getItem(key)||'[]')
 const others=prev.filter(s=>s!==team.slug&&teamArchetypes[s]).slice(0,3)
 const next=[team.slug,...others]
 if(prev[0]!==team.slug)localStorage.setItem(key,JSON.stringify(next))
 if(!others.length)return ''
 return '<div class="recentTeams" aria-label="'+tr('Recent teams','最近小队')+'">'+others.map(s=>button('recentTeam:'+s,title(get(s).title))).join('')+'</div>'
}
function intelAction(cmd){
 const [key,value]=cmd.split(':')
 if(key==='recentTeam'&&teamArchetypes[value]){
  team=get(value);idx=0;tacFilter='all'
 }else if(key==='archetype'){
  tab=6;tacFilter=value
 }else return false
 const refresh=key==='archetype'&&main.querySelector('.tacIndex')
 render()
 if(!refresh)window.scrollTo(0,0)
 else main.querySelector('.typeChip[aria-pressed=true]')?.focus({preventScroll:true})
 return true
}
function teamOverview(){
 const rows=currentRoster().rows,slug=team.slug
 const note=aspectNote(slug,rows)
 return '<div class="teamSummary"><div><strong>'+tr('Tac Ops','战术行动')+'</strong>'+groupChips(teamOptions(slug,rows))+'</div>'+
 button('tab:7',icon('grid')+sections()[5],'outline')+button('tab:5',icon('teams')+tr('Roster','编成')+' · '+rows.length+icon('right'),'outline')+'</div>'+
 (note?'<p class="tacHint">'+esc(note)+'</p>':'')
}

// The original two teams also use full rulings as summaries for selected cards.
const teamReminders={
 'wrecka-krew':{
  'WAAAGH!':['Friendly melee weapons gain Balanced. Re-roll one attack die.','己方近战武器获得平衡，可重掷一枚攻击骰。'],
  'TUFF GITZ':['When a friendly operative on Engage is shot, you can re-roll one defence die.','持交战命令的己方特工遭到射击时，可重掷一枚防御骰。'],
  'DESTRUCTION':['Friendly ranged weapons gain Saturate. The defender cannot retain cover saves.','己方远程武器获得集中，防御方不能保留掩体豁免。'],
  'AMPED UP':['Each friendly operative on Engage may immediately heal up to D3 + 1 lost wounds. Roll separately.','每名持交战命令的己方特工可立即恢复至多 D3 + 1 点已失耐伤，分别掷骰。'],
  'JUST A SCRATCH':['Ignore the normal damage from one attack die against a friendly operative. Excludes Bomb Squigs.','忽略一枚攻击骰对己方特工造成的普通伤害。炸弹跳跳除外。'],
  'DEMOLITION JOB':['After Shoot or Fight, before removing casualties, put a Demolition marker in the target’s control range (primary for Blast). Against enemies within 3″ of it, a non-Squig may spend one free Wrecka point when shooting, fighting or retaliating. Remove the marker at the next Ready step.','射击或近战后，在移除伤员前将爆破标记放入目标的控制范围内（爆炸武器取主目标）。对距标记 3″ 内的敌人射击、近战或反击时，除炸弹跳跳外可免费花费一点破坏点数。下次就绪步骤移除标记。'],
  'PROPPA SCRAP':['During a Breaka Boy or Boss Nob activation, allow that operative to Fight twice in that activation.','在破坏小子或破坏头目激活时使用，允许该特工本次激活近战两次。'],
  'KABOOM!':['On selecting a Blast weapon for Shoot, add 1″ to Blast and gain Severe against the primary target for this action. No Drill Rokkits in the same action. Severe alone generates no Wrecka point.','射击时选用爆炸武器，本次行动爆炸范围加 1″，对主目标获得严重。不能在同一行动中使用钻头火箭。严重本身不产生破坏点数。'],
  'DRILL ROKKITS':['Once per turning point when shooting with a rokkit launcha or ’eavy rokkit launcha, exchange Blast for Piercing 1 for the action.','每转折点一次，使用火箭发射器或重型火箭发射器射击时，本次行动可将爆炸换为穿刺 1。'],
  'ENGINE OIL':['Once per turning point when activating a non-Squig, ignore injury changes to its stats and weapons for that activation.','每转折点一次，激活非炸弹跳跳特工时，本次激活可忽略受创对属性和武器的修正。'],
  'GLYPHS':['Choose Waaagh! or Destruction when taking this item. Its first use costs 0 CP. Later uses cost 0 CP if you have Wrecka points.','选取时指定 WAAAGH! 或毁灭。该计谋首次免费，之后若有破坏点数也为 0 CP。']
 },
 battleclade:{
  'NOOSPHERIC POSSESSION':['Support. A Servitor within 6″ of a friendly Auto-Proxy or Servitor Underseer gains Accurate 1 on its weapons. To extend by 3″, the source must control your Comms Device.','支援。在己方自动代理或奴工监工 6″ 内的奴工武器获得精准 1。使用通讯装置延伸 3″ 时，提供支援者须控制该标记。'],
  'DUTY OF RECLAMATION':['Once per action, a friendly operative contesting an objective or one of your mission markers can use Command Re-roll for 0 CP on an attack or defence die.','每行动一次，争夺目标标识或己方任务标记的己方特工可花 0 CP 对一枚攻击骰或防御骰使用指挥重掷。'],
  'INCANTATION OF THE IRON SOUL':['Each time an attack die deals at least 3 damage to a friendly operative, roll a D6. On 4+, reduce that damage by 1.','每当一枚攻击骰对己方特工造成至少 3 点伤害时，掷一枚 D6。若为 4+，本次伤害减 1。'],
  'PRIORITISED ACQUISITION':['Pick an objective or one of your mission markers. If you contest it, add 1 to your combined APL for control. Friendly melee weapons within 3″ gain 1 attack, up to 4.','选择一个目标或己方任务标记。己方争夺时，判定控制的总 APL 加 1。距该标记 3″ 内的己方特工近战攻击数加 1，最多为 4。'],
  'SYSTEM EXORCISM':['Before activating, clear one effect or stat change imposed by the opponent, then activate. This cannot restore wounds, suppress injury or remove mission pack rules.','激活前移除对手施加的一项效果或属性变化，随后激活。不能恢复耐伤、忽略受创或移除任务包规则。'],
  'REMOTE ACCESS':['Once this Tech-Priest activation, operate a hatch within 4″ or use a mission action on a marker within 4″ instead of control range. For the marker, no enemy may contest it except those in another ally’s control range.','科技神甫本次激活一次，可将操作舱门的通行点或任务行动所需标记的控制范围要求改为 4″ 内。标记不得有敌人争夺，处于其他友军控制范围的敌人除外。'],
  'AUTO-FERRIC SUPPLICATION':['When a Tech-Priest is shot, at the start of rolling attack dice, ignore Piercing for that sequence.','科技神甫遭射击时，在掷攻击骰步骤开始时使用，本次流程忽略穿刺。'],
  'SERVILE SURROGACY':['When a Tech-Priest is targeted for Shoot or Fight, a visible friendly Servitor within 3″ may take its place. Treat it as in range for the fight. Shooting retains the original cover and obscuring conditions. Excludes Blast and Torrent.','科技神甫被选为射击或近战目标时，可由其可见且在 3″ 内的己方奴工代替。近战时视为在控制范围内。射击时沿用原目标的掩护与遮挡条件。爆炸与洪流武器除外。']
 }
}
function rulePreview(d,i){
 const name=d.rules[i].name[0]
 const current=d.slug==='battleclade'&&reviewedRules[name]
 const notes=forCard(d,'rule',i)
 const reviewed=current||notes.length
 const summary=quickNotes[d.slug]?.[i]||current||(!reviewed&&teamReminders[d.slug]?.[name])
 if(!summary&&!reviewed)return ''
 const heading=reviewed?reviewName(d):tr('Quick reference','速查')
 const body=summary?'<p>'+esc(loc(summary))+'</p>':ruleNotes(notes)
 return '<div class="intelNote'+(reviewed?' ruling':'')+'"><strong>'+heading+'</strong>'+body+'</div>'
}
function ruleDeck(d,k){
 const entries=d.rules.flatMap((r,i)=>r.kind===k&&r.start==null?[i]:[])
 if(!entries.length)return ''
 const isPloy=k===2||k===3
 const cards=entries.map(i=>'<article class="intelCard">'+ruleRow(d,i)+rulePreview(d,i)+'</article>').join('')
 return '<section class="ruleDeck kind'+k+'"><h2>'+sections()[k]+(isPloy?'<small>'+tr('Normally 1 CP each','通常每项 1 CP')+'</small>':'')+'</h2><div class="intelGrid">'+cards+'</div></section>'
}

