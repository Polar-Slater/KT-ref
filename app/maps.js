// Coordinates are inches from the upper left before rotation. Hivesprawl
// is a schematic aid. Use the free companion for exact edges and facings.
const mapZones=[['Hivesprawl','巢城节区','hive'],['Volkus','沃库斯','volkus'],['Tomb World','墓穴世界','tomb'],['Armageddon','哈米吉多顿','arma']]
const hiveLayouts=[
 [[9,7.2,15,11,21.8,14.8],'21 3 0  26 19 180  4 3 0  4 19 270  11 9 180  12 13 90  17 12 90  3 13 0  26 9 0  16 4 0  15 18.5 0  6 11 0  16.5 7.5 0  21 13.5 0'],
 [[13.2,7,22.8,11,9.7,15],'13 8 0  11 15 180  5 3 0  20 19 180  2 15 270  28 7 90  18 14 270  6 9.5 0  26 19 0  18 4 90  7 18.5 0  28 14 0  2 8 0  26 4 0'],
 [[11.2,7.8,22.8,11,9.2,14.1],'15 13 90  16 9 180  4 3 0  21 19 270  21 8 270  19 3 0  20 14 90  12 3 0  5 18 0  29 11 90  7 10 0  26 4 90  2 11.5 0  14 19 0'],
 [[11,6.3,19,11,15,18.1],'15 2 0  26 13 180  9 20 270  4 12 270  14 14 270  21 8 180  15 20 180  26 2 0  26 18 90  5 17 0  12 8 90  20 18 90  3.5 2 90  8.5 3 90'],
 [[18.8,3.7,11.2,9.2,15,18.3],'24 2 0  6 8 180  4 20 270  26 13 90  20 10 270  13 19 180  15 1 0  21 18 270  12.5 6.5 90  18 13 0  18 5 90  14 13 0  7 12 90  17.5 20 90'],
 [[15,4.8,18.3,12.8,11.8,15.8],'12 9 0  4 10 0  19 16 180  26 8.5 90  21 18 0  8.5 6 0  15 21 270  18 6 0  12 3 90  18 3 0  5 3 0  15 13 90  8 18 90  26 18 90']
]
const terrainTypes={
 R:['Manufactorum ruin','制造厂废墟',4.2,3.1],C:['Ruin corner','废墟转角',1.8,1.6],I:['Capacitor cluster','电容堆栈',3.8,2.1],J:['Generator shrine','发电神龛',2.6,1.8],K:['Galvanic pylon','电流塔',3.5,1.3],L:['Shock array','电击阵列',3.8,.8],M:['Rockcrete barricade','混凝土路障',3.5,.65],
 O:['Objective marker','目标标识',1.4,1.4]
}
// Approved Ops 2026. Independent schematic notation based on the numbered
// boards shown in the killteam.cn battle planner. Distances read off the
// reference grid are approximate. No map artwork is included.
// Each open board lists three objective centres, then piece centres and
// clockwise turns in degrees. Volkus uses A–N. Armageddon uses A,A,B–N.
const volkusBoards=[
 [[13.2,7.2,24,11,12.3,14.7],
  [6,16,0],[24,10,-90],[6.7,7.8,0],[15.3,5,0],[14.8,14.5,0],[17.4,18.2,0],
  [14.5,8.5,0],[5.5,3.5,0],[25.9,11,0],[25.8,18.6,0],[25.9,3.4,0],[26,7.25,0],[3.1,17.5,90],[26.6,13.2,0]],
 [[15,7.1,25,11,6.1,13.7],
  [27,9,-90],[15,18,0],[13.1,4.7,90],[4.9,11.9,0],[20.8,4.5,0],[6.3,3.8,180],
  [25.5,18.5,0],[4.5,18.5,0],[18.9,10,0],[4.3,13.4,0],[26.9,9.6,0],[17.9,20,90],[28.5,11.9,0],[11.9,20.5,90]],
 [[4.6,8.8,26,11,14.2,13.2],
  [6,18,-90],[19,4,180],[18.25,16.8,0],[4.9,4.95,0],[15.7,12.5,0],[25.6,11.6,180],
  [19.5,15.5,0],[3.5,8.5,0],[10.9,8,0],[26.2,3.4,0],[26,18.6,0],[16.2,2,90],[7.6,21,0],[22.1,1.5,90]],
 [[15,5,20.8,9.2,10.1,11.8],
  [6,6,0],[15,16,0],[22.7,4.8,0],[6,16,-90],[24.5,17,90],[14.8,5.4,90],
  [19.5,8.5,90],[18.5,3.5,90],[25.1,11,0],[15,17.5,90],[20.4,5.8,90],[17.8,18,90],[3.1,7.5,90],[11.9,18.5,90]],
 [[11.2,2.8,15,11,19,16.2],
  [22,17,0],[8,16,0],[9.8,4.2,0],[23,4,0],[14.5,12.7,90],[3.4,4.4,-90],
  [18.5,3.5,90],[20.5,10.6,90],[25,10.1,90],[9.4,8.8,90],[21.4,15.2,90],[10.8,18,90],[19.1,18.4,90],[4.9,18.5,90]],
 [[18.8,7,11.1,9.2,15,18],
  [8,8,180],[15,18,180],[23.8,6.3,-90],[6,16,-90],[19.5,8.2,-90],[25.2,16.6,-90],
  [15,3.5,90],[15,16.1,90],[15,10.1,90],[22.6,20.7,90],[10.6,1.1,90],[12.2,16,90],[11,6.6,90],[18.2,15.4,90]]
]
const armageddonBoards=[
 [[15,8.2,24.7,11,9.3,13.8],
  [24,4,0],[21.9,18,180],[15.2,10.9,0],[21.5,11.2,0],[7.8,11.3,0],
  [9,4.8,0],[4.2,8.4,0],[5.7,17.6,0],[16.1,4.7,0],[28.3,14.1,0],[13.2,18.2,0],[28.1,8.3,0],[1.8,3.5,0],[3.2,12.6,0],[28.7,18.6,0]],
 [[25,8.8,13.3,11,6.8,13.2],
  [4.9,5.1,0],[9.2,17,180],[18.5,12.1,90],[4.5,12.5,0],[15.6,3.8,-90],
  [27.3,9.1,0],[24.1,17.8,0],[10.6,8.3,0],[27.6,13.7,90],[20.7,14.5,0],[23.2,3.6,0],[16.9,18.6,0],[18.6,6.7,0],[11,12.8,0],[3.2,15.6,0]],
 [[15,8.3,22,11,9.1,13.8],
  [25,5,0],[25,17,180],[7.7,9.7,36],[25.6,11.6,0],[16.7,18.5,90],
  [12.3,3.8,-90],[16,9,90],[3.8,17.8,0],[19.1,14.4,90],[3.8,3.6,0],[9.9,18.8,0],[13.2,13.5,0],[18.6,3.6,0],[1.2,7.7,0],[11.2,10.7,0]],
 [[11.2,2.8,18.5,10.2,15,17.2],
  [11,6,-90],[18,14,90],[6.8,15.4,0],[25.2,4.5,90],[4.3,4.5,180],
  [24.2,11,0],[14.1,19.9,-45],[10.6,13.6,90],[19.7,2.5,-90],[25.4,18.3,90],[14.2,11.2,-90],[17.4,7.2,90],[20.6,20.4,90],[11.8,1.2,90],[15.4,1.3,90]],
 [[10.3,4.2,19.8,5.9,15,17.2],
  [19,13.8,90],[9.35,17.5,-135],[22.4,5.4,-90],[3.8,12.9,90],[4.3,4.5,180],
  [13.2,3.9,180],[14,10,-45],[24.7,16.4,90],[8.8,8.6,90],[15,20.3,90],[22.4,20,90],[4.5,20,90],[17.5,1.8,90],[25.6,12,90],[15,14.7,90]],
 [[15,3.9,10.3,17.2,19.7,17.3],
  [5.95,15.1,-90],[24,13.8,90],[14.8,8.6,36],[12.6,18.1,180],[17.9,18.6,-90],
  [24.2,4.8,180],[18.9,2.1,135],[5.5,7.3,-45],[19.4,9,-90],[18.5,14.1,90],[10.2,2,90],[25.6,20.1,90],[4.6,1.5,90],[10.4,6.5,90],[14.7,17.3,90]]
]

