// Each digit selects a weapon row from the English datacard, starting at 0.
// Keep alternate firing modes of the same weapon together. Combinations are
// separated by spaces. Fixed profiles use every printed row.
const selection = {}
function pairWeapons(a,b){
 return a.split(' ').flatMap(x=>b.split(' ').map(y=>x+y)).join(' ')
}
function squad(slug,total,leaders,repeat,options={},extra={}){
 const defs=layouts[slug] ||= {}
 for(const [id,code] of Object.entries(options))
  defs[id]=code.split(' ').map(group=>Array.from(group,Number))
 selection[slug]={total,leaders,repeat,...extra}
}
const rifle='02 12',special='06 126 36 456',kasGun='08 128 348 58 678',scout='04 24 13'
const pistol=pairWeapons('0 1','2 3'),arc='05 125 345',sorcerer='013 034 023'
squad('angels-of-death',6,[0,1,2],[4,7],{
 1:pairWeapons('0 1','4 5 6 7')+' 234',2:pairWeapons('0 1 23','4 5 6 7 8'),6:'0126 3126 45126',7:'04 14 234'
})
squad('battleclade',10,[0],[3,4],{}, {must:[5],distinct:[4]})
squad('blades-of-khaine',8,[0,2,4],[1,3,5],{0:'04 25 13 16 3 6',2:'3 02 04 015 154',4:'02 03 14'})
squad('blooded',14,[0],[7,12],{0:'07 09 37 39 17 26 458',7:special},{distinct:[7],double:[5,8]})
squad('brood-brothers',13,[0],[2,8,13],{0:'04 13 25',2:special},{distinct:[2],double:[11,14],half:[13],triple:[12],free:3})
squad('canoptek-circle',8,[0],[3,4],{3:'03 123',4:'123 03'},{must:[1,2],exact:{3:3,4:2}})
squad('celestian-insidiants',9,[0],[3,7],{0:'213 03'},{cap:{3:2}})
squad('chaos-cult',14,[0],[1,4],{},{must:[2,3],exact:{1:2,4:9},exclude:[5,6]})
squad('corsair-voidscarred',9,[0],[9],{0:'213 03',2:'023 123',3:'0124 324',9:'02 13'})
squad('death-korps',14,[0],[3,8],{0:'15 '+pairWeapons('0 23 4','6 7'),2:'14 24 05 35',3:special},{distinct:[3],free:4})
squad('deathwatch',5,[],[])
squad('elucidian-starstriders',10,[0],[6],{6:'03 123'},{must:[1,2,3,4,5],exact:{6:4}})
squad('exaction-squad',11,[0],[5,9,10],{0:'014 23',5:'04 124 34'},{distinct:[5],cap:{5:2,9:4}})
squad('exodite-dragon-masters',5,[0],[3],{},{must:[1,2],exact:{3:2}})
squad('farstalker-kinband',12,[0],[5,10],{0:rifle,4:rifle,10:rifle},{cap:{5:2}})
squad('fellgor-ravagers',10,[0],[10],{0:'04 123',10:'01 02'})
squad('gellerpox-infected',11,[0],[4,5,6,7,8],{4:'01 02'},{must:[1,2,3],exact:{4:3,5:4},bonus:[6,7,8]})
squad('goremongers',8,[0],[1])
// The supplied Hand of the Archon file lists the leader on the selection card
// but omits its datacard. The archived card on page 8 supplies base stats only.
squad('hand-of-the-archon',9,[8],[1],{6:rifle,7:'03 123',8:'03 13 14 15 26'})
squad('hearthkyn-salvagers',10,[0],[4,10],{0:pairWeapons('0 1 2 3 4 5','6 7'),4:'07 17 237 457 67',6:rifle,7:rifle,8:rifle,9:rifle,10:rifle},{distinct:[4],cap:{4:3}})
squad('hernkyn-yaegris',10,[0],[7],{7:'04 123'})
squad('hierotek-circle',8,[0,1,2],[6,8],{0:'02 13',7:rifle,8:rifle},{must:[3,4]})
squad('hunter-clade',10,[0,1,2,3],[4,5,7,9,11,13],{
 1:pistol,2:'15 26 04 07 34 37',3:'35 16 04 07 24 27',4:pistol,5:'0 1',7:arc,11:arc
},{distinct:[7,11]})
squad('imperial-navy-breachers',11,[0],[1,7],{0:'235 04 06 14 16',7:'125 05 345'},{distinct:[7],cap:{7:2},half:[3,5]})
squad('inquisitorial-agents',12,[0],[10,11,12,13,14,16],{10:'015 25 345',14:kasGun},{must:[1],distinct:[10,14],cap:{10:2,14:2}})
squad('kasrkin',10,[0],[3,6],{0:'07 16 27 345',3:kasGun},{distinct:[3]})
squad('kommandos',10,[0],[2],{0:'01 02'},{half:[1,7]})
squad('legion-of-the-damned',8,[0],[4],{0:'03 124',2:'014 0234'})
squad('legionaries',6,[0,1],[9],{0:pairWeapons('01 2','3 4 5 6'),1:'013 23',5:'015 025 0345',6:'0127 0347 0567',7:'13 02',9:'13 02'})
squad('mandrakes',9,[0],[5])
squad('murderwing',6,[0],[5],{0:pairWeapons('0 12','3 4 5')+' 6',1:'03 04 123 124',5:'03 123',7:'015 025 0345'})
squad('nemesis-claw',6,[0],[7],{0:'04 05 06 123',2:'015 025 0345',3:'0125 0345',7:'02 13'})
squad('nobz-mob',8,[0],[1],{0:'016 017 46 47 235',1:'013 014 23 24',5:'013 23'},{must:[7,8,9]})
squad('novitiates',10,[0],[6,10],{0:'015 34 25',6:'13 02'},{cap:{10:2}})
squad('pathfinders',12,[0],[7,9],{9:'013 23'},{double:[10],cap:{9:2}})
squad('phobos-strike-team',6,[0,7,11],[6,10,12],{11:'12 03',12:'12 03'})
squad('plague-marines',6,[0],[])
squad('ratlings',11,[0],[2,3,9],{0:'03 123',2:pistol},{free:3})
squad('raveners',5,[0],[4])
squad('sanctifiers',11,[0],[7,8],{7:'205 27 16 34605'},{must:[1],cap:{7:2,8:4}})
squad('scout-squad',9,[0],[1,5],{0:scout,1:'0125 0345',5:scout},{distinct:[1]})
squad('spectre-squad',11,[0],[9],{1:rifle,2:rifle,3:rifle,4:'03 123',9:rifle,10:rifle},{must:[11]})
squad('tempestus-aquilons',11,[0],[3,7],{0:'15 23 04',3:'03 123',6:'0 12 34'},{must:[6],distinct:[3]})
squad('vespid-stingwings',11,[0],[6],{},{must:[1]})
squad('void-dancer-troupe',8,[0],[2],{0:pairWeapons('2 0 1','3 4 5 6 7'),2:pairWeapons('2 0 1','3 4 5 6'),3:'023 013'})
squad('warpcoven',5,[],[5,9],{0:sorcerer,1:sorcerer,2:'0124 0245 0234',3:'23 013',6:'0 1',9:'3 2 01'},{half:[6,7,8,9]})
squad('wolf-scouts',6,[7],[4])
squad('wrecka-krew',8,[0],[1,3,5],{},{exact:{1:2}})
squad('wyrmblade',14,[0],[3,4,8],{0:'06 36 '+pairWeapons('1 2 4','5 7 8'),3:'04 124 34',4:'015 25 345',5:rifle,8:rifle},{distinct:[3,4],double:[1,2,6,7],cap:{3:2,4:2}})
squad('xv26-stealth-battlesuits',7,[0],[2],{0:'0145 2345',1:'014 234',2:'014 234',3:'0125 3425',4:'014 234',5:'014 234'},{must:[6,7]})

