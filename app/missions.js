// Shared mission catalogue, native articles and setup. All state is local.
const mpOrder=[5,1,8,13,4,11,12,7,0,2,9,3,15,6,14,10]
const mpType=i=>i===2026?'season':[1,5].includes(i)?'zone':[8,13].includes(i)?'log':mpRows[i][0].kind
const mpBtn=(op,label,style='outline')=>button('mp:'+op,label,style)
const mpArt=(id,alt='')=>id==='decima5'?'<img src="img/reference/ops-log-'+lang+'-2-0-0.jpg" alt="'+esc(alt)+'">':'<img loading="lazy" src="img/missions/'+id+'.webp" alt="'+esc(alt)+'">'
const mpMaps=(i,pages)=>pages.flatMap(p=>packLibrary[i].editions[lang][p-1].maps.map((file,j)=>({p,j,file})))
const mpChoices=(i,r)=>mpMaps(i,r.map).slice(0,r.key==='overlay'&&i===2?3:undefined)
const mpScenario=g=>mpRows[g.pack.i][g.pack.j]
let mpFilter='',mpQuery=''
function mpCard(i){
 const book=packLibrary[i],row=mpType(i),maps=book?mpMaps(i,book.editions[0].map((_,j)=>j+1)):[]
 const text=i===2026?tr('Guided setup · 24 maps','引导准备 · 24 张地图'):book?book.date+' · '+book.editions[0].length+tr(book.editions[0].length===1?' page':' pages',' 页')+(maps.length?' · '+maps.length+tr(' maps',' 张地图'):''):tr('9 Crit Ops · 12 Tac Ops · ','9 项关键行动 · 12 项战术行动 · ')+aoMaps(i).length+tr(' maps',' 张地图')
 return mpBtn('book:'+i,'<small>'+mpText(mpKinds[row])+'</small><strong>'+esc(mpBook(i))+'</strong><span>'+text+icon('right')+'</span>','mpCard '+row)
}
function mpResults(){
 const q=mpQuery.trim().toLowerCase()
 const matches=i=>{
  if(mpFilter&&mpFilter!==mpType(i)&&!(mpRows[i]||[]).some(r=>r.kind===mpFilter))return false
  if(!q)return true
  return [mpLabels[i],mpBook(i),packLibrary[i]?.title.join(' '),...(mpRows[i]||[]).map(r=>r.name),...(oldTac[i]||[])].join(' ').toLowerCase().includes(q)
 }
 const group=(label,ids)=>ids.length?'<h2>'+label+' <small>'+ids.length+'</small></h2><div class="mpGrid">'+ids.map(mpCard).join('')+'</div>':''
 return group(tr('Approved Ops','认证行动'),[2026,2025,2024].filter(matches))+group(tr('Mission packs','任务包'),mpOrder.filter(matches))||'<p>'+tr('No matches','无匹配结果')+'</p>'
}
function mpHub(){
 return frame(tr('Missions','任务'),'<div class="mpFilters"><input id="mpFind" value="'+esc(mpQuery)+'" placeholder="'+tr('Search missions in English or Chinese','输入中英文任务名')+'">'+fieldSelect('mpFilter',tr('Show','分类'),[['',tr('All','全部')],...Object.entries(mpKinds).map(([k,n])=>[k,mpText(n)])],mpFilter)+'</div><div id="mpResults">'+mpResults()+'</div>')
}
function mpNote(i,l=lang){
 if(!mpCorrections[i])return ''
 return '<div class="cue">'+esc(mpPair(mpCorrections[i])[l])+' '+mpBtn('read:'+(i===1?13:8)+':1',tr('Errata','勘误'),'text')+'</div>'
}
function mpTop(i){
 const live=battles[team.slug]
 return live?'<div class="mpFlex">'+mpBtn('resume',tr('Return to game','返回对战'),'text')+'<small>'+title(team.title)+' · TP '+live.tp+'</small></div>':''
}
function mpTournament(i){
 const groups=i===2024?[[1,2,3],[4,5,9],[6,7,8]]:[[1,2,3],[4,6,7],[5,8,9]]
 return '<details><summary>'+tr('Tournament Companion','锦标赛手册')+' · '+i+'</summary><p>'+
 tr('Rotate tables and play one Crit Op across all tables per round. For variety, choose one mission from each group over three rounds.','每轮轮换战桌，同一轮所有战桌使用相同关键行动。三轮赛事可从以下每组各选一项。')+'</p>'+
 groups.map((ids,n)=>'<div class="mpLine"><b>'+String.fromCharCode(65+n)+'</b> · '+ids.map(id=>id+' '+esc(mpText(mpRows[i][id-1].name))).join(' / ')+'</div>').join('')+
 '<p>'+tr('Draw first-round pairings randomly. Then match similar records, followed by win and loss sequence, breaking ties at random. Two draws count like one win and one loss.','首轮随机配对，之后优先匹配战绩相同的玩家，再比较每轮胜负顺序，仍相同则随机。两场平局等同一胜一负。')+'</p><p>'+
 tr('Rank by record, then opponent records, then total bonus VP from primary choices. Check event eligibility for the chosen season.','先按战绩排名，再比较对手战绩，最后比较主要行动奖励总分。参赛资格请核对当季赛事要求。')+'</p></details>'
}
function mpOpen(i){
 let body=mpTop(i)
 if(i===2026){
  body+=mpBtn('current',tr('Set up game','开始准备'),'outline primary')+button('field:maps',tr('Deployment maps','部署地图'),'outline')+button('doc:ops-companion:1',tr('Tournament Companion','锦标赛手册'),'outline')
 }else if(oldCrit[i]){
  body+='<div class="mpFlex">'+mpBtn('charts:'+i,tr('Deployment maps','部署地图')+' · '+aoMaps(i).length,'outline primary')+
  mpBtn('cards:'+i,tr('Card rules','卡牌规则'),'outline primary')+'</div><small>'+tr('Season reference · original diagrams and scoring guides. Check table measurements before deployment.','历年参考 · 自绘地图与计分指南。部署前请核对桌面实测距离。')+'</small>'+
  button('doc:ops-log:'+(i===2024?5:1),tr('Official errata & commentary','官方勘误与注解'),'outline')+
  mpTournament(i)+'<details><summary>12 '+tr('Tac Ops','战术行动')+'</summary>'+oldTac[i].map((name,j)=>mpBtn('cards:'+i+':'+(10+j),mpText(['Recon|侦察','Seek & Destroy|搜索与摧毁','Security|安全保护','Infiltration|渗透'][Math.floor(j/3)])+' · '+mpText(name)+'<small>'+esc(mpTacSummary(i,j))+'</small>','row mpTacOption')).join('')+'</details>'
 }else{
  const d=packLibrary[i]
  body+='<small>Warhammer Community · '+d.date+' · EN / 中文</small>'+mpNote(i)+mpBtn('read:'+i+':1',tr('Read rules','查看规则')+' · '+d.editions[lang].length,'outline primary')
  const maps=mpMaps(i,d.editions[0].map((_,j)=>j+1))
  if(maps.length)body+=mpBtn('atlas:'+i+':0',tr('Explore maps','查看地图')+' · '+maps.length)
  if(i===1||i===5)body+=button('field:maps',tr('Approved Ops 2026 maps','认证行动 2026 地图'),'outline')
  if(i===13)body+=mpBtn('book:1',mpBook(1))
 }
 if(mpRows[i])body+='<h3>'+tr('Choose a mission','选择任务')+'</h3>'+mpRows[i].map((r,j)=>mpBtn('setup:'+i+':'+j,'<b>'+String(j+1).padStart(2,'0')+'</b><div>'+esc(mpText(r.name))+'<small>'+mpText(mpKinds[r.kind])+'</small></div>'+icon('right'),'row mpRow')).join('')
 popup(esc(mpBook(i)),'<div class="mpBody">'+body+'</div>','mpDialog')
}
function mpRead(i,p,l=lang){
 const pages=packLibrary[i].editions[l],a=pages[p-1]
 const chapter=p=>mpRows[i]?.find(r=>r.p===p||r.map.length===1&&r.map.includes(p))
 const list=pages.map((part,j)=>[j+1,(j+1)+' · '+(chapter(j+1)?mpPair(chapter(j+1).name)[l]:part.text.find(x=>x[0]&&x[1].length>3)?.[1]|| (part.maps.length?(l?'地图':'Map'):part.text[0]?.[1]||'—')).slice(0,48)])
 const nav='<div class="mpFlex">'+(p>1?mpBtn('read:'+i+':'+(p-1)+':'+l,'‹ '+(p-1)):'')+mpBtn('book:'+i,tr('Overview','概览'),'text')+mpBtn('read:'+i+':'+p+':'+(1-l),l?'EN':'中文')+(p<pages.length?mpBtn('read:'+i+':'+(p+1)+':'+l,(p+1)+' ›'):'')+'</div>'
 const pics=a.pics.map((id,j)=>mpBtn('figure:'+i+':'+p+':'+l+':'+j,mpArt(id,tr('Enlarge','放大')),'mpPicture')).join('')
 const maps=a.maps.map((id,j)=>mpBtn('plate:'+i+':'+p+':'+j+':'+l,mpArt(id,mpBook(i))+'<span>'+tr('Explore map','查看地图')+icon('search')+'</span>','mpPicture')).join('')
 const body=a.text.map(([h,t])=>h?'<h3>'+esc(t)+'</h3>':'<p>'+esc(t)+'</p>').join('')
 popup(esc(mpBook(i))+' · '+p+'/'+pages.length,'<div class="mpBody">'+nav+fieldSelect('mpPage',tr('Section','章节'),list,p)+
 '<input id="mpWithin" placeholder="'+tr('Search this publication','搜索本册')+'"><div id="mpHits"></div>'+mpNote(i,l)+maps+pics+'<article class="mpCopy" lang="'+(l?'zh-CN':'en')+'">'+body+'</article>'+nav+'</div>','mpDialog')
 $('#mpPage').onchange=e=>mpRead(i,+e.target.value,l)
 $('#mpWithin').oninput=e=>{
  const q=e.target.value.trim().toLowerCase()
  $('#mpHits').innerHTML=q?pages.map((a,j)=>{
   const t=a.text.find(x=>x[1].toLowerCase().includes(q))?.[1]
   if(!t)return ''
   return mpBtn('read:'+i+':'+(j+1)+':'+l,(j+1)+' · '+esc(t.slice(Math.max(0,t.toLowerCase().indexOf(q)-15)).slice(0,88)),'row')
  }).join('')||tr('No matches','无匹配结果'):''
 }
}
const descentBoards=()=>Array.from({length:6},(_,j)=>[j+2,tr('Descent ','深入地下 ')+(j+1)])
// Deployment dropdown values 0 and 1 are the planner and Bheta-Decima.
// The six remaining options refer to printed pages 29–34.
const descentFile=id=>packLibrary[7].editions[lang][26+id].maps[0]
function mpDescent(g,id=g.descent?.id||2){
 const caption=descentBoards().find(([key])=>key===id)[1]
 mpMap(descentFile(id),caption,'resume',id,fieldSelect('mpDescent',tr('Alternative layout','替代布局'),descentBoards(),id))
 $('#mpDescent').onchange=e=>mpDescent(g,+e.target.value)
}
function aoAtlas(y,id=11,live=false){
 const info=aoGeometry(y,id)
 const route=live?'':fieldSelect('aoSheet',tr('Deployment','部署'),aoMaps(y),id)
 mpMap(info,mpBook(y)+' · '+aoBoardName(id),live?'resume':'book:'+y,live,route)
 if(!live)$('#aoSheet').onchange=e=>aoAtlas(y,+e.target.value)
}
function mpMap(file,caption,back,live=false,route=''){
 const board=typeof file==='object'?file:null
 let layer=0
 const tool=board?fieldSelect('aoLayer',tr('Layers','图层'),[[0,tr('All labels','全部标注')],[1,tr('Terrain','地形')],[2,tr('Objectives only','仅目标')]],0):''
 const detail=board?'<small>'+aoMapCaption(board)+' · '+tr('Schematic. Check exact placement on the table.','示意图，精确位置请在桌面核对。')+'</small><output id="aoInspect" aria-live="polite">'+tr('Tap a piece to inspect it, or switch to a marker below.','点击地形或目标查看详情，也可在下方选择标记。')+'</output>':''
 let zoom=1,flip=false,kind=0
 const g=battles[team.slug],descent=typeof live==='number'
 const state=descent?{pins:g.descent?.boards[live]||[]}:live?g.pack:null
 const pins=state?cloneRoster(state.pins):[]
 if(board)kind=-1
 const labels=[tr('Objective','目标'),tr('Friendly','友军'),tr('Hostile','敌方'),tr('Explored','已探索')]
 popup(esc(caption),'<div class="mpBody">'+route+'<div class="mpFlex"><button class="outline" id="mpPlus">＋</button><button class="outline" id="mpMinus">−</button><button class="outline" id="mpRotate">↻ 180°</button>'+mpBtn(back,tr('Back','返回'),'text')+'</div><div class="mpPan"><div class="mpPlan">'+(board?'':file?mpArt(file,caption):'<div class="mpBlank"></div>')+'</div></div>'+detail+tool+fieldSelect('mpPin',board?tr('Map tool','地图工具'):tr('Tap to mark · tap a pin to remove','点按放置 · 点击标记移除'),[...(board?[[-1,tr('Inspect','查看')]]:[]),...labels.map((s,i)=>[i,s])],kind)+
 '<small>'+(file?'':tr('Blank 30 × 22″ planner. Place markers using your mission card. ','30 × 22 英寸空白规划板。按任务卡放置标识。 '))+(state?tr('Save to keep these markers in your game.','保存后标记将保留在本场对战。'):tr('Preview only. Start a game to save markers.','仅供预览。开始对战后可保存标记。'))+'</small>'+(state&&!g.finished?'<button class="outline primary" id="mpSavePins">'+tr('Save markers','保存标记')+'</button>':'')+'</div>','mpDialog boardDialog')
 const plan=$('.mpPlan')
 function paint(){
  if(board)plan.innerHTML=aoSvg(board,flip,layer)
  plan.style.width=board?'min('+zoom*100+'%, '+((live?50:45)*board.w/22*zoom)+'dvh)':zoom*100+'%'
  plan.style.transform=flip?'rotate(180deg)':''
  plan.querySelectorAll('.mpDot').forEach(x=>x.remove())
  pins.forEach(([x,y,k],j)=>{
   const pin=document.createElement('button')
   pin.className='mpDot dot'+k;pin.style.left=x+'%';pin.style.top=y+'%'
   pin.textContent=j+1;pin.title=labels[k];pin.style.transform='translate(-50%,-50%) rotate('+(flip?180:0)+'deg)'
   pin.onclick=e=>{e.stopPropagation();pins.splice(j,1);paint()}
   plan.append(pin)
  })
 }
 $('#mpPlus').onclick=()=>{zoom=Math.min(5,zoom+.5);paint()}
 $('#mpMinus').onclick=()=>{zoom=Math.max(1,zoom-.5);paint()}
 $('#mpRotate').onclick=()=>{
  flip=!flip;paint()
  if(board)$('#aoInspect').textContent=tr('Tap a piece to inspect it.','点按地形或目标查看详情。')
 }
 $('#mpPin').onchange=e=>kind=+e.target.value
 if(board){
  $('#aoLayer').onchange=e=>{layer=+e.target.value;paint()}
  plan.onkeydown=e=>{
   if(e.target.hasAttribute('data-ao')&&['Enter',' '].includes(e.key)){
    e.preventDefault();inspect(e.target)
   }
  }
 }
 function inspect(el){
  if(!el)return
  plan.querySelectorAll('.picked').forEach(x=>x.classList.remove('picked'))
  el.classList.add('picked')
  const v=board.pieces[+el.dataset.ao]
  const x=flip?board.w-v.x:v.x,y=flip?22-v.y:v.y
  $('#aoInspect').textContent=v.label+' · '+v.name+' · '+tr('From left / top','距左侧 / 顶部')+' ≈ '+x.toFixed(1)+'″ / '+y.toFixed(1)+'″'
 }
 plan.onclick=e=>{
  if(board&&kind<0)return inspect(e.target.closest('[data-ao]'))
  const rect=plan.getBoundingClientRect(),x=100*(e.clientX-rect.left)/rect.width,y=100*(e.clientY-rect.top)/rect.height
  if(pins.length<80)pins.push([flip?100-x:x,flip?100-y:y,kind])
  paint()
 }
 if($('#mpSavePins'))$('#mpSavePins').onclick=()=>{
  const copy=cloneRoster(g)
  if(descent){
   copy.descent??={boards:{}}
   copy.descent.id=live;copy.descent.boards[live]=pins
  }else copy.pack.pins=pins
  recordExchange(copy)
 }
 paint()
}
function mpAtlas(i,j){
 const maps=mpMaps(i,packLibrary[i].editions[lang].map((_,j)=>j+1))
 mpMap(maps[j].file,mpBook(i)+' · '+(j+1)+' / '+maps.length,'book:'+i,false,fieldSelect('mpPlate',tr('Map','地图'),maps.map((v,k)=>[k,(k+1)+' · p. '+v.p]),j))
 $('#mpPlate').onchange=e=>mpAtlas(i,+e.target.value)
}
document.addEventListener('input',e=>{if(e.target.id==='mpFind'){mpQuery=e.target.value;$('#mpResults').innerHTML=mpResults()}})
document.addEventListener('change',e=>{if(e.target.id==='mpFilter'){mpFilter=e.target.value;$('#mpResults').innerHTML=mpResults()}})