// Tomb World uses tile intersections, not inches. A/B wall records give
// type, start column and row, then h/v. Suffixes mark the side and
// half of a door/breach, or the warrior face on a pillared long wall.
const tombBoards=[
 [[2.52,.48,3.5,3,4.45,5],
  'A410vr0 A112hd1 A440vr0 A242hd B232hu A332vr0 A342vr1 A214hu B434h B344hd B154h B114v A134vr0 B354vl B455v',
  [['T',4.36,1.65],['T',2.64,5.83],['C1',4,5.33],['C2',3,.69,90],['C3',2,1.25],['C4',2,5],['C5',5,1],['X',1,5],['X',6,4]]],
 [[2.52,1,4.48,3,3.5,5.65],
  'A310vr0 A412hd1 A322vr0 A232hd B350vl B451v B252hd A162vl1 B314hd B424h A234hu B254hd A114vl1 A464vl1 B125h+ B135h+',
  [['T',4.65,1.65],['T',2.36,3.63],['C1',3.43,1],['C2',3.77,3,90],['C3',2,5],['C4',3.5,5.86],['C5',5.2,5],['X',2.5,5],['X',4.5,5]]],
 [[5.25,1,3.5,3,1.83,5.04],
  'B411h A321hu0 B141h B260vl A111vr0 A441vr0 A361vl1 A213hu A243hd A113vr0 A433vl1 B263vl B464v B365vl B315vl B135v',
  [['T',1.35,2.61],['T',4.5,5.8],['C1',4.38,3.96,90],['C2',2.25,2.53,90],['C3',5.24,4.62],['C4',2,4.55],['C5',5,2],['X',5,1]]],
 [[2.5,2.55,2.5,3.53,5.56,3],
  'B401h A411hu0 A131hu0 A451hu0 A141vl1 B142h B303hd A213hd B233hd B343vl B244hd B444v A305hd1 A225hu B145h A355hu0',
  [['T',4.35,1.37],['T',3.65,4.65],['C1',6.1,3,90],['C2',2.5,2.24],['C3',1.24,4],['C4',2.77,4],['C5',6.93,1.8],['X',5,2],['X',5,4]]],
 [[1.66,2.21,5.34,3,3.4,3.8],
  'A211hd B331hd A311vr0 B141v B422v A442hu0 B242vl B203hd A413vr0 B433v B143h A343vr0 A162vr1 A144hu0 A215hd B335hd',
  [['T',1.68,1.36],['T',5.64,3.63],['C1',3,2],['C2',6.46,4.76],['C3',6.53,1.23],['C4',1.98,4.05],['C5',5.2,1.21],['X',5,3]]],
 [[3.5,2.5,6.55,3,1.48,3.52],
  'A101hu0 B331hu B141h A451hd1 A221vr B131v A432vl1 B251vl A252vl B223hd A334hu0 B434v B354vl B405h A315hu0 A155hd1',
  [['T',.17,2.49],['T',4.62,3.65],['C1',1,3.51,90],['C2',4.24,2],['C3',6,3],['C4',1.23,1.76],['C5',4,3]]]
]
const fieldPieces={
 va:['Stronghold A','堡垒 A',7.8,5.8],vb:['Stronghold B','堡垒 B',7.8,7.8],
 vc:['Large ruin C','大型废墟 C',6.3,4.15],vd:['Large ruin D','大型废墟 D',5.7,3.7],
 ve:['Small ruin E','小型废墟 E',5.4,2.7],vf:['Small ruin F','小型废墟 F',4.5,1.35],
 vh:['Heavy rubble','重型瓦砾',3,1],vi:['Light rubble','轻型瓦砾',3.7,2],vj:['Light rubble','轻型瓦砾',2.4,.78],vk:['Light rubble','轻型瓦砾',2.1,.78],
 vl:['Stronghold terrain','堡垒地形',3.4,1.9],vm:['Stronghold terrain','堡垒地形',2.5,1.7],vn:['Stronghold terrain','堡垒地形',2.4,1.15],
 aa:['Bunker','地堡',5.65,3.9],ab:['Large ruin','大型废墟',6.5,8.1],ac:['Small ruin','小型废墟',4.8,3.2],ad:['Small ruin','小型废墟',2.6,4.8],
 ae:['Heavy wreckage','重型残骸',3.65,3.5],ah:['Light wreckage','轻型残骸',3.9,3.1],ai:['Light wreckage','轻型残骸',3.4,1],aj:['Light wreckage','轻型残骸',3.6,1.5],
 ak:['Light debris','轻型碎片',3.6,.82],al:['Light debris','轻型碎片',3.2,.72],am:['Light debris','轻型碎片',2.3,.68],
 A1:['Long breach wall','长墙 · 破墙点'],A2:['Long wall with pillar','长墙 · 支柱'],A3:['Long hatchway wall','长墙 · 舱门'],A4:['Long hatchway wall with pillar','长墙 · 舱门与支柱'],
 B1:['Short wall','短墙'],B2:['Short breach wall','短墙 · 破墙点'],B3:['Short hatchway wall with pillar','短墙 · 舱门与支柱'],B4:['Short wall with pillar','短墙 · 支柱'],
 X:['Wall end','墙端',.9,.9],T:['Teleport pad','传送台',2.15,2.15],C1:['Sarcophagus','石棺',2.9,2.15],C2:['Debris','残骸',2.2,1.65],C3:['Debris','残骸',1.67,1.67],C4:['Debris','残骸',1.5,1.5],C5:['Debris','残骸',1.5,1.5]
}
Object.assign(terrainTypes,fieldPieces)
function mapGeometry({zone,number}){
 const pieces=[],labels=[],index=number-1,tomb=zone===2,unit=3.5
 const [objectives,...data]=[hiveLayouts,volkusBoards,tombBoards,armageddonBoards][zone][index]
 const add=(label,...p)=>{labels.push(label);pieces.push(p)}
 const tx=x=>tomb?.5+unit*x:x,ty=y=>tomb?.5+unit*y:y
 if(tomb){
  for(const code of data[0].split(' ')){
   const type=code.slice(0,2),length=type[0]==='A'?2:1,v=code[4]==='v'
   const x=Number(code[2])+(code.endsWith('+')?.5:0),y=Number(code[3])
   add(type,type,tx(x+(v?0:length/2)),ty(y+(v?length/2:0)),v?90:0,code)
  }
  for(const [type,x,y,r=0] of data[1])add(type,type,tx(x),ty(y),r)
 }else if(zone){
  const types=zone===1?'va vb vc vd ve vf vh vh vi vj vk vl vm vn':'aa aa ab ac ad ae ae ae ah ai aj ak al am am'
  types.split(' ').forEach((type,i)=>{
   const label=(zone===1?'ABCDEFGHIJKLMN':'AABCDEFGHIJKLMN')[i]
   const level=zone!==1?'':(number===2&&label==='J'||number===3&&label==='G')?'below':number===4&&label==='K'?'above':''
   add(label,type,...data[i],level)
  })
 }else{
  const values=data[0].split(/\s+/).map(Number)
  ;[...'RRRRCCCCIJKLMM'].forEach((type,i)=>{
   let [x,y,r]=values.slice(i*3,i*3+3)
   if(i<8){
    const a=r*Math.PI/180,w=terrainTypes[type][2]/2,h=terrainTypes[type][3]/2
    x+=w*Math.cos(a)-h*Math.sin(a);y+=w*Math.sin(a)+h*Math.cos(a)
   }
   add(String.fromCharCode(65+Math.min(i,12)),type,x,y,r)
  })
 }
 for(let j=0;j<3;j++)add(String(j+1),'O',tx(objectives[j*2]),ty(objectives[j*2+1]),0)
 return {pieces,labels,width:tomb?25.5:30,height:22,vertical:tomb?number<=3:number>=4,tomb}
}
let mapState={zone:0,number:1},mapUI={}
function resetMapUI(){mapUI={zoom:false,flip:false,hide:false,selected:-1}}
function boardPiece(type,code,focus){
 const [,,w,h]=terrainTypes[type]
 const path=(d,color='#a2b9c4',fill='none',weight=.16,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+weight+'" '+extra+'/>'
 const box=(x,y,width,height,fill,border='none',radius=.1,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+radius+'" fill="'+fill+'" stroke="'+border+'" stroke-width=".11" '+extra+'/>'
 const wall=d=>path(d,'#d2e1e7','none',.27)
 const door=d=>path(d,'#17252c','none',.42)+path(d,'#ffdc87','none',.28,'stroke-dasharray=".32 .36" stroke-linecap="butt"')
 const circle=(radius,fill)=>'<circle r="'+radius+'" fill="'+fill+'" stroke="#f5f6f4" stroke-width=".1"/>'
 const floor='#526774',dark='#344756'
 if(type==='O')return circle(.74,'#bf4317')
 if(type==='T')return circle(1.05,'#107267')+circle(.82,'#175b57')
 if(type==='X')return box(-.48,-.48,.96,.96,dark,'#d3d5d9')
 if(/^[AB]\d$/.test(type)){
  const half=type[0]==='A'?3.5:1.75,sign='ur'.includes(code[5])?-1:1
  const dx=half===1.75?0:code[6]==='0'?-1.75:1.75
  const edge=sign*.64
  let result=box(-half,-.21,half*2,.42,'#adc2cd')+[-half,half].map(x=>box(x-.43,-.43,.86,.86,'#7796a7','#ccdfe8')).join('')
  if(type==='A2')result+=path('M-2.95 '+edge+'h5.9','#73ddaa','none',.22,'stroke-dasharray=".68 .67"')
  else if(code[5]&&code[5]!=='+'){
   const breach=type==='A1'||type==='B2'
   result+=box(dx-.69,edge-.17,1.38,.34,breach?'#ff9269':'#ffe59b','none',.12)
   if(breach)result+=path('M'+(dx-.38)+' '+(edge-.25)+'l.76 .5m0 -.5l-.76 .5','#602614','none',.1)
  }
  return result
 }
 const base=box(-w/2,-h/2,w,h,code==='above'?'#317469':floor,focus,.12,code==='below'?'stroke-dasharray=".14 .15"':'')
 switch(type){
 case 'va':return box(-3.9,-2.9,7.8,5.8,'#12242b70','#c3d0dc')+path('M3.82 -2.82H1.52V-1L-1 1.5H-1.5V2.8H3.82Z',floor,floor)+door('M3.9 .42v1.95')
 case 'vb':return box(-3.9,-3.9,7.8,7.8,'#12242b70','#c3d0dc')+path('M-3.8 -3.8H3.8V-.25H2L0 -1.45H-.8L-2 -.25H-3.8Z',floor,floor)+box(-3.8,-3.8,2.1,2.1,dark)+door('M-1.55 -3.9h2')
 case 'vc':return path('M-2.7 2V-1.5L-1 -1.85L2 -1.25H3.1V2Z',floor,floor)+wall('M-3.15 2H3.1V-2.1')+door('M3.1 -.05v1.9')
 case 'vd':return path('M-2.8 -1.8L-.75 .1L-1 1.4L2.8 1.65V-1.8Z',floor,floor)+wall('M-2.8 -1.8H2.8V1.8')+door('M.3 -1.8h1.9')
 case 've':return wall('M-2.7 1.35V-1.35H2.7')
 case 'vf':return wall('M-2.25 -.68V.68H2.25')
 case 'aa':return path('M-2.65 -1.75H2.65V-.15L.95 1.8H-.95L-2.65 -.15Z','#d4dce0',floor,.3)+door('M-1.45 -1.75h2.9')
 case 'ab':return path('M-2.4 -3.1L.55 -.4V.55H2V3.3H-2.4Z',floor,floor)+wall('M-2.4 -4V4M-3.2 3.3H3.2M-3.2 -3.3H.2M2 2.5V4')+door('M.1 3.3h1.6')
 case 'ac':return wall('M-2.4 -.35H2.4M1.35 -1.6V1.6')
 case 'ad':return wall('M0 -2.4V2.4M-1.3 1.4H1.3')
 case 'R':case 'C':return base+wall('M-'+w/2+' '+h/2+'V-'+h/2+'H'+w/2)
 case 'ae':case 'ah':case 'aj':return '<g transform="scale('+w/2+' '+h/2+')">'+path('M-1 -.55L-.15 -.92L.86 -.98L1 .4L.63 .95L-.45 .77L-.94 .34Z',focus,type==='ae'?'#5e5966':floor,.06)+'</g>'
 default:return base
 }
}
function diagramBoard(layout){
 const {pieces,labels,width:w,height:h,vertical,tomb}=mapGeometry(layout)
 const {flip,hide,selected,zoom}=mapUI
 const fills=['#165166','#763b26'],names=['B','A']
 if(flip){fills.reverse();names.reverse()}
 if(tomb){names.reverse();fills.reverse()}
 const rect=(x,y,width,height,color,opacity=1)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+color+'" opacity="'+opacity+'"/>'
 const label=(x,y,v,size=1)=>'<text x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="middle" font-size="'+size+'" font-weight="700" stroke="#0d1822" stroke-width=".2" paint-order="stroke" fill="#fff">'+v+'</text>'
 const grid=tomb?3.5:1
 let drawing='<defs><pattern id="inchGrid" x="'+(tomb?.5:0)+'" y="'+(tomb?.5:0)+'" width="'+grid+'" height="'+grid+'" patternUnits="userSpaceOnUse"><path d="M'+grid+' 0H0V'+grid+'" stroke="#d9efff" stroke-opacity=".32" stroke-width=".09" fill="none"/></pattern></defs>'
 const depth=tomb||vertical?4:3
 for(const i of [0,1]){
  drawing+=vertical?rect(i*w/2,0,w/2,h,fills[i],.28)+rect(i*(w-depth),0,depth,h,fills[i]):rect(0,i*h/2,w,h/2,fills[i],.28)+rect(0,i*(h-depth),w,depth,fills[i])
  // Keep zone letters clear of the two edge strongholds on Volkus 2–3.
  const edgeX=layout.zone===1&&[2,3].includes(layout.number)?(flip?w-10:10):w/2
  drawing+=label(vertical?1.25+i*(w-2.5):edgeX,vertical?h/2:1.15+i*(h-2.3),names[i],1.22)
 }
 drawing+=rect(0,0,w,h,'url(#inchGrid)')+'<path d="'+(vertical?'M'+w/2+' 0V'+h:'M0 '+h/2+'H'+w)+'" stroke="#f1efda" stroke-width=".1" stroke-dasharray=".4 .3"/>'
 const point=([type,x,y])=>[flip?w-x:x,flip?h-y:y]
 const name=i=>labels[i]+' · '+loc(terrainTypes[pieces[i][0]])+(pieces[i][4]==='below'?tr(' · under Vantage',' · 制高点下方'):pieces[i][4]==='above'?tr(' · on Vantage',' · 制高点上方'):'')
 pieces.forEach((p,i)=>{
  const [type,x,y,r,code]=p
  if(hide&&type!=='O')return
  const [cx,cy]=point(p),angle=r+(flip?180:0)
  const focus=selected===i?'#ffdc65':'#bfcacf'
  const isWall=tomb&&/^[AB]/.test(type)
  const offset={va:[1.95,.25],vb:[0,-2.3],vc:[-.34,.4],vd:[.9,-.3],ve:[-2.2,-.78],vf:[-1.75,.13],ab:[-.73,.4],ac:[.76,.38],ad:[.65,.92]}[type]||[0,0]
  const a=angle*Math.PI/180
  if(type==='ve'&&layout.number===5)offset[0]=-.55
  if(type==='C4'&&layout.number===2)offset[1]=.36
  const dx=offset[0]*Math.cos(a)-offset[1]*Math.sin(a),dy=offset[0]*Math.sin(a)+offset[1]*Math.cos(a)
  const size=isWall?.73:type==='O'?1:.83
  const mark=label(dx,dy,labels[i],size)
  drawing+='<g role="button" tabindex="0" aria-label="'+esc(name(i))+'" aria-pressed="'+(selected===i)+'" data-do="field:piece:'+i+'" transform="translate('+cx+' '+cy+')"><title>'+esc(name(i))+'</title><circle r="'+(isWall?.82:1)+'" fill="transparent"/><g transform="rotate('+angle+')">'+boardPiece(type,code,focus)+'</g>'+mark+'</g>'
 })
 const chosen=pieces[selected],sourcePage=10+Math.floor((layout.number-1)/2)
 let hint=tr('Select a piece or objective','点选地形或目标')+' · '+(tomb?tr('Tile grid','地板网格'):tr('1″ grid','每格 1″'))+tr(' · Solid bands are drop zones',' · 深色区域为降落区')
 if(chosen){
  const [x,y]=point(chosen)
  const format=v=>tomb?((v-.5)/3.5).toFixed(2):v.toFixed(1)+'″'
  hint=name(selected)+' · '+(tomb?tr('From top-left grid node (tiles)','距左上网格交点（格）'):tr('Approx. from top left','距左上角约'))+' '+format(x)+' × '+format(y)
 }
 const key=new Map()
 pieces.forEach(([type],i)=>{
  const desc=loc(terrainTypes[type])
  if(!key.has(desc))key.set(desc,new Set())
  key.get(desc).add(labels[i])
 })
 const legend=[...key].map(([desc,letters])=>{
  const indices=pieces.flatMap(([type],i)=>loc(terrainTypes[type])===desc?[i]:[])
  const current=indices.indexOf(selected),next=indices[(current+1)%indices.length]
  const count=current>=0&&indices.length>1?' · '+(current+1)+'/'+indices.length:''
  return button('field:piece:'+next,'<b>'+[...letters].join(' ')+'</b> '+desc+count,current>=0?'highlight':'')
 }).join('')
 const tip=tomb?tr('Gold marks hatch access, coral marks breaches and green marks the warrior side. T marks a teleport pad.','金色为舱门通道，橙红色为破墙点，绿色为战士雕像侧。T 为传送台。'):layout.zone?tr('Gold dashes show doors.','金色虚线表示门。'):''
 const layers=pieces.map((p,i)=>['below','above'].includes(p[4])?name(i):'').filter(Boolean).join(' · ')
 const source=layout.zone?tr('Approved Ops 2026 · schematic from killteam.cn. Check your map card for exact placement.','认证行动 2026 · 参照 killteam.cn 绘制的示意图。准确摆位请核对地图卡。'):tr('Verify measurements and facing in the Tournament Companion.','请在锦标赛手册中核对距离和朝向。')+button('doc:ops-companion:'+sourcePage,tr('Official map · p. ','官方地图 · 第 ')+sourcePage+(lang?' 页':''),'text')
 return '<div class="boardTools">'+button('field:flip',tr('Rotate 180°','旋转 180°'))+button('field:zoom',zoom?tr('Fit','适应窗口'):tr('Zoom 2×','放大 2×'))+button('field:hide',hide?tr('Show terrain','显示地形'):tr('Hide terrain','隐藏地形'))+'</div>'+
 '<div class="mapPan"><svg class="mapBoard" style="width:'+(zoom?200:100)+'%" viewBox="0 0 '+w+' '+h+'" aria-label="'+tr('Deployment diagram','部署图')+'">'+drawing+'</svg></div>'+
 '<div class="mapHint" aria-live="polite">'+hint+'</div>'+
 '<div class="mapSides"><span>'+names[0]+' · '+(vertical?tr('Left','左侧'):tr('Top','上方'))+'</span><span>'+names[1]+' · '+(vertical?tr('Right','右侧'):tr('Bottom','下方'))+'</span></div><div class="mapKey">'+legend+'</div><div class="mapSource">'+(tip?'<div>'+tip+' '+layers+'</div>':'')+source+button('topic:'+mapZones[layout.zone][2],tr('Terrain rules','地形规则'),'text')+'</div>'
}
function mapPicker(layout){
 return '<div class="mapPick">'+fieldSelect('mapZone',tr('Killzone','杀戮区'),mapZones.map((z,i)=>[i,loc(z)]),layout.zone)+
 fieldSelect('mapNumber',tr('Mission map','任务地图'),[1,2,3,4,5,6].map(i=>[i,i]),layout.number)+'</div>'
}
function mapName(layout){return loc(mapZones[layout.zone])+' · '+layout.number}
function mapsDialog(locked=false){
 const legacy=locked&&mapState.zone&&!mapState.edition?'<div class="briefNote">'+tr('This game started on a practice layout. The diagram shows its 2026 replacement. Keep your original tabletop setup.','本局从旧练习图开始。此处展示替换后的 2026 布局，请保留原有桌面摆位。')+'</div>':''
 popup(locked?mapName(mapState)+' · '+tr('Your zone ','我方区域 ')+battles[team.slug].flow.homeZone:tr('Deployment maps','部署地图'),'<section class="briefBody">'+legacy+(locked?'':mapPicker(mapState))+'<div class="boardHost">'+diagramBoard(mapState)+'</div></section>','briefing maps')
}
function boardAction(cmd,i){
 const pan=$('.mapPan'),left=pan.scrollLeft,top=pan.scrollTop
 if(cmd==='piece'){mapUI.selected=+i;if(mapGeometry(activeLayout()).pieces[+i][0]!=='O')mapUI.hide=false}
 else mapUI[cmd]=!mapUI[cmd]
 if(cmd==='hide')mapUI.selected=-1
 $('.boardHost').innerHTML=diagramBoard(activeLayout())
 $('.mapPan').scrollTo(left,top)
 if(cmd==='piece'){
  const item=$('.boardHost [aria-pressed="true"]')
  if(mapUI.keyboard)item?.focus({preventScroll:true})
  if(mapUI.zoom&&item){
   const viewport=$('.mapPan'),b=item.getBoundingClientRect(),v=viewport.getBoundingClientRect()
   if(b.left<v.left||b.right>v.right)viewport.scrollLeft+=b.left+b.width/2-v.left-v.width/2
  }
 }
}
document.addEventListener('keydown',e=>{
 if(e.target.matches('.mapBoard [role="button"]')&&['Enter',' '].includes(e.key)){e.preventDefault();mapUI.keyboard=true;e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));mapUI.keyboard=false}
})


