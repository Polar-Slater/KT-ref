// Regenerate after tools/abilities.py or a change to the action handlers.
const fs=require('node:fs')
const read=name=>fs.readFileSync('app/'+name+'.js','utf8')
const db=JSON.parse(read('data').split('const DB=')[1].split(',keywords=')[0])
const {abilityTiming,targetType}=Function(read('timing')+'\n'+read('action-effects')+'\nreturn {abilityTiming,targetType}')()
const stats={profiles:0,entries:0,actions:0,effects:0}
const rows=[]
for(const d of db.filter(d=>d.team).sort((a,b)=>a.title[0].localeCompare(b.title[0]))){
 const group=abilityTiming[d.slug],tally=[[],[]]
 // The reviewed Archsybarite selection adds a profile at runtime.
 if(group.length!==d.ops.length+Number(d.slug==='hand-of-the-archon'))throw Error(d.slug)
 stats.profiles+=group.length
 for(const t of group.flat()){
  stats.entries++
  if(!t[4].includes('action'))continue
  stats.actions++
  const assist=targetType({is:s=>d.slug===s},t[0])!=='manual'
  if(assist)stats.effects++
  tally[Number(!assist)].push(t[0]+' / '+t[1])
 }
 const cell=arr=>[...new Set(arr)].map(s=>s+(arr.filter(t=>s===t).length>1?' ×'+arr.filter(t=>s===t).length:'')).join('<br>')||'—'
 const link='https://assets.warhammer-community.com/'+d.files[0]
 rows.push('| ['+d.title.join(' / ')+']('+link+')<br>'+d.updated[0]+' | '+group.length+' | '+group.flat().length+' | '+cell(tally[0])+' | '+cell(tally[1])+' |')
}
console.log(rows.length,stats)
const lines=['# Operative abilities / 特工能力 · 1.12','',
 rows.length+' teams · '+stats.profiles+' profiles · '+stats.entries+' ability entries. Counts include repeated names on different cards. Each team links to its English source PDF. Dates use day/month/year.',
 rows.length+' 支小队 · '+stats.profiles+' 份特工档案 · '+stats.entries+' 条能力。不同卡片中的同名能力分别计数。点击队名打开英文原版 PDF。日期按日/月/年排列。','',
 '## Using the table / 如何查阅','',
 '- **Assisted actions ('+stats.effects+')** apply at least one effect after confirmation, such as healing, a roll, an APL change or a timed marker. Check the card for other effects, ranges, prerequisites and usage limits.',
 '- **AP only ('+(stats.actions-stats.effects)+')** records the action and its printed AP cost, including zero. Resolve its effects on the table. A dash means no action in that column.',
 '- **Passive abilities and reactions** count toward entries. They appear on the operative sheet. Timing reminders use wording from the English cards and can include irrelevant matches or miss a condition. Only specific supported effects pause combat or apply automatically. The table classifies the '+stats.actions+' named actions only.',
 '- **辅助行动（'+stats.effects+'）** 确认后应用至少一种效果，如治疗、掷骰、调整 APL 或添加限时标记。请按原卡确认额外效果、距离、前提和次数限制。',
 '- **仅 AP（'+(stats.actions-stats.effects)+'）** 记录行动并扣除印刷的 AP 费用（含零费用），具体效果由玩家在桌面结算。横线表示该栏无行动。',
 '- **被动能力与反应** 计入能力总数，可在特工能力面板查看。时机提示根据英文原卡措辞生成，可能多报或遗漏。仅已支持的部分效果会暂停战斗或自动生效。下表仅对 '+stats.actions+' 项具名行动分类。','',
 '| Team / 小队 | Profiles / 档案 | Entries / 能力 | Assisted / 辅助行动 | AP only / 仅 AP |','|---|---:|---:|---|---|',...rows,'']
fs.writeFileSync('Guides/Abilities.md',lines.join('\n'))
