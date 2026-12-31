// Original vector examples. A diagram changes only the reader's selected example.
const ruleFigures=new Map()
const figureSelection=new Map()
;(()=>{
 const teal='#75eee1',orange='#ffa06a',gold='#ffdb79',red='#ff887b',ice='#eef7ff'
 const defs=`<defs>
  <pattern id="dgGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#8dadbe" stroke-opacity=".14" fill="none"/></pattern>
  <pattern id="dgStripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="9" height="9" fill="#353637"/><rect width="4" height="9" fill="#d1a55b"/></pattern>
  <linearGradient id="dgMetal" x2="0" y2="1"><stop stop-color="#687d89"/><stop offset="1" stop-color="#2b3841"/></linearGradient>
  <linearGradient id="dgSky" x2="0" y2="1"><stop stop-color="#16212a"/><stop offset="1" stop-color="#2a3940"/></linearGradient>
  <marker id="dgArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="${gold}" d="M0 0L10 5 0 10 3 5Z"/></marker>
 </defs><rect width="400" height="220" fill="url(#dgSky)"/><rect width="400" height="220" fill="url(#dgGrid)"/>`
 const path=(d,stroke='none',width=1,fill='none',attr='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attr}/>`
 const rect=(x,y,w,h,c,stroke='none',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${stroke}" rx="${r}"/>`
 const dot=(x,y,r,c,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const txt=(x,y,t,c=ice,size=17)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}">${esc(t)}</text>`
 const ray=(d,c=gold)=>path(d,c,2,'none','stroke-dasharray="6 5"')
 const cross=(x,y)=>dot(x,y,10,'#3a2023',red)+path(`M${x-4} ${y-4}l8 8m-8 0l8-8`,red,2.6)
 const route=d=>path(d,'#141e22',5)+path(d,gold,2.8,'none','marker-end="url(#dgArrow)"')
 const dim=(x,y,end,label,v=false)=>path(v?`M${x} ${y}V${end}m-5 0h10M${x-5} ${y}h10`:`M${x} ${y}H${end}m0 -5v10M${x} ${y-5}v10`,ice,1.4)+
  txt(v?x-20:(x+end)/2,v?(end+y)/2+6:y-7,label)
 const ring=(x,y,c=orange,r=65)=>dot(x,y,r,c+'15',c,1.2)
 const base=(x,y,b=false,ghost=false)=>{
  const c=b?orange:teal
  return `<g transform="translate(${x} ${y})" opacity="${ghost?.6:1}">`+dot(0,0,21,'#12191e',c,2)+dot(0,0,17,c+'30',c+'80')+
   path('M-14 -14l3 3m22 22l3 3M14 -14l-3 3m-22 22l-3 3',c,2)+txt(0,7,b?'B':'A',c,20)+'</g>'
 }
 // Section view, origin at the middle of the base. Head at (+4, -62).
 function trooper(x,y,b=false,s=1,ghost=false){
  const c=b?orange:teal,shade=b?'#9f5238':'#297d7b'
  return `<g transform="translate(${x} ${y}) scale(${b?-s:s} ${s})" opacity="${ghost?.48:1}" stroke="#0e171d" stroke-width="1.6">
   <path d="M-23 0l2-5h42l2 5Z" fill="#839098"/>
   <path fill="#1c252c" d="M-9-31L-15-9l-2 4h15l-3-6 6-12 8 6 1 12h13l-7-7 1-11-11-10Z"/>
   <path fill="${shade}" d="M-13-23l10 3-4 11-10-1ZM6-22l6-4 7 3-3 13H9Z"/>
   <path fill="${c}" d="M8-24l7-3 5 3-2 5H9ZM-15-22l10 3 1 5-13-3Z"/>
   <rect x="-21" y="-52" width="11" height="24" rx="3" fill="${shade}"/>
   <path fill="${c}" d="M-21-53h10v6h-10ZM-12-51L1-55l11 5-3 20-20-1Z"/>
   <path fill="${shade}" d="M-13-40L9-43v10l-7 5h-14ZM-13-35h9v8h-9Z"/>
   <path fill="${c}" d="M-6-59Q-9-71 3-72Q13-72 14-62l-4 2-1 8-11-2Z"/>
   <path fill="#19282e" d="M-1-64h15v5H6l-3 4-4-3Z"/>
   <path stroke="#ecfffa" stroke-width="2" d="M5-62h7M-18-43v8"/>
   <path fill="#53616a" d="M4-50h26v3h10v5H29v3h-4l2 8-6 1-4-9H5Z"/>
   <path fill="${shade}" d="M-10-45l11 4 13-4 3 7-17 6-11-5Z"/>
   <path fill="${c}" d="M-15-43q0-11 9-11t9 13l-16 1ZM12-45h7v7h-7Z"/>
   <path stroke="#eee" d="M-11-48h9M20-47h7"/>
  </g>`
 }
 const floor=rect(0,190,400,30,'#10191e')+path('M0 190H400','#8499a1',2)
 function block(x,y,w,h,accent='#a6b6bc'){
  const panel=rect(x,y,w,h,'url(#dgMetal)',accent,2)
  if(w<22||h<22)return panel+rect(x+4,y+4,w-8,h-8,'url(#dgStripe)')
  return panel+rect(x+5,y+5,w-10,h-10,'#25333c','#81929a',2)+
   path(`M${x+6} ${y+6}l${w-12} ${h-12}m0 ${12-h}l${12-w} ${h-12}`,'#516674',4)+
   rect(x,y,w,5,accent)+rect(x+4,y+h-8,w-8,5,'url(#dgStripe)')
 }
 function add(id,view,draw,...cases){ruleFigures.set(id,{view,draw,cases})}
 const top=['Plan view','俯视'],side=['Side view','侧视']
 function sight(i,l){
  const h=[182,120,80][i]
  return floor+block(171,h,58,190-h)+trooper(55,190,false,1.22)+trooper(345,190,true,1.22)+
   txt(55,86,'A',teal,20)+txt(345,86,'B',orange,20)+
   (i===0?ray('M61 114L335 114M61 114L338 184M61 114L338 104')+txt(200,71,l?'完整可见':'Fully visible',gold):
    i===1?ray('M61 114L340 110')+ray('M61 114L171 133',red)+cross(171,133)+txt(200,71,l?'头部可见':'Head visible',gold):
    ray('M61 114L171 110M61 114L171 141',red)+cross(171,110)+txt(200,54,l?'视线受阻':'Sight blocked',red))+
    dot(61,114,4,gold,'#111')+txt(200,211,l?'从 A 的头部观察':'From A’s head')
 }
 add('target',side,(i,l)=>sight((i+1)%3,l),
  ['Partial','局部','B is visible. A can draw a clear 1 mm line to the helmet. Check order and cover separately.','B 可见。A 到头盔有一条畅通的 1 毫米视线。接着另行检查命令与掩护。'],
  ['Blocked','受阻','The wall hides the entire model from A. Even a visible base alone would not be enough.','墙挡住了 A 看向模型的全部视线。即使只露出底座，B 仍不可见。'],
  ['Full','完整','A can see the whole model. Full visibility matters only when a rule specifically calls for it.','A 可看见整个模型。只有规则明确要求时才需完整可见。'])

 // Plan view. Bases have a 21-unit radius and each 1″ band adds 44 units.
 function fan(x,y,b=332){
  const d=`M${x} ${y}L${b} 85L${b} 127Z`
  return path(d,'none',0,'#ffdb791c')+ray(`M${b} 85L${x} ${y}L${b} 127M${x} ${y}L${b} 106`)+dot(x,y,4,gold,'#101416')
 }
 function shots(a,b,x,y,h,haloA=false,haloB=false,offset=false,light=false){
  const ox=offset?a:a+21,oy=offset?85:106
  return (haloA?ring(a,106,teal):'')+(haloB?ring(b,106):'')+
   block(x,y,light?18:24,h,light?'#c8c2ac':'#a1adbc')+base(a,106)+base(b,106,true)+fan(ox,oy,b)
 }
 add('cover',top,(i,l)=>{
  const a=i===2?202:68,x=i===1?194:271
  return shots(a,332,x,73,75,false,true,false,true)+
   dim(353,106,397,'1″')+dim(a+21,184,311,i===2?'2″':'> 2″')+
   txt(x+4,29,i===1?(l?'墙在圈外':'Wall outside'):(l?'墙在圈内':'Wall in range'),orange)
 },
 ['In cover','有掩护','B has cover. The wall crosses the lines inside B’s 1″ reach and A is more than 2″ away.','B 有掩护。墙在 B 的 1″ 控制范围内并与瞄准线相交，且 A 与 B 相距超过 2″。'],
 ['Distant wall','墙太远','No cover. The wall still crosses the lines, but is outside B’s control range.','无掩护。墙仍与瞄准线相交，但已在 B 的控制范围外。'],
 ['Close shot','近距离','No cover at exactly 2″ or closer. Measure between the nearest edges of the bases.','两底座最近边缘相距恰好 2″ 或更近时，即使紧靠墙也无掩护。'])
 add('lines',top,(i,l)=>shots(68,332,183,i===2?65:110,i===2?90:62,false,false,i===1)+
  txt(200,32,[['One line crosses','部分线穿过'],['Clear from here','从此点引线可避开'],['All lines cross','全部线穿过']][i][l],gold)+
  txt(200,204,l?'黄点为选定起点':'Chosen origin in yellow'),
 ['Partial','部分介入','The lower line clips the wall. Even one crossing makes it intervening.','下方的线穿过墙角。只要有一条线穿过，该墙就算介入。'],
 ['New origin','换起点','Choose a different single point on A’s base. Now the whole fan misses the same wall.','改用 A 底座上的另一个点作为所有线的起点。现在全部瞄准线均避开了同一堵墙。'],
 ['All','完全介入','Every line crosses this wall. It is wholly intervening. Check actual height when levels differ.','所有线均穿过墙体，属于完全介入。双方高度不同时还要检查立体空间中的瞄准线。'])
 add('obscure',top,(i,l)=>{
  const x=[188,105,191][i]
  return shots(68,332,x,96,48,true,true,false,i===2)+
   txt(200,26,i===2?(l?'轻型地形':'Light terrain'):(l?'重型地形':'Heavy terrain'),gold)+
   dim(89,185,x,i===1?'≤ 1″':'> 1″')+dim(x+(i===2?18:24),185,311,'> 1″')+
   txt(200,210,l?'假设 A 可见 B':'B visible to A')
 },
 ['Heavy','重型','B is obscured. Discard one attack success of your choice and treat all remaining criticals as normal.','B 受到遮挡。攻击方自行弃掉一个成功，其余关键成功均按普通成功处理。'],
 ['Near A','靠近 A','No obscuring. The entire intervening section lies within 1″ of A. Check each section of a longer wall separately.','无遮挡。与瞄准线相交的整段墙均在 A 的 1″ 内。长墙需逐段检查。'],
 ['Light','轻型','Light terrain alone cannot obscure B, even when it lies beyond both 1″ circles.','即使位于两个 1″ 圈外，单靠轻型地形也不能使 B 受到遮挡。'])
 add('control',top,(i,l)=>{
  const b=i===2?296:224
  return ring(148,106,teal)+base(148,106)+base(b,106,true)+
   (i===1?block(178,43,16,126)+cross(186,106):ray(`M169 106H${b-21}`))+
   dim(169,195,b-21,i===2?'> 1″':'≤ 1″')+txt(200,24,l?'A 的 1″ 范围':'1″ around A',teal)
 },
 ['In range','范围内','The bases are within 1″. If either operative can see the other, both are in control range of each other.','底座相距不超过 1″。只要任一方能看见另一方，双方就互在控制范围内。'],
 ['Solid wall','实墙','Neither can see through this solid wall. Distance alone does not put them in control range.','双方都看不穿这堵实墙。即使距离足够近，也不视为互在控制范围内。'],
 ['Too far','过远','They can see one another, but B’s nearest base edge lies outside the circle.','双方互相可见，但 B 的底座最近边缘已超出圈外。'])

 // Cutaway of a single ruin. Each selection picks out one part of the structure.
 function ruin(i,l){
  const hi=n=>i===n?gold:'#859ba6',fill=n=>i===n?'#885727':'#34434f'
  let scene=path('M24 146L162 82 377 149 244 215Z','#576572',1,'#202c34')+
   path('M76 157V65L172 22V112Z',hi(0),2,fill(0))+
   path('M172 22L289 58V149L172 112Z',hi(0),2,fill(0))+
   path('M181 37L280 67V136L181 106ZM213 48V115M248 58V126M86 143V71L162 37V107ZM112 59V130M140 46V116',hi(0),2)+
   path('M76 106L172 62L289 98L194 143Z',hi(2),2,fill(2))+
   path('M76 106V114L194 151L289 106V98L194 143Z',hi(2),1,i===2?gold:'#657e89')+
   path('M119 119L212 75M158 132L250 87M109 91L227 127M141 77L258 112',hi(2))+
   path('M194 151V192L205 187V146ZM275 113V155L288 149V107Z',hi(0),1,fill(0))+
   path('M222 175L306 136V164L222 203Z',hi(1),2,fill(1))+
   path('M222 175L213 171L297 132L306 136ZM222 175V203L213 199V171Z',hi(1),1,fill(1))+
   path('M230 177L299 145V161L230 193ZM250 168V184M278 156V172',hi(1),2)
  const [x,y,tx,ty,label]=[[99,80,50,29,l?'重型墙体':'Heavy wall'],[275,163,348,199,l?'轻型路障':'Barricade'],[173,101,335,31,l?'制高点':'Vantage']][i]
  return scene+path(`M${x} ${y}L${tx} ${ty+(ty>y?-18:10)}`,gold,1.8)+dot(x,y,4,gold,'#111')+txt(tx+4,ty,label,gold)
 }
 add('terrain',['Cutaway','剖视'],ruin,
 ['Heavy','重型','Agree on traits for each part. Here the structural walls are Heavy and can provide cover or obscure.','逐一约定各部位的特性。图中承重墙为重型，可提供掩护或造成遮挡。'],
 ['Light','轻型','The separate barricade is Light. It can grant cover when close enough, but cannot obscure on its own.','独立路障为轻型。满足距离等条件时可提供掩护，但本身不能造成遮挡。'],
 ['Vantage','制高点','The raised floor is Vantage and Light. The walls that support it keep their own traits.','上层平台是制高点，视为轻型地形。支撑平台的墙体保留其各自的特性。'])
 add('blocking',side,(i,l)=>{
  const gap=i===2
  return floor+block(162,42,76,59)+block(162,141,76,49)+trooper(54,190)+trooper(346,190,true)+
   (gap?rect(162,101,76,40,'#ff72562b',red)+ray('M58 128H162',red)+cross(162,128):ray('M58 128H342'))+
   txt(200,26,[[ 'Open slit','开放射孔'],['Exposed','暴露'],['Blocking','阻挡']][i][l],gap?red:gold)
 },
 ['Open','开放','An unblocked slit allows a clear head-to-model sight line. Check the surrounding material for cover separately.','未被阻挡的射孔允许视线从头部穿过，看到对方模型。另行检查周围实体部分能否提供掩护。'],
 ['Exposed','暴露','If both panels are Exposed, neither grants cover or obscures. You still need an actual sight line through the gap.','若上下两块面板均为暴露地形，便都不能提供掩护或造成遮挡。仍须能透过缝隙看到对方。'],
 ['Blocking','阻挡','Treat this gap as sealed for sight. For cover and obscuring it counts like the adjoining terrain.','此缝隙有阻挡特性，判定视线时视为封闭。判定掩护与遮挡时按相邻地形处理。'])
 add('vantage',side,(i,l)=>{
  const y=i===1?78:134
  return floor+block(14,y,109,190-y)+rect(14,y,109,5,teal)+trooper(74,y,false,.86)+trooper(334,190,true,.86)+
   (i===2?block(289,153,15,37):'')+ray(`M78 ${y-53}L330 137`)+dim(158,y,190,i===1?'4″':'2″',true)+
   txt(295,37,i===2?(l?'隐匿':'Conceal'):(l?'交战':'Engage'),orange)+
   txt(295,64,i===2?(l?'轻型掩护':'Light cover'):(l?'精准 ':'Accurate ')+(i+1),gold)
 },
 ['2″','2″','The shooter is 2″ higher. Against an Engage target, Accurate 1 lets you retain one normal hit before rolling.','射手高出 2″。目标持交战命令时，精准 1 允许掷骰前保留一个普通成功。'],
 ['4″','4″','At a height advantage of 4″ or more against Engage, use Accurate 2 instead.','对持交战命令的目标，高度优势达到 4″ 时改用精准 2。'],
 ['Conceal','隐匿','Here the shooter can ignore Light cover to select B. B may take a critical cover save or an additional cover save.','此处射手选择目标时可忽略轻型掩护。B 可把掩体豁免升级为关键成功，或额外保留一个掩体豁免。'])
 add('accessible',top,(i,l)=>{
  return block(189,0,22,70)+block(189,142,22,78)+
   (i===1?block(192,70,16,72):rect(190,70,20,72,'#75eee129',teal))+
   base(62,106,false,true)+
   (i===1?route('M62 106H164')+cross(190,106):base(338,106)+route('M62 106H315')+dot(200,106,4,gold))+
   txt(96,39,i===1?(l?'关闭':'Closed'):(l?'通过中心':'Centre crosses'),gold)+
   txt(297,178,i===1?(l?'无法通过':'No passage'):(l?'额外 +1″':'Add 1″'),i===1?red:teal)
 },
 ['Accessible','可通行','The base centre crosses the open access point. Add 1″ to the route and check the total against your movement allowance.','底座中心穿过已打开的通行点。路程额外加 1″，再检查总计是否超过移动额度。'],
 ['Closed hatch','关闭的舱门','A closed Gallowdark hatch is a Wall. Open it legally first or take another route.','加洛暗域中关闭的舱门属于墙体。须先按规则打开舱门，或另选路线。'])

 function reposition(i,l){
  return block(167,133,66,61)+base(97,150,false,true)+base(303,150)+
   (i===1?ray('M97 150H282',red)+cross(167,150)+txt(200,91,l?'路径被挡':'Path blocked',red):
    route('M97 150L200 64L285 135')+dot(200,64,4,gold)+txt(101,80,'2.4″ → 3″')+txt(299,80,'2.4″ → 3″'))+
   txt(200,29,i===1?(l?'不能穿墙':'Solid obstacle'):(l?'总计 6″':'Total 6″'),gold)+
   txt(97,193,l?'起点':'Start',teal)+txt(303,193,l?'终点':'End',teal)
 }
 function reach(mode,l){
  const back=mode==='fallback',charge=mode==='charge',stop=back||charge?256:214
  return ring(324,106)+base(324,106,true)+base(68,106,false,!back)+base(stop,106,false,back)+
   route(back?'M256 106H92':`M68 106H${stop-24}`)+
   txt(68,63,back?(l?'终点':'End'):(l?'起点':'Start'),teal)+
   txt(stop,63,back?(l?'起点':'Start'):(l?'终点':'End'),teal)+
   txt(310,198,l?'B 的 1″ 范围':'B’s 1″ range',orange)+
   txt(115,161,charge?(l?'移动值 + 2″':'Move + 2″'):back?(l?'至多移动值':'Up to Move'):(l?'圈外停下':'Stop outside'),gold)
 }
 add('move',top,(i,l)=>i===2?reach('move',l):reposition(i,l),
 ['Detour','绕行','Round each straight segment up separately. Two 2.4″ segments cost 3″ each, so this route needs 6″.','每段直线分别向上取整。两段各 2.4″ 的路线每段消耗 3″，共需 6″。'],
 ['Shortcut','直穿','A straight line would cut through solid terrain. Go around, or measure a legal climb and drop.','直走会穿过实体地形。须绕行，或计算合法的攀爬和下落距离。'],
 ['Control','控制范围','With no ally engaging B, the entire base must stay outside B’s control range along this path.','图中没有友军牵制 B，A 的整个底座沿途都须在 B 的控制范围外。'])
 add('charge',top,(i,l)=>reach(i?'move':'charge',l),
 ['Charge','冲锋','Starting outside on Engage, A enters B’s control range and stays there. Attacking still requires a Fight action.','A 持交战命令从圈外冲入 B 的控制范围并留在其中。要攻击还须执行近战行动。'],
 ['Stops short','未到达','If B is the only enemy, this finish cannot complete a Charge. Check the gap before spending AP.','若 B 是唯一敌人，在此停下无法完成冲锋。花费行动点前先量好距离。'])
 add('fallback',top,(i,l)=>reach(i?'charge':'fallback',l),
 ['Fall Back','后撤','A starts within B’s control range. Spend 2 AP and end clear of every enemy control range.','A 从 B 的控制范围内开始，花费 2 AP，结束时离开所有敌人的控制范围。'],
 ['Reverse','反向对照','Reversing the path would start outside and finish inside. That is a possible Charge, never a Fall Back.','沿反方向从圈外走到圈内，可能构成冲锋，不能算作后撤。'])
 add('climb',side,(i,l)=>{
  if(i===2)return floor+block(5,86,112,104)+block(117,138,140,52)+
   trooper(85,86,false,.88,true)+trooper(340,190,false,.88)+
   route('M85 83H171V138H290V187H318')+txt(157,58,l?'下落 2″':'Drop 2″')+txt(275,107,l?'下落 2″':'Drop 2″')+
   txt(187,164,l?'免费':'Free',teal)+txt(286,211,l?'支付 2″':'Pay 2″',gold)
  const y=i?86:161
  return floor+block(153,y,91,190-y)+trooper(131,190,false,.9,true)+trooper(266,190,false,.9)+
   route(`M131 184V${y-4}H266V187`)+dim(82,y,190,i?'4″':'1″',true)+
   txt(200,y-18,'5″',gold)+txt(127,34,i?(l?'攀爬 4″':'Climb 4″'):(l?'攀爬计 2″':'Climb costs 2″'),gold)+
   txt(326,68,i?(l?'下落计 2″':'Drop costs 2″'):(l?'免费下落':'Free drop'),teal)
 },
 ['Low step','矮墙','Climbing this 1″ obstacle costs the 2″ minimum. Add 5″ across to clear the base and 0″ for the first drop. Total 7″.','攀爬 1″ 矮墙按最低 2″ 计，水平移动 5″ 让底座完全越过，本次首次下落免费。共 7″。'],
 ['Tall wall','高墙','Climb 4″, move 5″ across and drop 4″. Only the first 2″ down are free. This route needs 11″ in one action.','攀爬 4″，横移 5″，下落 4″。下落只有前 2″ 免费，这条路线在一次行动内共需 11″。'],
 ['Two drops','两次下落','The first drop uses the whole 2″ allowance for this action. Count the second 2″ plus all horizontal movement.','第一次下落用完本次行动的 2″ 免费额度。第二次下落计 2″，另加全部水平移动距离。'])
 function leap(i,l){
  const low=i===1,x=i===2?295:260,y=low?120:85
  return floor+block(15,y,105,190-y)+block(x,y,385-x,190-y)+
   trooper(98,y,false,.85,true)+trooper(x+22,y,false,.85)+
   dim(120,y-37,x,i===2?'5″':'4″')+dim(72,y,190,low?'2″':'3″',true)+
   (i?ray(`M120 ${y-3}H${x}`,red)+cross((120+x)/2,y-3):route('M120 82H260'))+
   txt(202,211,i===2?(l?'间距过大':'Gap too wide'):low?(l?'起点过低':'Too low'):(l?'直线跳跃':'Straight jump'),i?red:teal)
 }
 add('jump',side,leap,
 ['4″ gap','间隔 4″','The platform is above 2″. A straight 4″ jump reaches the next edge. Allow enough movement to finish with the base supported.','起点平台高于 2″，直线跳跃 4″ 可达对面边缘。还须预留移动距离让底座落稳。'],
 ['Low start','起点低','At exactly 2″ above the floor you cannot start a jump. Measure a drop and another route instead.','离地恰好 2″ 不能起跳。改为测量下落距离并另选路线。'],
 ['5″ gap','间隔 5″','The start is high enough, but a single jump cannot span a 5″ gap, even with movement to spare.','起点高度足够，但即使还有剩余移动距离，一次跳跃也不能跨越 5″ 的间隙。'])
 add('dash',side,(i,l)=>floor+(i?block(192,154,36,36):block(12,128,135,62))+
  trooper(100,i?190:128,false,.9,true)+trooper(286,190,false,.9)+
  (i?ray('M100 185H192',red)+cross(192,185)+txt(200,66,l?'冲刺不能攀爬':'No climbing on a Dash',red):
   route('M100 125H180V187H263')+dim(100,38,286,'3″')+dim(220,128,190,'1″',true)+txt(281,68,l?'下落免费':'Free drop',teal)),
 ['Drop','下落','A Dash allows 3″ of travel. This first 1″ drop is free, leaving all 3″ for horizontal movement.','冲刺可移动 3″。本次行动首次下落 1″ 免费，仍有 3″ 可用于水平移动。'],
 ['Climb','攀爬','A Dash cannot include a climb. Even a short barrier requiring a climb forces a change of route.','冲刺中不能攀爬。即使是很矮的障碍，只要需要攀爬，就必须改道。'])

 add('bases',top,(i,l)=>{
  const b=[248,204,304][i]
  return ring(145,106,teal,95)+base(145,106)+base(b,106,true)+
   dim(50,106,124,'2″')+txt(145,215,l?'从 A 的底座边缘起量':'From the edge of A’s base',teal)+
   dot(b-21,106,3.5,gold)+dot(b+21,106,3.5,gold)+
   txt(317,47,[['Partly in','部分在内'],['All in','全部在内'],['Outside','在范围外']][i][l],gold)
 },
 ['Within','范围内','Part of B’s base reaches the 2″ area around A. That meets “within”, but the far edge is outside.','B 底座的近端进入 A 周围的 2″ 区域，符合“范围内”，但远端仍在外面。'],
 ['Wholly within','完全在内','Even the far edge of B’s base is inside. B meets both “within” and “wholly within”.','B 底座最远端也在圈内，同时满足“范围内”和“完全在范围内”。'],
 ['Outside','范围外','The nearest edge of B’s base misses the area. An outstretched weapon would not change that measurement.','B 底座最近边缘仍在圈外。即使武器伸入圈内，也不影响测量。'])
 add('rampart',side,(i,l)=>{
  const x=i?338:300
  return floor+block(244,103,142,87)+rect(244,103,142,5,teal)+block(244,82,12,21,gold)+
   trooper(64,190,false,.87)+trooper(x,103,true,.87)+
   ray(`M84 188L${x-20} 101M84 188L${x+20} 101`)+
   txt(64,109,'A',teal,20)+txt(x,28,'B',orange,20)+
   path('M169 57H213L247 85',gold,1.5)+txt(115,62,l?'胸墙':'Rampart',gold)+
   txt(316,161,i?'> 1″':'≤ 1″',ice)+txt(200,211,l?'由下向上瞄准':'Targeting from below')
 },
 ['In reach','范围内','B can see the rampart within 1″. Against A below, the rampart intervenes even though the targeting lines run beneath it.','B 看得到 1″ 内的胸墙。A 从下方向上瞄准时，即使瞄准线从胸墙下方穿过，胸墙仍算介入。'],
 ['Set back','退后','B is beyond 1″ of this rampart and cannot use that exception. Check the platform itself for Light cover separately.','B 距胸墙超过 1″，不能使用这一例外。平台本身能否提供轻型掩护须另行判定。'])
 add('wall',top,(i,l)=>{
  return block(185,77,30,144)+base(78,145)+base(322,145,true)+
   (i?ray('M99 145H301',red)+cross(185,145):
   path('M96 134L185 77H215L304 134',gold,2.5)+dot(185,77,4,gold)+dot(215,77,4,gold))+
   txt(200,38,i?(l?'不可穿墙测量':'Blocked shortcut'):(l?'绕过墙端':'Around the end'),i?red:gold)
 },
 ['Range','量距','For ordinary range checks in Gallowdark measure along the shortest line around the Wall. A moving base would also need clearance.','加洛暗域中一般量距沿绕过墙端的最短路线计算。实际移动时还要给底座留出空间。'],
 ['Direct line','直线','A direct line cuts through the Wall. You cannot use it for sight or ordinary range checks. Distances to areas have a separate exception.','此直线穿过墙体，不能用于判定视线或普通量距。测量到区域的距离另有例外。'])
 for(const entry of ruleFigures.values())entry.defs=defs
})()

function ruleDiagram(t,l){
 const f=ruleFigures.get(t.id)
 if(!f)return ''
 const n=figureSelection.get(t.id)||0
 const options=f.cases.map((v,j)=>`<button data-do="refDiagram:${j}" aria-pressed="${j===n}">${esc(v[l])}</button>`).join('')
 return `<figure class="ruleDiagram">
 <div class="dgHeading"><strong>${l?'图解':'Diagram'} · ${f.view[l]}</strong><span>${l?'示意图，非等比例':'Not to scale'}</span></div>
 <div class="dgOptions" role="group" aria-label="${l?'切换示例':'Compare examples'}">${options}</div>
 <svg viewBox="0 0 400 220" role="img" aria-labelledby="dgTitle" aria-describedby="dgNote"><title id="dgTitle">${ruleName(t,l)} · ${esc(f.cases[n][l])}</title>${f.defs}${f.draw(n,l)}</svg>
 <figcaption id="dgNote" aria-live="polite">${esc(f.cases[n][2+l])}</figcaption>
 </figure>`
}
function selectDiagram(n){
 const id=trail.at(-1),f=ruleFigures.get(id)
 const figure=rulePanel.querySelector('.ruleDiagram')
 if(!figure||!f?.cases[n])return
 figureSelection.set(id,n)
 figure.querySelectorAll('.dgOptions button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
 const svg=figure.querySelector('svg')
 svg.innerHTML=`<title id="dgTitle">${ruleName(topicById.get(id),ruleLang)} · ${esc(f.cases[n][ruleLang])}</title>${f.defs}${f.draw(n,ruleLang)}`
 figure.querySelector('figcaption').textContent=f.cases[n][2+ruleLang]
}