// Compare the publisher's revision dates, never file modification dates.
function priority(d){
 if(d.team)return 0
 const date=x=>/^\d\d\/\d\d\/\d{4}$/.test(x)?x.split('/').reverse().join(''):''
 return date(d.updated[1])>date(d.updated[0])?1:0
}
function weaponRows(d,i,k,l){
 return layouts[d.slug][i]?.[k]||d.ops[i].wp[l].map((_,j)=>j)
}
// English selection codes use stable weapon identities. Reorder translated rows
// before comparing values, including range and firing-mode permutations.
const weaponOrder={
 'exaction-squad:0':[0,1,2,4,3],'imperial-navy-breachers:7':[2,0,1,3,4,5],
 'exaction-squad:8':[1,0,2],'blooded:1':[1,0,2],'brood-brothers:14':[1,0,2],
 'kommandos:4':[1,0,2],'kommandos:6':[1,0,2],'plague-marines:3':[1,0,2]
}
// Verified rule-text differences, translated from the English cards.
const correctedRules={
 'wyrmblade:1:3':'撕裂',
 'wyrmblade:4:2':'重型（仅限冲刺）、穿刺 1',
 'inquisitorial-agents:10:4':'爆炸 2"、重型（仅限冲刺）、过热、致命 5+、穿刺 1',
 'blooded:1:0':'范围 6"、爆炸 2"、毁灭 2、有限 1、重型（仅限转移）、穿刺 1、集中',
 'vespid-stingwings:5:1':'集中、洪流 0"、天炬*',
 'hierotek-circle:1:0':'爆炸 2"、2" 毁灭 1、穿刺 2、增幅*',
 'hierotek-circle:1:1':'毁灭 1',
 'novitiates:5:1':'致命 5+、撕裂',
 'pathfinders:1:0':'范围 6"、毁灭 2、有限 1、穿刺 2、集中',
 'elucidian-starstriders:0:0':'范围 8"、关键穿刺 1、追踪轻型',
 'elucidian-starstriders:3:0':'范围 8"、1" 毁灭 1、撕裂',
 'raveners:2:1':'撕裂'
}
function reconcile(d){
 // Card order in the Chinese Celestian booklet differs from English.
 if(d.slug==='celestian-insidiants'&&d.rules[10].name[1]==='神圣强韧'){
  const [a,b]=d.rules.slice(10,12)
  ;[a.name[1],b.name[1]]=[b.name[1],a.name[1]]
 }
 const l=0
 for(const [i,o] of d.ops.entries()){
  const id=d.slug+':'+i
  const en=o.wp[0],zh=o.wp[1]
  if(d.slug==='phobos-strike-team'&&[11,12].includes(i))zh[1][4]='范围 8"、穿刺 1'
  if(id==='blooded:6')zh[0][4]='无休、潜猎*'
  if(id==='deathwatch:4'){
   en[3][4]='Range 3", Devastating 3, Heavy (Reposition only), Limited 1, Piercing 2'
   for(const j of [0,1]){
    en[j][0]=j?'Auxiliary grenade launcher (krak)':'Auxiliary grenade launcher (frag)'
    zh[j][0]=j?'下挂榴弹发射器（破甲）':'下挂榴弹发射器（破片）'
   }
  }
  if(id==='xv26-stealth-battlesuits:3'){
   en[2][4]='Range 4", Blast 2", Devastating 1, Heavy (Reposition only), Lethal 4+, Limited 1, Saturate'
   zh[2][4]='范围 4"、爆炸 2"、毁灭 1、重型（仅限转移）、致命 4+、有限 1、集中'
  }
  o.diff=en.length!==zh.length||String(o.stats[0])!==String(o.stats[1])
  if(!l&&id==='plague-marines:2'&&zh.length===1)zh.unshift(['爆矢手枪','4','3+','3/4','范围 8"'])
  if(!l&&id==='plague-marines:6'&&zh.length===3)zh.splice(1,1)
  const order=weaponOrder[id]
  if(order)o.wp[1]=zh.map((_,j)=>zh[order[j]??j])
  const src=o.wp[l],dest=o.wp[1-l]
  o.stats[1-l]=[...o.stats[l]]
  o.wp[1-l]=src.map((w,j)=>{
   const other=dest[j]||w,override=!l&&correctedRules[id+':'+j]
   if(override||String(w.slice(1,4))!==String(other.slice(1,4)))o.diff=true
   return [other[0],...w.slice(1,4),override||other[4]]
  })
 }
}
function initSelection(){
 for(const d of DB.filter(d=>d.team))reconcile(d)
 const t=get('hand-of-the-archon')
 if(t.ops.length===8)t.ops.push({
  name:['KABALITE ARCHSYBARITE','阴谋团大享乐者'],selectionOnly:true,
  wp:[[['Blast pistol','4','3+','3/4','Range 8", Piercing 2'],['Splinter pistol','4','3+','2/4','Range 8", Lethal 5+'],['Splinter rifle','4','3+','2/4','Lethal 5+'],['Venom blade','4','3+','4/5','Lethal 4+'],['Agoniser','4','3+','3/5','Brutal, Lethal 5+, Shock'],['Power weapon','4','3+','4/6','Lethal 5+'],['Array of blades','3','3+','3/4','-']],
      [['爆能手枪','4','3+','3/4','范围 8"、穿刺 2'],['毒晶手枪','4','3+','2/4','范围 8"、致命 5+'],['毒晶步枪','4','3+','2/4','致命 5+'],['毒刃','4','3+','4/5','致命 4+'],['折磨之鞭','4','3+','3/5','残暴、致命 5+、震荡'],['动力武器','4','3+','4/6','致命 5+'],['成套刀具','3','3+','3/4','-']]],
  stats:[['2','7"','4+','9'],['2','7"','4+','9']],tags:[[[],[]],[[],[]]],at:[4,0]
 })
}
const requisitions=['death-korps','exaction-squad','imperial-navy-breachers','kasrkin']
const ia='inquisitorial-agents'
const requisitionCards=[4,6,8,10,11,12]
function canRequisition(source,i){
 // The Death Korps requisition list also omits the Spotter.
 return requisitions.includes(source)&&i>0&&!(source==='death-korps'&&i===7)
}
function requisition(r){
 if(r.from)return requisitions.indexOf(r.from)
 return r.i<11?-1:r.i<14?4:5
}
function cost(s,i){
 const c=selection[s]
 return c.bonus?.includes(i)?0:c.half?.includes(i) ? 0.5 :c.double?.includes(i)?2:c.triple?.includes(i)?3:1
}
function itemList(d){
 const common=[0,1,2,3,4,5,6,7,8,9].map(i=>({key:'u'+i,doc:uni,i,name:uni.rules[i].name}))
 common.splice(5,0,{key:'heavy',doc:uni,i:4,name:['1× Heavy barricade','1× 重型掩体']})
 common.find(v=>v.key==='u6').name=['Utility grenades','功能型手雷']
 return [...d.rules.flatMap((r,i)=>r.kind===4&&r.start==null?[{key:r.name[0],name:r.name,doc:d,i}]:[]), ...common]
}
const boons=[['Incorporeal Sight','虚化视觉'],['Time-Walk','时间行者'],['Echoes from the Warp','亚空间残响'],['Warp Swell','亚空间强化'],['Mutant Appendage','变异肢体'],['Immaterial Flight','亚空间飞行'],['Twist of Fate','扭曲命运'],['Astral Bombardment','星爆术'],['Master of the Immaterium','非物质界专家']]
const marks=[['Undivided','无分'],['Khorne','恐虐'],['Nurgle','纳垢'],['Slaanesh','色孽'],['Tzeentch','奸奇']]
const tactics=[['Aggressive','猛攻'],['Dueller','决斗家'],['Resolute','坚决'],['Stealthy','隐匿'],['Mobile','机动'],['Hardy','强健'],['Sharpshooter','神射手'],['Siege specialist','攻城战专家']]
const gearVariants={
 'ADDITIONAL UTILITY GRENADES':Array.from({length:5},(_,n)=>[(4-n)+' smoke + '+n+' stun',(4-n)+' 烟雾 + '+n+' 震荡']),
 u6:[['2 smoke','2 烟雾'],['1 smoke + 1 stun','1 烟雾 + 1 震荡'],['2 stun','2 震荡']],
 u7:[['2 frag','2 破片'],['1 frag + 1 krak','1 破片 + 1 破甲'],['2 krak','2 破甲']],
 GLYPHS:[['Waaagh!','WAAAGH!'],['Destruction','毁灭']]
}
function upgradeIds(d,i){
 return d.rules.map((r,j)=>r.kind===7&&r.start==null?j:-1).filter(j=>j>=0).slice(5*i,5*i+5)
}