const mpNpos={
 tomb:[['Scarab Swarm|圣甲虫群',10],['Necron Warrior|死灵武士',9],['Tomb Crawler|墓穴爬行者',21],['Macrocyte|巨胞体',7]],
 core:[['Trooper|士兵',7],['Tough|强兵',8],['Warrior|战士',10],['Heavy|重装兵',14]],
 4:[['Termagant|枪虫',7],['Ripper Swarm|撕裂虫群',10],['Red Terror|红色恐魔',30]],
 6:[['Hormagaunt|刀虫',6],['Termagant|枪虫',6],['Tyranid Warrior|泰伦武士',16],['Lictor|利卡特',20]],
 9:[['Hormagaunt|刀虫',7],['Ripper Swarm|撕裂虫群',10],['Barbgaunt|刺炮虫',12],['Ravener|掘蟒',20],['Termagant|枪虫',7],['Von Ryan’s Leaper|冯瑞恩跳跃者',12]],
 11:[['Ambull|蚁牛',35],['Borewyrm|钻地虫',5]],12:[['Archivist|归档者',35]],14:[['Sniper|狙击手',12]]
}
mpNpos[2]=mpNpos.tomb
mpNpos[7]=[['C’tan Shard|星神碎片',25],...mpNpos.tomb]
function mpSquads(slug){
 const options=[]
 if(working(slug).roster.rows.length)options.push([tr('Working roster','当前编成'),working(slug)])
 for(const v of namedFor(slug))options.push([v.name,v])
 options.push([tr('Example roster','示例编成'),{slug,roster:exampleRoster(slug),equipment:[]}])
 return options
}
function mpSetup(i,j){
 const r=mpRows[i][j],season=r.kind==='season',joint=['joint','campaign'].includes(r.kind),maps=mpChoices(i,r)
 const choose=(id,label,opts)=>fieldSelect(id,label,opts.map((t,n)=>[n,t]),0)
 function pick(n,s){
  const choices=mpSquads(s),el=$(n?'#mpEnemy':'#mpHome')
  el.innerHTML=choose('mpList'+n,n?tr('Opponent roster','对方编成'):tr('My roster','我方编成'),choices.map(([name,v])=>name+' · '+v.roster.rows.length))+'<small></small>'
  const select=el.querySelector('select')
  select.onchange=()=>{
   const v=choices[+select.value][1],status=inspectRoster(get(s),v.roster,v.equipment,lang)
   el.querySelector('small').textContent=status.ok?tr('Standard roster checks passed','常规编成检查通过'):tr('Check roster · ','请核对编成 · ')+status.errors.join(' · ')
  }
  select.onchange()
 }
 const teamList=teams.map(t=>[t.slug,loc(t.title)])
 const enemy=drafts[team.slug]?.slug||teams.find(t=>t.slug!==team.slug).slug
 const go=mpBtn('start:'+i+':'+j,tr('Start mission','开始任务'),'outline primary')
 const pageRef=season?button('doc:ops-log:'+r.p,tr('Check errata','核对勘误'),'text'):mpBtn('read:'+i+':'+r.p,tr('Mission rules','任务规则')+' · p. '+r.p,'text')
 popup(esc(mpBook(i)),'<div class="mpBody"><h3>'+esc(mpText(r.name))+'</h3>'+pageRef+(season?'<p>'+esc(oldHint(i,j+1))+'</p>':mpNote(i))+
 fieldSelect('mpTeam',tr('My team','我方小队'),teamList,team.slug)+'<div id="mpHome"></div>'+
 (joint?choose('mpMode',tr('Players','玩家'),[tr('Solo','单人'),tr('Co-op · shared team','合作 · 共同操控小队'),...(i===6?[tr('3 players','三人合作')]:[])])+ (i===6?'<small>'+tr('Titus, Chairon and Gadriel use their mission profiles.','泰图斯、凯隆和加德里尔使用任务专属数据卡。')+'</small>':''):
 fieldSelect('mpAway',tr('Opponent','对手'),teamList,enemy)+'<div id="mpEnemy"></div>')+
 (season?fieldSelect('mpMap',tr('Deployment','部署'),[...aoMaps(i),...descentBoards(),[0,tr('Blank planner','空白规划板')]],11)+'<div id="aoPreview"></div>':maps.length?choose('mpMap',tr('Deployment','部署'),maps.map((m,n)=>tr('Map ','地图 ')+(n+1)+' · p. '+m.p)):'')+
 (r.key==='siege'?choose('mpRole',tr('My role','我方角色'),[tr('Offence','进攻'),tr('Defence','防守')]):'')+
 (r.kind==='extra'?'<small>'+tr('Use your chosen base mission. Record its score separately from this supplement.','可搭配基础任务。基础任务得分与附加规则分别记录。')+'</small>':'')+
 '<div id="mpWarning"></div><div class="mpFlex">'+mpBtn('book:'+i,tr('Back','返回'))+go+'</div></div>','mpDialog')
 if(season){
  const menu=$('#mpMap')
  menu.onchange=()=>{
   const id=+menu.value
   const board=id>=10?aoGeometry(i,id):null
   $('#aoPreview').innerHTML=board?'<div inert>'+aoSvg(board)+'</div><small>'+aoMapCaption(board)+'</small>':''
  }
  menu.onchange()
 }
 const refresh=()=>{
  let s=$('#mpTeam').value
  if(i!==6)pick(0,s)
  $('#mpWarning').innerHTML=battles[s]?tr('This team has a game. Resume it or end and clear it in Game before starting another.','此小队已有对战。请继续，或先在对战页结束并清除该场对战。')+mpBtn('existing',tr('Open game','打开对战'),'text'):''
  modal.querySelector('[data-do^="mp:start:"]').disabled=!!battles[s]
 }
 $('#mpTeam').onchange=refresh;refresh()
 if(!joint){
  const update=()=>pick(1,$('#mpAway').value)
  $('#mpAway').onchange=update;update()
 }
}
function mpStart(i,j){
 const s=$('#mpTeam').value
 if(battles[s])return
 const r=mpRows[i][j],me=mpSquads(s)[+($('#mpList0')?.value||0)][1],other=$('#mpAway')?.value
 const g=makeBattle(get(s),me.roster,me.equipment)
 if(r.kind==='season')beginSequence(g)
 if(other)addOpponent(g,mpSquads(other)[+$('#mpList1').value][1])
 const m=g.pack={i,j,mode:+($('#mpMode')?.value||0),map:+($('#mpMap')?.value||0),role:+($('#mpRole')?.value||0),pins:[],values:{},turns:{},npo:[],notes:'',tac:[-1,-1],revealed:[false,false]}
 if(i===6){
  m.heroes=[['Titus|泰图斯',15],['Chairon|凯隆',14],['Gadriel|加德里尔',14]].map(([name,max],index)=>({name,max,hp:max,owner:index%(m.mode+1)}))
  m.npo.push({name:mpNpos[6][2][0],max:16,hp:16})
 }
 if(i===0)m.values={threat:0,limit:other?7:10}
 if(m.mode)g.units.forEach((u,k)=>u.owner=k%2)
 team=get(s);idx=0;page='game';editingOpponent=false
 refreshScore(g);battles[s]=g;battleHistory[s]=[]
 localStorage.setItem('fieldguide.games.v1',JSON.stringify(battles))
 modal.close();render();window.scrollTo(0,0)
}
function mpGame(g){
 const m=g.pack,r=mpScenario(g),i=m.i,season=!!g.flow
 const who=m.mode?tr('Co-op','合作'):g.opponent?tr('Versus','对战'):tr('Solo','单人')
 const end=g.finished
 return '<section class="mpLive"><small>'+esc(mpBook(i))+' · '+who+(r.key==='siege'?' · '+(m.role?tr('Defence','防守'):tr('Offence','进攻')):'')+'</small><h3>'+esc(mpText(r.name))+'</h3>'+
 (season?'<p>'+esc(oldHint(i,m.j+1))+'</p>':'<div class="mpOutcome">'+esc(mpResult(g).message)+'</div>')+
 '<div class="mpFlex">'+mpBtn('tracker',season?tr('Mission scoring','任务计分'):tr('Track objective','记录目标'),'outline primary')+
 mpBtn('board',season&&m.map>=10?aoBoardName(m.map):tr('Map','地图'),'outline')+(season?mpBtn('cards:'+i+':'+(m.j+1)+':game',tr('Card rules','卡牌规则')):'')+(season?button('doc:ops-log:'+r.p,tr('Errata','勘误'),'outline'):mpBtn('read:'+i+':'+r.p,tr('Rules','规则')))+
 (!season&&i!==0&&i!==3&&i!==10?mpBtn('npo',tr('NPOs','非玩家特工')+' · '+m.npo.filter(v=>v.hp).length):'')+
 mpBtn('book:'+i,tr('Contents','目录'),'text')+'</div>'+
 (season?'<div class="mpFlex">'+m.tac.map((t,n)=>mpBtn('tac:'+n,playerName(n)+' · '+(t<0?tr('Choose Tac Op','选择战术行动'):end||m.revealed[n]?mpText(oldTac[i][t]):tr('Tac Op locked','战术行动已锁定')),'text')).join('')+'</div>':'')+
 (m.notes?'<p>'+esc(m.notes)+'</p>':'')+'</section>'
}
function mpTactics(g,n){
 const m=g.pack,s=sideAt(g,n),keys=teamOptions(s.slug,s.roster.rows)
 const groups=Object.keys(tacGroups)
 popup(playerName(n)+' · '+mpBook(m.i),'<div class="mpBody">'+(m.tac[n]<0?tr('Pass the device and pick in private.','请轮流使用设备，秘密选择。'):tr('Locked selection','已锁定')+' · '+mpText(oldTac[m.i][m.tac[n]]))+
 (m.tac[n]<0&&!g.finished?oldTac[m.i].map((t,j)=>{
  const k=groups[Math.floor(j/3)]
  return !keys.length||keys.includes(k)?mpBtn('choose:'+n+':'+j,groupLabel(k)+' · '+mpText(t)+'<small>'+esc(mpTacSummary(m.i,j))+'</small>','row mpTacOption'):''
 }).join(''):'')+(m.tac[n]>=0&&!m.revealed[n]&&!g.finished?mpBtn('reveal:'+n,tr('Reveal & enable scoring','公开并启用计分'),'outline primary'):'')+(m.tac[n]>=0?mpBtn('cards:'+m.i+':'+(10+m.tac[n])+':game',tr('Card rules','卡牌规则')):'')+mpBtn('tacHelp:'+n,tr('Season errata','当季勘误'),'text')+'</div>')
}
function mpPackBar(g){
 const r=mpScenario(g),campaign=r.key==='campaign',last=campaign?g.pack.values.threat>=g.pack.values.limit:r.end&&g.tp>=r.end
 return '<div class="battleTop"><strong>'+(campaign?tr('Campaign round','战役轮次'):tr('Turning point','转折点'))+' <b>'+g.tp+'</b>'+(r.end?' / '+r.end:'')+'</strong>'+button('dice:open',tr('Dice','骰子'),'outline')+
 button('game:undo',tr('Undo','撤销'),'outline')+(g.finished?button('game:resume',tr('Resume','继续对战'),'outline'):(!last?mpBtn('next',campaign?tr('Next round','下一战役轮次'):tr('Next turn','下一转折点')):'')+mpBtn('end',tr('Finish','结束'),'outline primary'))+'</div>'+
 '<div class="mpFlex">'+[0,1].map(n=>'<div class="mpSide">'+button('game:initiative:'+n,(g.initiative===n?'◆ ':'')+(n&&!g.opponent?'NPO':playerName(n)),'text')+(n&&!g.opponent?'':battleCounter('cp',n,'CP',g.cp[n],99,g.finished,playerName(n)))+'</div>').join('')+'</div>'
}
function mpUnitControl(g,u,n){
 if(!g.pack)return ''
 const m=g.pack
 return '<div class="mpOwner">'+(m.mode?mpBtn('owner:'+n,'P'+((u.owner||0)+1)+' ↔','text'):'')+(mpScenario(g).key==='overlay'&&!u.hp?mpBtn('npoKill:'+n,(u.npoKill?'✓ ':'')+tr('Killed by NPO','由非玩家特工击杀'),'text'):'')+'</div>'
}
function mpModels(g,hero=false){
 const copy=cloneRoster(g),m=copy.pack,units=hero?m.heroes:m.npo
 const options=[...(mpNpos[m.i]||[]),...mpNpos.core]
 function paint(){
  const row=(u,j)=>'<div class="mpModel"><strong>'+esc(mpText(u.name))+' #'+(j+1)+'</strong><div class="mpFlex"><input type="number" min="0" max="'+u.max+'" data-hp="'+j+'" value="'+u.hp+'" aria-label="HP"> / '+u.max+' HP'+(hero?'<button class="text" data-owner="'+j+'">P'+(u.owner+1)+' ↔</button>':'')+'<button class="outline" data-ready="'+j+'">'+(u.spent?tr('Expended','待机'):tr('Ready','就绪'))+'</button>'+(hero?'':'<button class="text" data-drop="'+j+'">×</button>')+'</div></div>'
  const top=modal.scrollTop
  popup(hero?tr('Player operatives','玩家特工'):tr('Non-player operatives','非玩家特工'),'<div class="mpBody">'+
  (hero?'':fieldSelect('mpNpoType',tr('Add NPO','添加非玩家特工'),options.map(([t,hp],j)=>[j,mpText(t)+' · '+hp+' HP']),0)+'<button class="outline" id="mpAdd">+ '+tr('Add','添加')+'</button>')+
  units.map(row).join('')+'<small>'+tr('Resolve behaviour and attacks with the pack datacards and Dice. NPO losses never count towards Kill Op.','按任务包数据卡与骰子工具结算行为和攻击。非玩家特工损失不计入击杀行动。')+'</small>'+(g.finished?'':'<button class="outline primary" id="mpCommit">'+tr('Apply','应用')+'</button>')+'</div>','mpDialog')
  modal.scrollTop=top
  if($('#mpAdd'))$('#mpAdd').onclick=()=>{const [name,max]=options[+$('#mpNpoType').value];units.push({name,max,hp:max});paint()}
  for(const el of modal.querySelectorAll('[data-hp]'))el.oninput=()=>{const u=units[el.dataset.hp];u.hp=Math.min(u.max,Math.max(0,Math.trunc(+el.value)))}
  for(const b of modal.querySelectorAll('[data-ready]'))b.onclick=()=>{const u=units[b.dataset.ready];u.spent=!u.spent;paint()}
  for(const b of modal.querySelectorAll('[data-owner]'))b.onclick=()=>{const u=units[b.dataset.owner];u.owner=(u.owner+1)%(m.mode+1);paint()}
  for(const b of modal.querySelectorAll('[data-drop]'))b.onclick=()=>{units.splice(+b.dataset.drop,1);paint()}
  if($('#mpCommit'))$('#mpCommit').onclick=()=>recordExchange(copy)
 }
 paint()
}

