// The complete reference is always available, independently of the active language.
const separateActions={
 'hierotek-circle':{0:[[1,1],[1,2]],1:[[2,0],[2,1]],2:[[2,3],[3,0]]},
 'canoptek-circle':{0:[[1,1],[1,2]]}
}
function actionLinks(d,i){
 const parts=separateActions[d.slug]?.[i]
 if(!parts)return ''
 return parts.map(([p,j],k)=>button('extraCard:'+d.slug+':'+i+':'+k,icon('book')+tr('Action card ','行动卡 ')+(k+1)+' / '+parts.length+icon('right'),'row')).join('')
}
function revisionKey(d,kind,i){
 return kind==='rule'?'r'+(d.rules[i].start??i):'o'+i
}
function forCard(d,kind,i){
 const key=revisionKey(d,kind,i)
 return (revisions[d.slug]||[]).filter(([keys])=>keys.includes(key))
}
function reviewName(d){
 return teamUpdates[d.slug][0]?tr('Current ruling','现行裁定'):tr('Card check','卡面核对')
}
function logLink(d){
 const page=teamUpdates[d.slug][0]
 return page?button('englishLog:'+d.slug,icon('file')+tr('English update log','英文更新日志')+' · '+page,'outline'):''
}
function ruleNotes(items){
 return items.map(item=>'<p>'+esc(item[lang+1])+'</p>').join('')
}
function reviewedCard(d,i){
 const items=forCard(d,'rule',i)
 if(!items.length)return false
 const root=d.rules[i].start??i
 popup(label(d.rules[root]),'<div class="currentRule"><strong>'+reviewName(d)+' · EN · '+esc(d.updated[0])+'</strong>'+ruleNotes(items)+
 '<small>'+tr('Use these rulings for the affected passages. Other conditions on the original card still apply.','有关条款以此处的现行裁定为准。原卡其余条件仍适用。')+'</small>'+
 '<div class="rosterBar">'+button('rawRule:'+d.slug+':'+root,tr('Full source card','原始完整卡面'),'outline')+logLink(d)+button('reviewLang:'+d.slug+':'+root,lang?'EN':'中文','outline')+'</div></div>')
 return true
}
function reviewedProfile(d,i){
 const items=forCard(d,'op',i)
 if(!items.length)return ''
 return '<section class="currentProfile">'+button('allChanges:'+d.slug,icon('file')+reviewName(d)+' · EN · '+esc(d.updated[0])+icon('right'),'text')+ruleNotes(items)+'</section>'
}
function reviewPanel(d){
 const items=revisions[d.slug]
 if(!items)return ''
 const logged=!!teamUpdates[d.slug][0]
 const caption=logged?tr('Rules & clarifications','规则与注解'):tr('Current card checks','现行卡面核对')
 const rows=items.map(([keys,en,zh])=>{
  const links=keys.map(key=>{
   const rule=key[0]==='r',i=+key.slice(1),entry=rule?d.rules[i]:d.ops[i]
   const cmd=rule?'card:'+d.slug+':rule:'+i:'readProfile:'+d.slug+':'+i
   return button(cmd,label(entry)+icon('right'),'text')
  }).join('')
  return '<article><div>'+links+'</div><p>'+esc(tr(en,zh))+'</p></article>'
 }).join('')
 return '<section class="panel reviews"><h3>'+caption+' · '+items.length+'</h3><div class="reviewSource"><strong>EN · '+esc(d.updated[0])+'</strong>'+logLink(d)+'</div>'+
 '<small>'+tr('English rulings take priority. These bilingual notes cover the affected passages. Open a card for its full conditions.','以英文裁定为准。以下双语条目说明相关条款，完整条件可打开对应卡片。')+'</small>'+rows+'</section>'
}
function currentAction(cmd){
 const [a,s,j,k]=cmd.split(':'),i=+j
 if(!['englishLog','allChanges','extraCard','readProfile','rawRule','reviewLang'].includes(a))return false
 const d=get(s)
 if(a==='englishLog')nativePage(d,teamUpdates[s][0],null,1,0)
 if(a==='allChanges')popup(title(d.title),reviewPanel(d))
 if(a==='readProfile'){
  const o=d.ops[i]
  popup(short(o),'<div class="preview">'+profileStats(o,false)+weaponTable(d,i,0,false)+
   button(sourceLink(d,i),icon('file')+(o.selectionOnly?sections()[0]:tr('Original datacard','原始数据卡'))+icon('right'),'row')+
   (o.back?button('card:'+s+':back:'+i,tr('Reverse side','背面规则')+icon('right'),'row'):'')+actionLinks(d,i)+'</div>')
 }
 if(a==='reviewLang'){lang=1-lang;render();reviewedCard(d,i)}
 if(a==='extraCard'){
  const [p,box]=separateActions[s][i][+k]
  nativePage(d,p,['extra',box,i])
 }
 if(a==='rawRule'){
  const at=d.rules[i].at
  nativePage(d,at[0],at[1]===null?null:['rule',at[1],i])
 }
 return true
}
// Preserve the original source coordinates so switching languages also switches slots.
function cardSlot(d,kind,j,i,l){
 if(l===1&&kind==='rule'&&d.slug==='celestian-insidiants'&&(i===10||i===11))return d.rules[21-i].at[1]
 return j
}
function readerReminder(d,cut){
 if(!cut||!revisions[d.slug])return ''
 const [kind,,i]=cut,items=forCard(d,kind,i)
 if(!items.length)return ''
 return '<details class="readerRuling" open><summary>'+reviewName(d)+' · EN '+esc(d.updated[0])+'</summary>'+ruleNotes(items)+'</details>'
}
