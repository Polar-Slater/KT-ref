// Original schematic data. Open tables use a 30 x 22 inch plane. The compact
// survey coordinates below use 12 divisions per inch; 0,0 is the top left.
// Closed boards use tile intersections. No source artwork is required.
const aoZones={
 v:['Volkus','沃库斯'],b:['Bheta-Decima','贝赫塔-狄希玛'],g:['Gallowdark','加洛暗域'],
 o:['Open terrain','通用地形'],t:['Tomb World','墓穴世界'],x:['Octarius','奥克塔琉斯']
}
const aoSeries=y=>y===2024?'vbgo':'vbtgox'
const aoBoardId=(z,n)=>10*(Object.keys(aoZones).indexOf(z)+1)+n
const aoZone=id=>Object.keys(aoZones)[Math.floor(id/10)-1]
const aoBoardName=id=>loc(aoZones[aoZone(id)])+' · '+id%10
const aoMaps=y=>[...aoSeries(y)].flatMap(z=>Array.from({length:6},(_,i)=>{
 const id=aoBoardId(z,i+1)
 return [id,aoBoardName(id)]
}))
// Points, then terrain. Volkus lists A through N in order. Angles are clockwise.
const aoOpen=[
 [62,166,180,132,298,98],[86,132,213,178,284,86],[98,86,98,178,262,132],
 [146,219,180,132,214,45],[134,50,180,214,226,132],[134,202,180,62,226,202]
]
const aoV24=[
 [135,83,180,196,225,111, 241,97,180,109,85,180,155,208,0,266,208,90,56,209,90,117,215,90,245,188,90,180,162,0,237,36,0,176,14,90,220,253,90,76,61,90,276,79,90,147,55,90],
 [147,218,180,132,214,46, 179,133,90,312,191,-90,46,195,0,47,61,90,302,62,-90,133,30,-90,162,247,90,189,41,90,212,218,0,248,107,90,113,133,90,335,159,0,160,97,0,341,231,0],
 [119,45,180,132,225,218, 275,97,180,84,179,90,143,61,0,265,196,90,175,154,180,64,53,-90,198,222,90,132,15,90,268,37,0,231,186,90,139,251,90,60,213,0,311,78,90,54,143,0],
 [82,100,170,132,277,166, 289,144,-90,71,132,180,182,59,0,190,208,180,76,212,-90,303,45,90,78,42,0,195,132,0,39,108,90,321,225,0,346,132,0,203,178,90,306,181,0,110,102,90],
 [70,100,180,132,289,166, 85,72,0,287,180,-90,254,59,180,167,207,180,58,211,180,309,94,180,54,163,0,155,132,0,191,182,0,111,162,0,180,78,0,315,147,0,51,89,90,318,220,0],
 [83,132,190,166,300,100, 275,191,180,97,132,90,219,60,180,287,110,180,122,211,180,75,44,180,319,42,0,196,149,0,216,100,90,67,95,0,322,92,0,72,166,0,311,174,90,10,132,0]
]
const aoV25=[
 [142,142,180,72,219,219, 157,60,180,84,180,180,263,75,180,203,192,-90,270,178,90,63,56,-90,78,175,90,235,115,90,180,132,0,232,226,90,164,61,90,50,157,90,193,40,90,121,150,90],
 [135,57,180,207,225,111, 239,168,180,120,72,180,99,201,-90,265,72,90,138,183,90,226,68,90,126,75,90,282,246,90,192,60,0,180,249,90,196,13,90,84,48,90,275,149,90,157,43,90],
 [133,39,180,132,229,218, 253,73,90,119,191,0,156,84,0,241,217,180,271,178,90,82,75,90,114,90,90,222,160,90,120,195,90,149,15,90,242,199,0,154,216,90,233,36,0,75,222,90],
 [87,111,180,153,291,132, 72,84,90,204,144,90,86,201,0,301,59,0,171,54,0,297,219,0,198,222,0,196,137,0,288,100,90,50,164,0,312,149,0,179,178,0,54,48,0,173,106,0],
 [63,166,180,132,302,99, 204,216,90,132,48,180,61,157,180,301,120,180,279,54,0,304,219,0,90,222,0,154,138,0,216,110,90,36,39,0,37,159,0,96,22,90,186,177,0,169,15,90],
 [86,178,180,132,286,98, 72,156,0,288,180,-90,164,136,180,289,59,0,93,54,0,125,234,0,258,90,0,184,42,0,155,154,90,36,223,0,75,161,0,315,147,0,36,175,90,320,219,0]
]
// Gantries use their bounding boxes. The furnace is a centre point.
const aoB24=[
 [[170,11,180,156,190,253],180,156,'C72,36,102,150 A166,36,196,66 B166,66,196,122 A258,36,288,66 B218,66,248,123 C258,115,288,228 B72,200,129,228 B150,200,207,228'],
 [[130,132,209,65,180,213],180,213,'C72,54,102,168 C258,54,288,168 B123,109,180,138 B123,138,180,167 B180,36,237,65 B180,65,237,94 A106,199,136,228 A224,199,254,228'],
 [[194,49,180,131,166,216],180,131,'B48,36,78,94 B48,171,78,228 C105,67,135,180 A135,67,165,96 B222,36,279,65 B222,88,252,145 C280,88,310,201'],
 [[90,150,212,112,282,132],90,136,'A48,36,78,66 C135,36,165,150 B231,36,288,65 A18,121,48,151 B77,172,107,228 B255,104,312,133 B255,133,312,162 C198,198,312,228'],
 [[116,132,187,153,324,109],116,132,'B72,36,130,66 B180,36,210,92 C258,36,288,150 A42,117,72,146 B158,117,215,146 B158,146,215,175 A72,198,102,228 C174,198,288,228'],
 [[38,99,180,132,322,166],180,132,'B72,36,102,92 B166,36,196,92 C228,36,258,149 C72,116,102,228 A102,116,132,146 A258,121,288,150 B166,172,196,228 B231,199,288,228']
]
const aoB25=[
 [[156,48,204,144,180,200],180,200,'C72,36,102,150 B137,36,194,66 A164,66,194,96 A210,90,240,120 C258,36,288,150 B168,132,225,162 B72,186,129,216 B231,186,288,216'],
 [[166,220,180,132,195,46],180,132,'C48,72,78,186 B102,36,132,93 B152,60,209,90 A228,36,258,66 B282,36,312,93 A96,198,126,228 C144,174,258,204 B282,171,312,228'],
 [[165,45,180,132,195,219],180,132,'B48,36,78,93 A126,36,156,66 A204,36,234,66 C48,114,78,228 B78,114,135,144 B225,114,282,144 C282,114,312,228 B204,171,234,228'],
 [[33,154,246,132,327,111],246,132,'B72,36,129,66 A99,66,129,96 B231,36,261,93 C24,117,138,147 C174,114,204,228 A288,117,318,147 B72,171,102,228 B231,171,261,228'],
 [[90,132,180,156,334,111],90,132,'B74,36,104,93 B204,36,234,93 C282,36,312,150 A18,117,48,147 B132,117,189,147 A228,132,258,162 B74,171,104,228 C198,198,312,228'],
 [[51,156,201,132,310,111],80,132,'B72,36,129,66 C174,36,288,66 A123,87,153,117 B123,117,153,174 A186,102,216,132 C186,132,300,162 B72,198,129,228 B231,198,288,228']
]
const aoOct=[
 [102,153,180,127,264,108, 68,69,90,289,182,-90,245,68,-90,122,185,90,173,102,0,52,196,90,222,161,90,189,123,90,300,67,90,168,40,90,194,212,0],
 [124,206,181,75,238,206, 122,179,32,244,178,-59,276,64,-120,77,56,118,199,112,180,50,196,90,308,224,90,180,230,90,168,150,-55,178,32,80,296,39,0],
 [135,179,180,59,226,153, 72,79,50,146,212,-30,278,65,60,185,110,-90,285,212,180,213,82,90,126,33,90,48,207,90,286,137,0,225,216,90,121,137,0],
 [82,166,180,132,279,98, 80,64,-130,164,107,154,275,108,-130,100,183,35,196,224,180,65,224,0,319,36,0,325,224,0,174,53,0,23,122,0,112,226,0],
 [64,132,215,100,314,160, 64,219,180,64,44,180,230,146,90,172,127,0,320,144,0,295,36,0,177,39,0,30,130,0,293,219,0,180,164,0,172,220,0],
 [98,178,171,86,275,132, 98,52,0,287,205,180,76,173,41,209,123,25,305,37,0,64,225,0,320,132,0,58,94,0,210,46,0,185,220,0,121,119,0]
]
// Each wall is a piece code, column, row, direction, optional door side and half.
const aoG=[
 [[1.5,2,4,3,6,4],'A201h A321hd0 B241hu B131v B332vr B233vr B134v A451vl1 A353vl0 B303hu A213h A453hd1 B335hd A145h B365hd'],
 [[1.5,3,4,4,5.5,2],'B301hu A211h B131v B332vr A333vl0 A341vr1 A141h B361hd A133h A453hu0 B205hd A215h B335hd B145h A455hu0'],
 [[1,4,3.5,2,6,3],'A121v A321hu1 A241h B361hd B251vr B143h B153v B233hd A403hu0 A323vl0 A233v B354vr B155h B365hu A405hu0 B325hd'],
 [[4,1,3.5,3,3,5],'B320vr B121v A460vr0 A112h B332hu A242h B212vl B113v A352vl0 A114h B334hd B344hu B154h B214v B215vr A344vr1 A464vr0'],
 [[3,1,3.5,3,4,5],'B320vr B221vl A340vl0 A112h B332hd A242h A412vl1 A462vr0 B123h B143h A114h B334hu A244h A324vr1 B264vr B365vl'],
 [[3,1,4,3,3.5,5],'A111v A420vr0 A440vr0 A161v B222hd B332hd B242hd A332vr1 A352vr1 A214h B334hd A244h B124v B325vl B164v B365vr']
]
const aoT=[
 [[2.5,.5,4.5,1.5,3.5,4],'B430v A331vr0 A140vr0 B242vr A361vr1 A163vr0 B365vr B413h B323hd B153h A433hd1 A225h+ B113v A414vr0',
 [['T',3.5,2.5],['T',3.5,5.55],['C1',1.3,1.6,90],['C2',5,4,90],['C3',5,0],['C4',2,4],['C5',2.2,1.2],['X',6,1]]],
 [[3,.5,3.5,3,4,5.5],'B220vl B340vl B111h A321hd1 A311vl0 B232vl A142vl1 B162v A413hd1 A233v A243h A463vl1 A335hd1 B455h B335vr',
 [['T',2.5,2],['T',4.5,3.5],['C1',1.3,5,90],['C2',5,2,90],['C3',1.8,2],['C4',5.8,1],['C5',4,5.75],['X',3,2],['X',6,2]]],
 [[4.3,1,3.5,3,2.7,5],'A320vl1 B131h A360vr0 B112h B222hu A232h B352hd A412vr0 A152vl1 A224h B314hd B244hu A114vl1 B435h A454vl1',
 [['T',2.5,1],['T',4.5,5],['C1',5,1,90],['C2',2,3],['C3',1.25,.75],['C4',6,5],['C5',2.15,5],['X',3,1],['X',4,1]]],
 [[1.4,2,3.5,3,5.6,4],'B301hd B111h B421h A331hd0 A421vr0 A251v A103hu0 B223hu B243hu A153hu1 A223v A453vl1 B305h B115h A125hd1 B445h',
 [['T',1.5,3.5],['T',5.5,2.5],['C1',6.3,1.6,90],['C2',6,4],['C3',4.2,2],['C4',1,2],['C5',2.8,4],['X',3,3],['X',4,3]]],
 [[1.5,2,3.85,3,6,4],'A111hu0 B331vr A332hd0 A352hd1 A403hd1 A223v A232v B152v B453h B253vl B154v B334vl B335hd B445h A155hu0 A405hu0',
 [['T',.5,3.5],['T',5.5,2.5],['C1',2,2],['C2',4,4],['C3',5,1],['C4',1,4],['C5',4.25,3],['X',1,1]]],
 [[.65,3,5,2,4,4],'B301hd A211h A131hd1 A451hd1 A131vr0 B412v B233hu B443h B153h A353vr0 A104hu1 B233vl B334vl A235h A355hu1',
 [['T',2,2.5],['T',5.5,4.5],['C1',6.8,4],['C2',.4,2.8],['C3',6,2],['C4',4,2],['C5',4.35,4],['X',6,3]]]
]
function aoGeometry(year,id){
 const zone=aoZone(id),num=id%10,j=num-1,closed='gt'.includes(zone),w=closed?25.5:30
 const side=(num<=3)!==('og'.includes(zone)),depth=closed?4:side?(zone==='x'||zone==='b'&&year===2024&&num===3?4:6):3
 const pieces=[]
 const add=(label,name,x,y,art,r=0,dx=0,dy=0)=>pieces.push({label,name,x,y,art,r,dx,dy})
 const box=(w,h,c='#425b69')=>'<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx=".12" stroke="#abc3c9" stroke-width=".11" fill="'+c+'"/>'
 let obj
 if(closed){
  const [points,walls,features=[]]=(zone==='g'?aoG:aoT)[j]
  obj=points.map(x=>.5+x*3.5)
  for(const code of walls.split(' ')){
   const key=code.slice(0,2),v=code[4]==='v',half=key[0]==='A'?1:.5
   const x=+code[2]+(v?0:half)+(code.endsWith('+')?.5:0),y=+code[3]+(v?half:0)
   const hatch='udlr'.includes(code[5]||'-')
   let art=boardPiece(key,code,'#ccd'),name=loc(fieldPieces[key])
   if(zone==='g'){
    const off=half===1?(code[6]==='0'?-1.75:1.75):0
    const edge='ur'.includes(code[5])?-.56:.56
    art=box(7*half,.38,'#9ab8c7')+[-1,1].map(s=>'<g transform="translate('+s*half*3.5+' 0)">'+box(.72,.72)+'</g>').join('')+(hatch?'<g transform="translate('+off+' '+edge+')">'+box(1.65,.32,'#ffd779')+'</g>':'')
    name=(half===1?tr('Long wall','长墙'):tr('Short wall','短墙'))+(hatch?tr(' · hatchway',' · 舱门'):'')
   }
   add(key,name,.5+x*3.5,.5+y*3.5,art,v?90:0,v?(code[5]==='r'?-.72:.72):0,v?0:code[5]==='d'?-.72:.72)
  }
  for(const [key,x,y,r] of features)add(key,loc(fieldPieces[key]),.5+x*3.5,.5+y*3.5,boardPiece(key,'','#b2cbd7'),r)
 }else if(zone==='b'){
  const [points,x,y,bridges]=(year===2024?aoB24:aoB25)[j]
  obj=points.map(a=>a/12)
  for(const s of bridges.split(' ')){
   const [l,t,r,b]=s.slice(1).split(',').map(Number)
   add(s[0],mpText({A:'Short gantry|短栈桥',B:'Medium gantry|中栈桥',C:'Long gantry|长栈桥'}[s[0]]),(l+r)/24,(t+b)/24,box((r-l)/12,(b-t)/12))
  }
  add('D',tr('Furnace','熔炉'),x/12,y/12,'<circle r="3.48" fill="#476775" stroke="#cae1ec" stroke-width=".14"/><circle r="2" fill="#273f4a"/>',0,0,-2.65)
 }else{
  const d=(zone==='v'?(year===2024?aoV24:aoV25):zone==='x'?aoOct:aoOpen)[j]
  obj=d.slice(0,6).map(a=>a/12)
  const keys=zone==='v'?'ABCDEFGHIJKLMN':zone==='x'?'AABBCDEFGHI':''
  for(const [i,k] of Array.from(keys).entries()){
   let [x,y,r]=d.slice(i*3+6,i*3+9)
   const a=r*Math.PI/180
   if(zone==='v'){
    const type='v'+(k==='G'?'h':k.toLowerCase()),off={A:[2,.4],B:[0,-2.28],C:[-.38,.42],D:[.84,-.35],E:[-2,-.72],F:[-1.55,.12]}[k]||[0,0]
    const [u,v]=off
    add(k,loc(fieldPieces[type]),x/12,y/12,boardPiece(type,'','#b7cfd6'),r,u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a))
   }else{
    const [u,v]=({A:[6.4,3.4],B:[6.8,3.1],C:[4,3],D:[6.6,.55],E:[4.8,.55],F:[5.5,.55],G:[5,3.3],H:[4,3.15],I:[2.6,2.5]})[k]
    const art=box(u,v)+('AB'.includes(k)?'<path d="M-3 -1.55H3" stroke="#ecf1da" stroke-width=".24" stroke-dasharray="1.75 .25"/>' :'')
    add(k,'ABC'.includes(k)?(k==='C'?tr('Oil pump','油泵'):tr('Ramshackle wall','简易墙')):'DEF'.includes(k)?tr('Barricade','路障'):tr('Scrap pile','废料堆'),x/12,y/12,art,r)
   }
  }
 }
 for(let i=0;i<3;i++)add(String(i+1),tr('Objective','目标标识'),obj[i*2],obj[i*2+1],boardPiece('O'))
 return {zone,num,w,closed,side,depth,pieces,year}
}
function aoSvg(board,flip=false,layer=0){
 const {w,closed,side,depth,pieces,zone,num}=board
 const unit=closed?3.5:1
 const rect=(x,y,width,height,c)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+c+'"/>'
 const label=(x,y,t,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" stroke="#0e1921" fill="#fff" stroke-width=".2" font-size="'+s+'" font-weight="700" paint-order="stroke" transform="rotate('+(flip?180:0)+' '+x+' '+y+')">'+t+'</text>'
 const first=(board.year===2024&&(zone==='v'||zone==='b'&&!side))||(zone==='o'&&num>3)||(zone==='t'&&side)||(zone==='g'&&!side)
 let svg='<svg class="aoBoard" viewBox="0 0 '+w+' 22" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="aoGrid" patternUnits="userSpaceOnUse" x="'+(closed?.5:0)+'" y="'+(closed?.5:0)+'" width="'+unit+'" height="'+unit+'"><path d="M0 '+unit+'V0H'+unit+'" stroke="#acccdf" stroke-opacity=".34" stroke-width=".09" fill="none"/></pattern></defs>'
 for(const i of [0,1]){
  const a=first?!i:!!i,c=a?'#813d23':'#13536d'
  svg+=side?rect(i*w/2,0,w/2,22,a?'#342622':'#182b36')+rect(i*(w-depth),0,depth,22,c):rect(0,i*11,w,11,a?'#342622':'#182b36')+rect(0,i*(22-depth),w,depth,c)
  svg+=label(side?1.15+i*(w-2.3):w/2,side?11:1.2+i*19.6,a?'A':'B',1)
 }
 if(zone==='b'&&layer!==2){
  // Board faces alternate between a river with an island and split channels.
  const x=(board.year===2024?[0,6,6,4,4,6,6]:[0,6,4,4,6,4,6])[num],mw=w-2*x
  const mask='<circle cx="15" cy="11" r="4" fill="black"/>'
  const channel=board.year===2024?[3,4].includes(num):[3,4,5].includes(num)
  const island=channel||(board.year===2024?num===5:num===2)
  svg+='<defs><mask id="aoWater">'+rect(0,0,w,22,'white')+(island?mask:'')+(channel?rect(13,3,4,16,'black'):'')+'</mask></defs><g mask="url(#aoWater)" opacity=".66">'+rect(x,3,mw,16,'#206491')+'</g>'
 }
 svg+=rect(0,0,w,22,'url(#aoGrid)')+'<path d="'+(side?'M'+w/2+' 0V22':'M0 11H'+w)+'" stroke="#f4dba8" stroke-width=".12" stroke-dasharray=".4 .35"/>'
 for(const [i,p] of pieces.entries()){
  const objective=i>=pieces.length-3
  if(layer===2&&!objective)continue
  const desc=esc(p.label+' · '+p.name)
  svg+='<g data-ao="'+i+'" tabindex="0" role="button" aria-label="'+desc+'" transform="translate('+p.x+' '+p.y+')"><title>'+desc+'</title><g transform="rotate('+p.r+')">'+p.art+'</g>'+((!layer||objective)?label(p.dx,p.dy,p.label,objective?1:closed?.67:.8):'')+'</g>'
 }
 return svg+'</svg>'
}
function aoMapCaption(b){
 const zone=b.zone
 return (b.closed?tr('Tile grid · yellow hatchways','板块网格 · 黄色为舱门')+(zone==='t'?tr(' · orange breach points · T teleporters',' · 橙色破墙点 · T 传送台'):''):tr('1″ grid · drop zones ','1″ 网格 · 降落区深度 ')+b.depth+'″')+
 (zone==='b'?tr(' · Confirm hazardous water on the physical board.',' · 请在实体板上确认危险水域。'):'')+
 (zone==='b'&&b.year===2025&&b.num===5?tr(' · Corrected layout',' · 已修正布局'):'')+
 (zone==='x'?tr(' · Tournament Companion',' · 锦标赛手册'):'')+
 ('go'.includes(zone)?tr(' · Shared layout',' · 两季共用'):'')
}
