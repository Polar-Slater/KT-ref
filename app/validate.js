// Validate the pre-battle selection, before initiative, scouting or other in-game effects.
// An operative instance is {i: profile index, k: option index, from?: requisition source}.
function inspectRoster(d,roster,equipment,l=0){
 const s=d.slug, cfg=selection[s], errors=[], notes=[]
 const say=(a,b)=>l?b:a
 const issue=(a,b)=>errors.push(say(a,b))
 const upper=(value,max,en,zh)=>{if(value>max)issue(en+' · '+value+' / '+max+' max',zh+' · '+value+' / 上限 '+max)}
 const exact=(value,target,en,zh)=>{if(value!==target)issue(en+' · '+value+' / '+target+' required',zh+' · '+value+' / 需要 '+target)}
 const rows=roster.rows.filter(r=>{
  const source=r.from||s
  if((r.from&&(s!==ia||!canRequisition(r.from,r.i)))||
     !Number.isInteger(r.i)||!get(source)?.ops[r.i]||selection[source].exclude?.includes(r.i)){
   issue('Ineligible operative','不符合编成要求的特工');return false
  }
  if(!Number.isInteger(r.k)||r.k<0||r.k>=(layouts[source][r.i]?.length||1)){
   issue('Invalid weapon combination · '+get(source).ops[r.i].name[0],'无效武器配置 · '+get(source).ops[r.i].name[1]);return false
  }
  return true
 })
 const main=rows.filter(r=>!r.from),count=(...ids)=>main.filter(r=>ids.includes(r.i)).length
 const pick=(i,k)=>main.filter(r=>r.i===i&&r.k===k).length
 const name=(i,lang)=>d.ops[i].name[lang]
 const groups=new Set(rows.map(r=>r.from||s))
 for(const group of groups){
  const here=rows.filter(r=>(r.from||s)===group),source=get(group),def=selection[group]
  const amount=i=>here.filter(r=>r.i===i).length
  const guest=group!==s
  source.ops.forEach((o,i)=>{
   let max=def.cap?.[i]??(def.repeat.includes(i)?Infinity:1)
   if(guest&&group==='exaction-squad')max=i===9?2:i===10?5:1
   if(guest&&group==='imperial-navy-breachers'&&i===7)max=1
   upper(amount(i),max,...o.name)
   if(def.distinct?.includes(i)){
    const opts=here.filter(r=>r.i===i).map(r=>r.k)
    if(new Set(opts).size<opts.length)issue(o.name[0]+' · choose different weapons',o.name[1]+' · 武器选项不得重复')
   }
  })
  if(group==='imperial-navy-breachers'){
   for(const [i,j] of [[3,9],[5,10]])if(amount(i)&&!amount(j))
    issue(source.ops[i].name[0]+' requires '+source.ops[j].name[0],source.ops[i].name[1]+' 需要 '+source.ops[j].name[1])
  }
  if(group==='kasrkin'||(guest&&group==='death-korps'))upper(amount(3)+amount(group==='kasrkin'?5:6),guest?(group==='kasrkin'?2:3):4,'Gunners + sharpshooters / snipers','炮手与狙击手合计')
 }
 if(cfg.leaders.length)exact(count(...cfg.leaders),1,cfg.leaders.map(i=>name(i,0)).join(' / '),cfg.leaders.map(i=>name(i,1)).join(' / '))
 for(const i of cfg.must||[])exact(count(i),1,name(i,0),name(i,1))
 for(const [i,n] of Object.entries(cfg.exact||{}))exact(count(+i),n,name(i,0),name(i,1))
 const free=roster.ploys||[]
 const ploys=d.rules.filter(r=>[2,3].includes(r.kind)&&r.start==null).map(r=>r.name[0])
 if(free.some(x=>!ploys.includes(x))||new Set(free).size!==free.length)issue('Choose distinct team ploys','请选择不同的小队计谋')
 upper(free.length,cfg.free||0,'Free ploys','免费计谋')
 let used=rows.reduce((sum,r)=>sum+cost(r.from||s,r.i),0),target=cfg.total
 if(s==='death-korps'||s==='brood-brothers')used+=free.length
 switch(s){
  case 'angels-of-death':
   if(roster.tactics?.length!==2||roster.tactics.some(n=>!tactics[n]))issue('Choose primary and secondary Chapter Tactics','请选择主要与次要战团战术')
   break
  case 'battleclade':
   upper(pick(3,1),1,'Meltagun','热熔枪')
   upper(pick(3,0),3,'Incendine igniters','怒焰点火器');break
  case 'blooded':
   upper(count(7,9),3,'Gunners + sharpshooter','炮手与神射手')
   upper(pick(0,6)+pick(7,3),1,'Plasma weapons','等离子武器');break
  case 'brood-brothers':
   upper(main.filter(r=>r.i>0&&r.i<=10&&r.i!==8).length,9,'Specialists outside the Broodcoven','族群议会以外的专家')
   upper(count(2,7),3,'Gunners + sniper','炮手与狙击手')
   upper(count(11,12,14),1,'Broodcoven','族群议会')
   if(![0,2].includes(count(13)))issue('Psychic Familiars must come as a single pair','灵能魔宠须成对选择，至多一对')
   upper(2*count(11,14)+3*count(12)+count(13)/2+free.length,3,'Broodcoven + familiars + free ploys','族群议会、魔宠及免费计谋合计');break
  case 'canoptek-circle':upper(pick(4,1),1,'Transdimensional isolator','跨维隔振器');break
  case 'corsair-voidscarred':upper(pick(2,0)+pick(3,1),1,'Blaster + wraithcannon','爆裂炮与幽冥炮');break
  case 'death-korps':
   if(count(8)+free.length<4)issue('Four Trooper slots are required. Each can be replaced with a free ploy.','需要四个列兵名额，每个名额可换取一项免费计谋。');break
  case 'deathwatch':upper(count(3,4,9),1,'Gravis veterans','重装老兵');break
  case 'elucidian-starstriders':exact(pick(6,1),1,'Voidsman with rotor cannon','携带转轮炮的虚空船员');break
  case 'gellerpox-infected':{
   const packs=equipment.filter(k=>k==='MUTOID VERMIN').length
   exact(pick(4,0),1,'Mutant with heavy axe','携带重斧的变种人')
   exact(count(6,7,8),4*packs,'Vermin from equipment','装备带来的变异害虫')
   break
  }
  case 'hand-of-the-archon':upper(pick(8,0)+pick(6,0)+pick(7,0),2,'Darklight weapons','暗光武器');break
  case 'hunter-clade':
   upper(count(0,1,4,5),5,'Sicarians','斯卡里安')
   upper(count(4,5,7,11),7,'Sicarian Warriors + Gunners','斯卡里安战士与炮手')
   upper(count(6,10),1,'Diktat','通讯兵')
   upper(count(8,12),1,'Surveyor','侦测员')
   for(let k=0;k<3;k++)upper(pick(7,k)+pick(11,k),1,...[0,1].map(l=>d.ops[7].wp[l][[0,1,3][k]][0].split(/[（(]/)[0]))
   break
  case 'inquisitorial-agents':{
   const allies=rows.filter(r=>requisition(r)>=0),pool=new Set(allies.map(requisition))
   if(pool.size>1)issue('Use one requisition group only','只能征用同一组的特工')
   if(allies.length){
    const n=pool.has(0)?6:5
    target=7+n
    exact(rows.length-allies.length,7,'Core agents including Interrogator and Tome-Skull','核心特工（含审讯官和典籍之颅）')
    exact(allies.reduce((a,r)=>a+cost(r.from||s,r.i),0),n,'Requisition selections','征用名额')
    upper(count(10),1,'Gun Servitor with requisitions','有征用特工时的枪炮奴工')
   }
   // Count weapons, not their alternative profiles. Each eligible requisition
   // datacard carries at most one Piercing weapon. Piercing Crits is excluded.
   const piercing=rows.map(r=>{
    const src=get(r.from||s)
    return Math.max(0,...weaponRows(src,r.i,r.k,0).map(j=>Number(src.ops[r.i].wp[0][j][4].match(/Piercing (\d+)/)?.[1]||0)))
   })
   upper(piercing.filter(n=>n===2).length,1,'Piercing 2','穿刺 2')
   upper(piercing.filter(Boolean).length,3,'Piercing weapons','穿刺武器')
   break
  }
  case 'legionaries':
   if(main.some(r=>!marks[r.trait]||r.i===3&&r.trait===1))issue('Select a mark for each operative. The Balefire Acolyte cannot take Khorne.','每名特工须选择混沌印记。恶火侍僧不能选择恐虐。');break
  case 'murderwing':upper(main.filter(r=>r.i===0&&[3,4,5].includes(r.k)||r.i===1&&r.k>=2||r.i===5&&r.k===1||r.i===7&&r.k>0).length,2,'Plasma pistols, plasma gun and meltagun','等离子手枪、等离子枪和热熔枪');break
  case 'ratlings':
   upper(count(2,3),3,'Bullgryn + Ogryn','蛮牛欧格林与欧格林')
   exact(free.length,Math.max(0,3-count(2,3)),'Free ploys (FAQ p. 11, still take 11 models)','免费计谋（第 11 页问答，仍需 11 名特工）');break
  case 'sanctifiers':
   upper(pick(7,0)+pick(7,1),1,'Flamer Missionary','火焰喷射器传教士')
   upper(pick(7,2)+pick(7,3),1,'Melta / plasma Missionary','热熔或等离子传教士')
   upper(pick(7,0)+pick(7,3),1,'Brazier of holy fire','圣火火盆');break
  case 'void-dancer-troupe':
   upper(main.filter(r=>[0,2,3].includes(r.i)&&weaponRows(d,r.i,r.k,0).includes(1)).length,1,'Neuro disruptor','神经破坏枪')
   upper(main.filter(r=>[0,2].includes(r.i)&&weaponRows(d,r.i,r.k,0).includes(0)).length,1,'Fusion pistol','融合手枪');break
  case 'warpcoven':{
   const sorcs=main.filter(r=>r.i<3)
   if(!sorcs.length)issue('Select at least one Sorcerer','至少选择一名巫师')
   if(sorcs.some(r=>!boons[r.trait])||new Set(sorcs.map(r=>r.trait)).size!==sorcs.length)issue('Each Sorcerer needs a different boon','每名巫师须选择不同的奸奇恩惠')
   upper(sorcs.filter(r=>r.k===2).length,1,'Warpflame pistol','亚空间炽焰手枪');break
  }
  case 'wyrmblade':upper(count(1,2,6,7),2,'Cult Agents','教派特工');break
  case 'xv26-stealth-battlesuits':upper(main.filter(r=>r.i<6&&r.k===1).length,2,'Fusion blasters','融合炮');break
  case 'exodite-dragon-masters':
   for(const r of main){
    const ids=r.upgrades||[]
    if(ids.length>2||new Set(ids).size!==ids.length||ids.some(j=>!upgradeIds(d,r.i).includes(j)))issue('Choose up to two different matching upgrades for each rider','每名骑手最多选择两项不同且对应的升级')
   }break
 }
 exact(used,target,'Selection slots','编成名额')
 const items=itemList(d)
 if(equipment.includes('ADDITIONAL UTILITY GRENADES')&&equipment.includes('u6'))
  issue('Choose either Additional Utility Grenades or universal Utility Grenades','额外功能型手雷与通用功能型手雷只能选择其一')
 if(equipment.includes('EXPLOSIVE TRAPS')&&equipment.includes('u3'))
  issue('Explosive Traps already supplies two mines. Remove the universal Mines option.','爆炸陷阱已提供两枚地雷，请移除通用地雷。')
 if(equipment.includes('PSYK-OUT GRENADES')&&equipment.includes('u6')&&roster.variants?.u6)
  issue('With Psyk-out Grenades, choose two smoke grenades for Utility Grenades','携带反灵能手雷时，通用功能型手雷只能选择两枚烟雾手雷')
 for(const key of new Set(equipment)){
  const item=items.find(o=>o.key===key)
  if(!item){issue('Equipment not available to this team','此小队不能使用该装备');continue}
  upper(equipment.filter(k=>k===key).length,1,...item.name)
  if(gearVariants[key]&&!gearVariants[key][roster.variants?.[key]??0])issue('Invalid equipment variant','无效装备选项')
 }
 const extra=s==='hearthkyn-salvagers'&&count(9)||s==='deathwatch'&&count(0)||s==='ratlings'&&count(0)||s==='elucidian-starstriders'&&roster.consideration||s==='spectre-squad'&&count(3)
 const limit=extra?5:4
 upper(equipment.length,limit,'Equipment options','装备选项')
 if(s==='spectre-squad'&&extra&&equipment.length>4&&!equipment.some(k=>['u0','u1','u4','heavy','u5','u9'].includes(k)))issue('The Guide’s extra pick must be Ammo Cache or equipment terrain','向导的额外装备必须为弹药储备或装备地形')
 return {used,target,limit,errors,notes,ok:!errors.length}
}
