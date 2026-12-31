// Each scenario points to the page of its rules and its deployment plate(s).
// The IDs match the fixed English slug order in tools/mission_pages.py.
const mpPair=t=>t.split('|')
const mpText=t=>loc(mpPair(t))
const mpLabels=[
 'Ctesiphus Expedition|泰希斐斯探索','Killzone: Tomb World|杀戮区：墓穴世界','Tomb World|墓穴世界任务包','Blood and Zeal|炽血与虔诚','Joint Ops: Terror on Devlan|协作行动：德维兰上的惧物','Killzone: Armageddon|杀戮区：哈米吉多顿','Lieutenant Titus|泰图斯副官','Joint Ops: Shadowhunt|协作行动：幽影狩猎','Mission Packs Update Log|任务包更新日志','Typhon|提丰','The Great Gun Fires|巨炮开火','Ambull|蚁牛','The Archivist|归档者','Killzone: Tomb World Update Log|墓穴世界杀戮区更新日志','Deadly Sniper|致命狙击手','Volkus Compound|沃库斯围堡'
]
const mpBook=i=>i>=2024?tr('Approved Ops ','认证行动 ')+i:mpText(mpLabels[i])
const mpKinds={joint:'Joint Ops|协作行动',versus:'Adversary Ops|对抗行动',extra:'Mission modifier|任务附加规则',campaign:'Campaign|战役',zone:'Killzone|杀戮区',log:'Errata|勘误',duel:'Head-to-head|双人对战',season:'Approved Ops|认证行动'}
const mpRows={}
function mpRow(i,name,p,map,key,kind='joint',end=0){
 ;(mpRows[i]??=[]).push({name,p,map,key,kind,end})
}
mpRow(0,'Solo or cooperative expedition|单人或合作探索',3,[17,18,19,20,21],'campaign','campaign')
mpRow(0,'Rival expeditions · two players|竞争探索 · 双人战役',3,[17,18,19,20,21],'campaign','duel')
;['Shifting Labyrinth|变幻迷宫','Demolition Protocol|爆破协议','Recover Transponder|回收应答器','Destroy Sarcophagus|摧毁石棺','Scout Sub-crypt|侦察地下墓室','Regroup|重新集结'].forEach((name,j)=>mpRow(2,name,9+j,[17,18,19],['half','breach','carrier','destroy','scout','group'][j]))
mpRow(2,'Tomb World · Adversary Ops|墓穴世界 · 对抗行动',15,[17,18],'overlay','extra',4)
mpRow(3,'Shrine statue & card decks|圣像与卡组',1,[],'blood','extra',4)
;['The Hunt Begins|开始狩猎','On the Trail|追踪线索','Know Your Foe|知己知彼','Lair of the Beast|野兽巢穴','Flushed Out|逼出巢穴','The Hunters Hunted|猎人成为猎物','Execution|处决','Fire from the Skies|天降火雨','Last Stand|背水一战'].forEach((name,j)=>mpRow(4,name,11+j*2,[12+j*2],['third','tunnels','scan','lair','regen','secure','execute','beacon','survive'][j]))
mpRow(6,'Tyranid Hunt|猎杀泰伦虫族',6,[6],'purge')
;['Find the Source|寻找源头','The Sarcophagus|石棺','Rising Doom|厄运降临','Into the Depths|深入地下','Unlock the Vault|解锁宝库','Awakening|觉醒'].forEach((name,j)=>{
 const p=14+j*2+(j>2?2:0)
 mpRow(7,name,p,[p+1],['source','integrity','third','depths','vault','awaken'][j],j<3?'joint':'versus')
})
;['Delve the Xenosprawl|深入异形巢群','Purge Gestation Sites|清除孵化场','Swarm Response|虫群反击','Pierce the Node Core|刺穿节点核心','Desperate Sacrifice|绝命牺牲','Encircling Predators|掠食者包围'].forEach((name,j)=>mpRow(9,name,11+j*2,[12+j*2],['drone','sacs','half','nodes','bomb','swarm'][j]))
mpRow(9,'Typhon · Adversary Ops|提丰 · 对抗行动',23,[25,26,27,28,29,30],'overlay','extra',4)
mpRow(10,'Transmission|传输',2,[],'gun','duel',4)
mpRow(11,'The Hidden Enemy|隐秘之敌',4,[5],'hidden')
mpRow(11,'Decaying Generatorium|衰败发电站',6,[7],'siphon','versus',4)
mpRow(12,'Betrayal|背叛',3,[4],'betray','joint',5)
mpRow(12,'Negotiation|谈判',5,[6],'negotiate','versus',4)
;['Sniper’s Alley|狙击手小巷','Flank the Sniper|侧袭狙击手','Sniper Surrounded|包围狙击手'].forEach((name,j)=>mpRow(14,name,5+j,[5+j],'sniper'+j))
mpRow(15,'Compound siege · PvE|围堡攻防 · 人机',11,[9,10],'siege','joint',4)
mpRow(15,'Compound siege · PvP|围堡攻防 · 对战',6,[9,10],'siege','duel',4)
const mpCorrections={
 1:'Teleporting still obeys end-position restrictions. It does not supply distance for movement triggers. Once per activation. Keep equipment terrain more than 2″ from pads. After a Charge or Shoot in the same activation or counteraction, Breach costs at least 2 AP and vice versa.|传送仍受移动终点限制，不能计入要求移动距离的触发条件。每次激活最多传送一次，装备地形须距传送台超过 2″。同次激活或反应中若冲锋或射击，破墙至少消耗 2 AP，反之亦然。',
 2:'Maps 1, 2 and 6 use the revised grey drop zones. Only maps 1–3 support Adversary Ops.|地图 1、2、6 使用修正后的灰色降落区。对抗行动仅使用地图 1–3。',
 9:'On Adversary map 6, Stronghold B now contains a capillary root (T) in place of the gestation sac (S).|对抗行动地图 6 的据点 B 中，毛细根须（T）已取代孕育囊（S）。',
 11:'Custom Nemesis models normally use Towering Size. The named Ambull and Archivist have their own rules. See the August 2026 clarification for small models.|自定义宿敌通常使用巨大体型。蚁牛与归档者按各自规则处理。小型模型请参阅 2026 年 8 月说明。'
}
mpCorrections[12]=mpCorrections[11]
const oldCrit={
 2024:['Upload|上传','Intel|情报','Extraction|撤离','Sabotage|破坏','Power Surge|能量激增','Coordinates|坐标'],
 2025:['Orb|宝珠','Stake Claim|宣示主权','Energy Cells|能量电池','Download|下载','Data|数据','Reboot|重启']
}
const oldTac={
 2024:['Confirm Kill|确认击杀','Recover Items|回收物品','Plant Beacons|布置信标','Overrun|突破','Storm Objectives|强攻目标','Champion|勇士','Contain|遏制','Take Ground|占据地形','Secure Centre|控制中心','Surveillance|监视','Implant|植入','Wiretap|窃听'],
 2025:['Flank|侧翼包抄','Retrieval|取回','Scout Enemy Movement|侦察敌方动向','Rout|溃敌','Sweep & Clear|扫荡清剿','Dominate|支配','Plant Banner|插旗','Martyrs|殉道者','Envoy|使者','Plant Devices|放置装置','Steal Intelligence|窃取情报','Track Enemy|追踪敌人']
}
const mpTacSummary=(i,j)=>mpTacFacts[i][j].map(x=>mpText(x.replace(/^\?/,''))).join(' · ')+(i===2024&&j===2?tr(' · Space beacons more than 6″ apart, ignoring Walls in Close Quarters.',' · 信标间距须超过 6″，近距作战时测距忽略墙体。'):'')
const oldHints={
 1:'Secure · 1 AP. Count markers secured for your side at turn end. One VP for any, another for a majority over the opponent.|占领行动 1 AP。回合结束时有己方占领的标识得 1 分，多于对手再得 1 分。',
 2:'Loot · 1 AP. Each legal loot scores one, up to two per turn. A marker may be looted once per turn.|搜刮行动 1 AP。每次合法搜刮得 1 分，每回合最多 2 分，每个标识每回合仅一次。',
 3:'Initiate transmission · 1 AP. Score for holding a transmitting marker and for holding more transmitting markers than your opponent.|启动传输 1 AP。控制传输中的标识得 1 分，控制数量多于对手再得 1 分。',
 2024:['Upload · 1 AP. Clear opposing uploads. Cash in each marker only once per player, counting the points removed.|上传 1 AP，清除敌方上传点。每方每个标识仅可结算一次，按移除点数得分。','Compile intel · 1 AP. Track intel on each marker. Score the intel you control at the end of TP4.|收集情报 1 AP。分别记录标识情报，第四转折点末按控制的情报得分。','Search · 1 AP. The three searches award 1, 2, 1 VP. Control the final marker for another 1 VP, or 2 in TP4.|搜索 1 AP。三次搜索依次得 1、2、1 分。控制最后标识另得 1 分，第四转折点为 2 分。','Sabotage · 1 AP. Score for the action, holding the centre and holding your unsabotaged home marker. Maximum two each turn.|破坏 1 AP。完成破坏、控制中线及己方未被破坏的标识各 1 分，每回合最多 2 分。','Reroute power · 1 AP. Count the action, control of the surged marker and majority, capped at two per turn.|电力改道 1 AP。行动、控制激增标识和控制数量占优各 1 分，每回合最多 2 分。','Input coordinates · 1 AP. At battle end count marked objectives, one extra for marking the enemy objective and one per point lead on a marker (once per marker).|输入坐标 1 AP。终局每处有己方点数的目标得 1 分，对方区域目标额外 1 分，每处点数领先再加 1 分。'],
 2025:['Move Orb · 1 AP. The Orb starts in the centre. Each controlled marker without it is worth one at turn end.|移动宝珠 1 AP。宝珠初始在中央。回合结束时每个受控且没有宝珠的标识得 1 分。','After TP1 declare a marker and claim in initiative order at each Gambit. Choose friendly control or no enemy contest. Use each marker once. Majority and fulfilled claim score separately.|首回合后每次战略计划步骤按先手顺序选择标识并宣告条件。宣告己方控制或无敌人争夺，每处只能选一次。占优和达成宣告分别计分。','Pick up costs an extra 2 AP in TP2 and 1 AP in TP3. Score majority each turn plus carried cells at the end.|第二、三转折点拾取分别额外消耗 2、1 AP。每回合按控制占优计分，终局再加携带的电池。','Download · 1 AP. Only centre or enemy objectives, once per marker. Earn 1 for holding more undownloaded markers from TP2. Each download gives 1 in TP3 or 2 in TP4.|下载 1 AP。仅限中央或敌方目标，每处一次。从第 2 转折点起控制未下载目标数量占优得 1 分。每次下载第三转折点得 1 分，第四转折点得 2 分。','Compile · 1 AP. More compilations in TP2 or TP3 score one. In TP4 send data for 1 AP, scoring the points removed.|编译 1 AP。第二、三转折点编译较多得 1 分。第四转折点消耗 1 AP 发送，按移除的数据计分。','Choose numbered markers secretly during Gambits. A match disables that marker. Different picks disable the unchosen marker. Reboot costs 2 AP. Count only controlled active markers.|战略计划步骤秘密选择编号，相同则该处停用，不同则未选目标停用。重启 2 AP。仅计算受控的启用标识。']
}
const oldHint=(year,m)=>mpText(oldHints[m]||oldHints[year][m-4])
for(const year of [2024,2025]){
 for(let m=1;m<=9;m++)mpRow(year,m<4?critNames[m].join('|'):oldCrit[year][m-4],year===2024?5:1,[],String(m),'season',4)
}

