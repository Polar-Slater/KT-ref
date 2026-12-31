// Roster instances keep their own choices independently of datacard previews.
function currentRoster(){return rosters[team.slug] ||= newRoster()}
function kitLabel(d,i,k,l){
 const names=weaponRows(d,i,k,l).map(j=>d.ops[i].wp[l][j][0].replace(/\s*[（(].*$/,'').replace(/\d+$/,'').trim())
 if(d.slug==='blades-of-khaine'&&i===0&&k>=4)names.push(l?'闪光盾':'Shimmershield')
 if(d.slug==='sanctifiers'&&i===7&&[1,2].includes(k))names.push(l?'圣物':'Holy relic')
 return [...new Set(names)].join(' + ')
}
function selectControl(attr,names,value,caption){
 return '<select '+attr+' aria-label="'+esc(caption)+'">'+names.map((name,k)=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>'
}
function loadoutControl(d,i,k,n){
 const opts=layouts[d.slug][i],cap=tr('Loadout','武器配置')
 if(!opts)return '<span class="kit">'+(n==null?tr('Fixed loadout','固定配置'):esc(kitLabel(d,i,0,lang)))+'</span>'
 const field=selectControl(n==null?'id="choice"':'data-edit="kit:'+n+'"',opts.map((_,j)=>kitLabel(d,i,j,lang)),k,cap)
 return n==null?'<label>'+cap+field+'</label>':field
}
function teamTabs(){
 const names=tabnames(),r=currentRoster()
 names.push(tr('Roster','编成')+(r.rows.length?' · '+r.rows.length:''))
 names.push(tr('Tac Ops','战术行动'))
 names.push(sections()[5])
 return '<div class="tabs">'+[0,5,1,6,2,3,7,4].map(n=>button('tab:'+n,names[n],tab===n?'on':'')).join('')+'</div>'
}
function sourceLink(d,i){
 return d.ops[i].selectionOnly?'card:'+d.slug+':rule:0':'card:'+d.slug+':op:'+i
}
function rosterEditor(draft){
 if(!draft)return createEditor(team,rosters,gear)
 const s=draft.slug
 return createEditor(get(s),{[s]:draft.roster},{[s]:draft.equipment},draft)
}
function rosterStatus(){return rosterEditor().rosterStatus()}
function rosterView(){return rosterEditor().rosterView()}
function previewMember(n,roster,equipment,owner){
 return createEditor(owner||team,rosters,gear).previewMember(n,roster,equipment)
}
function createEditor(team,rosters,gear,draft){
function currentRoster(){return rosters[team.slug] ||= newRoster()}
function commit(){
 if(!draft){render();return}
 draft.roster=currentRoster()
 draft.equipment=gear[team.slug]||[]
 draft.source='custom'
 saveDraft()
}
function rosterStatus(){
 const eq=gear[team.slug]||[],st=inspectRoster(team,currentRoster(),eq,lang)
 const caption=st.ok?tr('Selection checks passed','编成检查通过'):tr('Review selection','请检查编成')
 return '<section role="status" class="verdict '+(st.ok?'valid':'')+'"><div><strong>'+icon(st.ok?'check':'target')+caption+'</strong><span>'+tr('Slots','名额')+' '+st.used+'/'+st.target+'</span><span>'+tr('Equipment','装备')+' '+eq.length+'/'+st.limit+'</span></div>'+
 (st.errors.length?'<ul>'+st.errors.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':'')+
 st.notes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</section>'
}
function rosterItem(row,n){
 const d=get(row.from||team.slug),{i,k}=row,o=d.ops[i],s=d.slug,slots=cost(s,i)
 const traits=s==='legionaries'?marks:s==='warpcoven'&&i<3?boons:null
 const pool=team.slug===ia?requisition(row):-1
 const upgrades=s==='exodite-dragon-masters'?upgradeIds(d,i):[]
 return '<div class="member">'+button('figure:'+s+':'+i+':'+k,img(s,i,k),'portrait',figureTitle(s,i,k))+'<div><span class="serial">'+String(n+1).padStart(2,'0')+'</span> '+
 button('previewMember:'+n,short(o)+icon('target'),'oplink')+
 (slots===1?'':'<b class="cost">'+slots+tr(' slots',' 名额')+'</b>')+
 (pool<0?'':button('card:'+ia+':rule:'+requisitionCards[pool],label(team.rules[requisitionCards[pool]]),'text'))+
 loadoutControl(d,i,k,n)+
 (traits?'<label>'+ (traits===marks?tr('Mark','印记'):tr('Boon','恩惠'))+selectControl('data-edit="trait:'+n+'"',traits.map(loc),row.trait,short(o))+'</label>':'')+
 (!upgrades.length?'':'<details data-section="rider'+n+'"><summary>'+tr('Upgrades','升级')+' · '+(row.upgrades?.length||0)+'/2</summary>'+upgrades.map(j=>pickRule(d,j,'upgrade:'+n+':'+j,row.upgrades?.includes(j))).join('')+'</details>')+
 '</div>'+button('removeMember:'+n,icon('close'),'remove',tr('Remove','移除')+' '+loc(o.name))+'</div>'
}
function pickRule(d,i,cmd,on,name=label(d.rules[i])){
 return '<div class="pickline">'+button(cmd,'<span>'+(on?icon('check'):'+')+'</span>'+name,on?'chosen':'')+
 button('card:'+d.slug+':rule:'+i,icon('file'),'docbtn',tr('Read rule','查看规则'))+'</div>'
}
function equipmentList(){
 const r=currentRoster(),eq=gear[team.slug]||[],items=itemList(team)
 return [team,uni].map((d,index)=>'<section class="panel supply"><h3>'+sections()[index?6:4]+'</h3>'+items.map(({doc,key,i,name},j)=>{
  if(doc!==d)return ''
  const count=eq.filter(x=>x===key).length,variants=gearVariants[key]
  return pickRule(doc,i,'item:'+j,count,label({name})+(count>1?' × '+count:''))+
   (count&&variants?selectControl('data-edit="variant:'+j+'"',variants.map(loc),r.variants[key]||0,loc(name)):'')+
   (key==='u6'?button('card:'+uni.slug+':rule:11',tr('Smoke grenade rules','烟雾手雷规则'),'text'):'')+
   (key==='MUTOID VERMIN'&&count>1?button('item:'+j,tr('Remove duplicate','移除重复项'),'text'):'')
 }).join('')+'</section>').join('')
}
function rosterExtras(){
 const s=team.slug,r=currentRoster()
 if(selection[s].free)return '<section class="panel supply"><h3>'+tr('Free ploys','免费计谋')+' · '+r.ploys.length+'</h3>'+
 team.rules.map((rule,i)=>[2,3].includes(rule.kind)&&rule.start==null?pickRule(team,i,'ploy:'+i,r.ploys.includes(rule.name[0])):'').join('')+'</section>'
 if(s==='angels-of-death')return '<section class="panel supply"><h3>'+tr('Chapter tactics','战团战术')+'</h3>'+r.tactics.map((v,i)=>{
  const cap=i?tr('Secondary','次要'):tr('Primary','主要')
  return '<label>'+cap+selectControl('data-edit="tactic:'+i+'"',tactics.map(loc),v,cap)+'</label>'
 }).join('')+'</section>'
 if(s==='elucidian-starstriders')return '<label class="row"><input type="checkbox" data-edit="warrant" '+(r.consideration?'checked':'')+'>'+tr('Use Consideration for one extra equipment option','使用特许状额外选择一项装备')+'</label>'
 return ''
}
function rosterView(){
 const r=currentRoster(),s=team.slug
 return rosterStatus()+'<div class="rosterBar">'+
 (!draft&&(battles[s]||r.rows.length)?button('nav:game',icon('target')+(battles[s]?tr('Resume game','继续对战'):tr('Game','对战')),'outline'):'')+
 libraryBar(s,r,draft)+button('picker','+ '+tr('Add operative','添加特工'),'outline primary')+
 (!r.rows.length?button('example',tr('Load example','载入示例'),'outline'):'')+
 button('card:'+s+':rule:'+team.rules.findIndex(o=>o.kind===0),icon('file')+sections()[0],'outline')+
 button('toGear',icon('bag')+tr('Equipment','装备'),'outline')+
 (r.rows.length||gear[s]?.length?button('resetRoster',tr('Clear','清空'),'text'):'')+'</div>'+
 '<div class="rosterGrid"><div><section class="panel"><h3>'+tr('Operatives','特工')+' · '+r.rows.length+'</h3>'+
 (r.rows.map(rosterItem).join('')||'<p>'+tr('Start with an example or add individual operatives. Each copy has its own loadout.','可从示例开始，或逐个添加特工。每名特工均可单独配置。')+'</p>')+
 '</section>'+rosterExtras()+'</div><div id="supplies">'+equipmentList()+'</div></div>'+
 '<p class="muted">'+tr('Saved on this device. Checks standard pre-battle selection. Check mission restrictions and in-game equipment effects on the original cards.','已在本机保存。检查标准战前编成，任务限制及对战中的装备效果请核对原卡。')+'</p>'
}
function previewMember(n,roster=currentRoster(),equipment=gear[team.slug]||[]){
 const row=roster.rows[n],d=get(row.from||team.slug),{i,k}=row,o=d.ops[i]
 const armor=team.slug==='wrecka-krew'&&i!==1&&equipment.includes('EXTRA ARMOUR')
 popup(short(o),'<div class="preview">'+button('figure:'+d.slug+':'+i+':'+k,figure(d.slug,i,k),'model miniPreview',figureTitle(d.slug,i,k))+profileStats(o,armor)+
 '<p>'+esc(kitLabel(d,i,k,lang))+'</p>'+weaponTable(d,i,k,armor)+
 button(sourceLink(d,i),icon('file')+(o.selectionOnly?sections()[0]:tr('Full card','完整数据卡'))+icon('right'),'row')+
 actionLinks(d,i)+(o.back?button('card:'+d.slug+':back:'+i,icon('file')+tr('Reverse side','背面规则')+icon('right'),'row'):'')+
 selectedGear(team,roster,equipment)+'</div>')
}
function memberPicker(pool){
 const d=pool==null?team:get(requisitions[pool])
 const group=team.slug===ia&&pool==null?'<div class="recruit">'+requisitions.map((s,n)=>button('picker:'+n,'+ '+title(get(s).title),'outline')).join('')+'</div>':''
 popup(tr('Add operative','添加特工')+' · '+title(d.title),group+d.ops.map((o,i)=>{
  if(selection[d.slug].exclude?.includes(i)||pool!=null&&!canRequisition(d.slug,i))return ''
  const count=currentRoster().rows.filter(row=>(row.from||team.slug)===d.slug&&row.i===i).length
  return button('addMember:'+i+(pool==null?'':':'+d.slug),'<span class="portrait">'+img(d.slug,i)+'</span>'+short(o)+'<small>'+(count?'× '+count:'')+'</small> +','row')
 }).join(''),'members')
}
function togglePick(list,key){
 const n=list.indexOf(key)
 if(n<0)list.push(key)
 else list.splice(n,1)
}
function rosterAction(cmd){
 const [act,arg,src]=cmd.split(':'),n=+arg,s=team.slug
 if(act==='previewMember'){previewMember(n);return true}
 if(act==='picker'){memberPicker(arg);return true}
 if(act==='toGear'){$('#supplies').scrollIntoView();return true}
 if(act==='resetRoster'){
  popup(tr('Clear this roster and its equipment?','清空此小队的编成和装备？'),'<div class="rosterBar">'+button('close',tr('Cancel','取消'),'outline')+button('confirmReset',tr('Clear roster','清空编成'),'outline primary')+'</div>')
  return true
 }
 if(!['addMember','removeMember','confirmReset','example','item','ploy','upgrade','showRoster'].includes(act))return false
 const r=currentRoster(),eq=gear[s] ||= []
 if(act==='addMember'){
  const d=src||s
  let trait=0
  if(s==='warpcoven'&&n<3)trait=Math.max(0,boons.findIndex((_,j)=>!r.rows.some(row=>row.i<3&&row.trait===j)))
  r.rows.push({i:n,k:choices[d+':'+n]||0,from:src,trait})
 }
 if(act==='removeMember')r.rows.splice(n,1)
 if(act==='example'&&!r.rows.length)rosters[s]={...exampleRoster(s),variants:r.variants,consideration:r.consideration}
 if(act==='confirmReset'){rosters[s]=newRoster();gear[s]=[]}
 if(act==='item')togglePick(eq,itemList(team)[n].key)
 if(act==='ploy')togglePick(r.ploys,team.rules[n].name[0])
 if(act==='upgrade')togglePick(r.rows[n].upgrades ||= [],+src)
 if(modal.open)modal.close()
 if(!draft){page='team';tab=5}
 commit()
 if(['showRoster','addMember','confirmReset'].includes(act))window.scrollTo(0,0)
 return true
}
function rosterChange(el){
 const [field,id]=el.dataset.edit.split(':'),r=currentRoster(),n=+id,v=+el.value
 if(field==='kit')r.rows[n].k=v
 if(field==='trait')r.rows[n].trait=v
 if(field==='variant')r.variants[itemList(team)[n].key]=v
 if(field==='tactic')r.tactics[n]=v
 if(field==='warrant')r.consideration=el.checked
 commit()
}
return {rosterStatus,rosterView,rosterAction,rosterChange,previewMember}
}