function mpAction(cmd){
 const [,op,a,b,c,d]=cmd.split(':'),i=+a,j=+b,g=battles[team.slug]
 if(op==='hub'){modal.close();page='missions';mpQuery=mpFilter='';render();window.scrollTo(0,0)}
 if(op==='book')mpOpen(i)
 if(op==='charts')aoAtlas(i)
 if(op==='cards')aoLibrary(i,j||0,c==='game')
 if(op==='read')mpRead(i,j,c==null?lang:+c)
 if(op==='atlas')mpAtlas(i,j)
 if(op==='plate')mpMap(packLibrary[i].editions[+d][j-1].maps[+c],mpBook(i),'read:'+i+':'+j+':'+d)
 if(op==='figure')mpMap(packLibrary[i].editions[+c][j-1].pics[+d],mpBook(i),'read:'+i+':'+j+':'+c)
 if(op==='setup')mpSetup(i,j)
 if(op==='start')mpStart(i,j)
 if(['current','resume','existing'].includes(op)){
  if(op==='existing')team=get($('#mpTeam').value)
  modal.close();page='game';editingOpponent=false;idx=0;render();window.scrollTo(0,0)
  if(op==='current'&&!g)fieldAction(['begin'])
 }
 if(op==='descent'&&g&&!g.pack)mpDescent(g)
 if(!g?.pack)return
 const m=g.pack,r=mpScenario(g)
 if(op==='tracker')mpTracker(g)
 if(op==='board'&&g.flow&&m.map>=10)return aoAtlas(m.i,m.map,true)
 if(op==='board')mpMap(g.flow&&m.map>=2?descentFile(m.map):m.i===2025&&m.map===1?'decima5':mpChoices(m.i,r)[m.map]?.file,mpText(r.name),'resume',true)
 if(op==='npo'||op==='heroes')mpModels(g,op==='heroes')
 if(op==='tac')mpTactics(g,i)
 if(op==='tacHelp')nativePage(get('ops-log'),r.p)
 if(g.finished)return
 if(op==='reveal'&&m.tac[i]>=0){
  const copy=cloneRoster(g);copy.pack.revealed[i]=true;recordExchange(copy)
 }
 if(op==='choose'&&m.tac[i]===-1){
  const copy=cloneRoster(g);copy.pack.tac[i]=j;recordExchange(copy)
 }
 if(op==='owner'||op==='npoKill'){
  const copy=cloneRoster(g),u=activeSide(copy).units[i]
  if(op==='owner')u.owner=1-(u.owner||0)
  else u.npoKill=!u.npoKill
  recordExchange(copy)
 }
 if(op==='next'&&(!r.end||g.tp<r.end)){
  const copy=cloneRoster(g)
  for(const u of [...copy.pack.npo,...(copy.pack.heroes||[])])u.spent=false
  if(r.key==='survive'&&g.tp===4&&g.units.some(u=>u.hp))copy.pack.reachedFive=true
  if(r.key==='campaign'){
   if(copy.opponent)copy.pack.values.threat=Math.min(copy.pack.values.limit,copy.pack.values.threat+1)
   copy.tp++;recordExchange(copy)
  }else newTurn(copy,()=>{recordExchange(copy);window.scrollTo(0,0)})
 }
 if(op==='end'){
  const draft=cloneRoster(g);draft.finished=true
  battleConfirm(tr('Finish mission?','结束任务？'),esc(mpResult(draft).message)+' · '+tr('Confirm the end conditions on the mission card.','请核对任务卡上的终局条件。'),'finish',tr('Finish','结束'))
 }
}