// Per-card board facts, requested only once the player reveals their choice.
const mpTacFacts={
 2024:[
 ['Confirmed kills|确认击杀数','Of those, Wounds 12+|其中耐伤 12+'],
 ['Previously carried items controlled|控制曾经携带的物品'],
 ['?Home beacon this TP|本回合己方领地信标','?Enemy beacon this TP|本回合敌方领地信标'],
 ['?Kill from enemy territory|从敌方领地完成击杀','Qualifying APL still there|仍在其中的有效 APL'],
 ['?Marker stormed|已强攻标识','?Stormed marker held|仍控制强攻标识'],
 ['Champion kills|勇士击杀数','Of those, Wounds 12+|其中耐伤 12+'],
 ['?No enemy wholly in your territory|无敌人完全在己方领地','?No enemy wholly within 6″ of your zone|无敌人完全在己方降落区 6″ 内'],
 ['Eligible terrain or access points held|控制符合条件的地形或通道','?Volkus stronghold held|控制沃库斯据点'],
 ['?Higher APL within 3″ of centre|中心 3″ 内 APL 占优','?Higher APL on rest of centreline|中线其余区域 APL 占优'],
 ['?Surveillance performed|已执行监视','?Observer remains concealed|观察员仍在场且隐匿'],
 ['?New implant|新植入','?Implanted enemy on board|场内有植入目标'],
 ['?Enemy action starts or ends within 2″|敌方行动起止于 2″ 内','?Engaged enemy within 2″ at end|回合末 2″ 内有交战命令敌人']
 ],
 2025:[
 ['Flanks held|控制侧翼','?Also held same flank in TP3|第三转折点也控制同一侧翼'],
 ['New objectives searched|首次搜索目标','Retrieval markers carried|携带回收标识'],
 ['Monitored enemies visible|可见的被监视敌人'],
 ['Kills from within 6″ of enemy drop zone|从敌方降落区 6″ 内击杀','Of those, Wounds 12+|其中耐伤 12+'],
 ['Cleared centre/enemy markers uncontested by enemy|清剿且敌人未争夺的中央或敌方标识','?Also swept or control swept marker|同时扫荡或控制已扫荡标识'],
 ['Tokens spent by survivors (2 gained for Wounds 13+)|存活者消耗标记（击杀耐伤 13+ 获 2 枚）'],
 ['?Control planted banner in enemy territory|控制立于敌方领地的旗帜','?No enemy contest|无敌人争夺'],
 ['Martyr tokens spent on contested markers|在争夺标识上消耗殉道标记','?Spent on a controlled marker|在控制标识上消耗'],
 ['?Envoy wholly across and outside enemy control|使者完全进入敌方领地且不受敌方控制','?No wounds lost this turn|本回合未失去耐伤'],
 ['?Device on enemy objective|敌方目标有装置','Other device markers contested by enemy|敌人争夺的其他装置目标'],
 ['Intelligence carried|携带情报数'],
 ['Enemies tracked|被追踪敌人数']
 ]
}
function mpTacPoints(g,n){
 const {i,tac,turns}=g.pack,idx=tac[n],t=g.tp,d=turns[t]||{},a=d[n+'t0']||0,b=d[n+'t1']||0
 if(idx<0)return 0
 const capped=x=>Math.min(2,x)
 if(i===2024){
  if(idx===1)return t===4?2*a:0
  if(t===1)return 0
  return capped([a+Math.min(a,b),0,a+b,a+Number(a&&b>=3),a+(a?b:0),a+Math.min(a,b),a+b,b?2:a,a+b,a?(1+b):0,a+b,a+b][idx])
 }
 if(idx===1)return t===1?0:a+(t===4?b:0)
 if(idx===3)return capped(a+Math.min(a,b))
 if(idx===5)return t>=3?Math.min(3,a):0
 if(idx===10)return t===4&&a?1+a:t>1&&a?1:0
 if(t===1)return 0
 return capped([a+(t===4&&a?b:0),0,a,0,a+b,0,a?1+b:0,a?a+b:0,a?1+b:0,a+b,0,t===4&&a?2:a][idx])
}
