// Named copies and working drafts have independent lifetimes.
const libraryKey='fieldguide.rosterLibrary.v1'
function hasProfile(slug,i){
 const d=get(slug)
 return !!(d?.team&&Number.isInteger(i)&&d.ops[i])
}
function cleanFavorites(prefs){
 if(prefs.stars===undefined)return prefs
 if(!Array.isArray(prefs.stars))return {...prefs,stars:[]}
 const stars=prefs.stars.filter(key=>{
  if(typeof key!=='string')return false
  const [slug,index]=key.split(':'),i=Number(index)
  return key===slug+':'+i&&hasProfile(slug,i)
 })
 return stars.length===prefs.stars.length?prefs:{...prefs,stars}
}
// Check stored shapes and references only. Incomplete drafts still belong in Saved.
function validSavedRoster(entry){
 const strings=a=>Array.isArray(a)&&a.every(v=>typeof v==='string')
 const indices=a=>Array.isArray(a)&&a.every(Number.isInteger)
 if(typeof entry?.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(entry.id)||
    typeof entry.name!=='string'||!entry.name.trim()||!strings(entry.equipment))return false
 const {slug,roster:r}=entry
 if(!get(slug)?.team||!Array.isArray(r?.rows))return false
 if(r.ploys!==undefined&&!strings(r.ploys)||r.tactics!==undefined&&!indices(r.tactics))return false
 if(r.variants!==undefined&&(!r.variants||typeof r.variants!=='object'||Array.isArray(r.variants)||
    !indices(Object.values(r.variants))))return false
 return r.rows.every(row=>{
  if(!Number.isInteger(row?.i)||!Number.isInteger(row.k)||row.k<0)return false
  const source=row.from??slug
  return hasProfile(source,row.i)&&row.k<(layouts[source][row.i]?.length||1)&&
   (row.trait===undefined||Number.isInteger(row.trait))&&
   (row.upgrades===undefined||indices(row.upgrades))
 })
}
function readRosterLibrary(){
 const entries=readSavedCollection(libraryKey,[],list=>{
  const kept=list.filter(validSavedRoster)
  return kept.length===list.length?list:kept
 })
 return entries.map(x=>({...x,roster:{...newRoster(),...x.roster}}))
}
const cloneRoster=x=>JSON.parse(JSON.stringify(x))
const namedFor=s=>library.filter(x=>x.slug===s)
const working=s=>({slug:s,roster:rosters[s]||newRoster(),equipment:gear[s]||[]})
function saveLibrary(){
 localStorage.setItem(libraryKey,JSON.stringify(library))
 modal.close()
 render()
}
function libraryRows(s){
 const list=namedFor(s)
 if(!list.length)return ''
 return '<section class="panel library"><h3>'+title(get(s).title)+' · '+list.length+'</h3>'+list.map(x=>{
  const status=inspectRoster(get(s),x.roster,x.equipment,lang)
  return '<div class="savedLine"><div><strong>'+esc(x.name)+'</strong><small>'+x.roster.rows.length+' '+tr('operatives','名特工')+' · '+x.equipment.length+' '+tr('equipment','项装备')+' · '+(status.ok?tr('Checked','已通过'):tr('Review selection','请检查编成'))+'</small></div><div class="rosterBar">'+
    button('lib:load:'+x.id,tr('Load','载入'),'outline')+button('lib:rename:'+x.id,tr('Rename','重命名'),'text')+
    (rosters[s]?.rows.length?button('lib:update:'+x.id,tr('Overwrite','覆盖'),'text'):'')+button('lib:delete:'+x.id,tr('Delete','删除'),'text')+'</div></div>'
 }).join('')+'</section>'
}
function savedLists(){
 return '<h2>'+tr('Rosters','编成')+' · '+library.length+'</h2>'+(teams.map(d=>libraryRows(d.slug)).join('')||'<p class="muted">'+tr('Use Save roster in a team’s roster editor to keep a named copy.','在小队编成页点击「保存编成」即可收藏多个版本。')+'</p>')
}
function libraryBar(s,r,draft){
 return (r.rows.length?button('lib:new:'+(draft?'away':'home'),icon('star')+tr('Save roster','保存编成'),'outline'):'')+
 (!draft&&namedFor(s).length?button('lib:list:'+s,tr('Saved rosters','收藏编成')+' · '+namedFor(s).length,'outline'):'')
}
function namedPicker(s,away){
 const list=namedFor(s)
 if(!list.length)return ''
 return '<label>'+tr('Saved rosters','收藏编成')+'<select id="'+(away?'awayList':'homeList')+'"><option value="">'+tr('Select a copy…','选择已存副本…')+'</option>'+list.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</select></label>'
}
function gameView(){
 const s=team.slug,g=battles[s]
 const picker='<label>'+tr('My team','我方小队')+'<select id="gameTeam">'+teams.map(d=>'<option value="'+d.slug+'" '+(s===d.slug?'selected':'')+'>'+title(d.title)+(battles[d.slug]?' · TP '+battles[d.slug].tp:rosters[d.slug]?.rows.length?' · '+rosters[d.slug].rows.length:'')+'</option>').join('')+'</select></label>'
 return '<div class="inner matchHub">'+(editingOpponent?'':'<div class="matchPick">'+picker+(!g?namedPicker(s,false):'')+button('showRoster',icon('teams')+tr('Roster','编成'),'outline')+'</div>')+battleView()+'</div>'
}
function libraryAction(cmd){
 if(!cmd.startsWith('lib:'))return false
 const [,op,id,confirmed]=cmd.split(':')
 const x=library.find(a=>a.id===id),s=x?.slug||team.slug
 if(op==='list'){popup(tr('Saved rosters','收藏编成'),libraryRows(s));return true}
 if(op==='new'||op==='rename'){
  popup(x?tr('Rename roster','重命名编成'):tr('Save roster','保存编成'),'<form id="nameForm" class="saveForm"><label>'+tr('Roster name','编成名称')+'<input id="rosterName" required maxlength="56" autocomplete="off" value="'+esc(x?.name||'')+'"></label><small>'+tr('Includes loadouts, equipment and team options. Saved on this device.','包含武器配置、装备和小队选项。仅保存在本机。')+'</small><button class="outline primary">'+tr('Save','保存')+'</button></form>')
  const input=$('#rosterName')
  input.focus()
  input.select()
  input.oninput=()=>input.setCustomValidity('')
  $('#nameForm').onsubmit=e=>{
   e.preventDefault()
   const source=id==='away'?drafts[team.slug]:working(s),name=input.value.trim()
   if(!name||namedFor(source.slug).some(a=>a!==x&&a.name.toLowerCase()===name.toLowerCase())){
    input.setCustomValidity(tr('Enter a unique name for this team.','请输入本小队中未使用的名称。'));input.reportValidity();return
   }
   if(x)x.name=name
   else library.unshift({name,id:Date.now().toString(36),slug:source.slug,roster:cloneRoster(source.roster),equipment:[...source.equipment]})
   saveLibrary()
  }
  return true
 }
 if(!x)return true
 const info={load:tr('Replace this team’s working roster and equipment with a copy?','使用副本替换此小队当前的编成和装备？'),away:tr('Replace the opponent draft?','替换对手的临时编成？'),home:tr('Load this copy into the current roster for play?','载入此副本并替换当前编成用于对战？'),update:tr('Overwrite this saved roster with the current team draft?','使用本队当前编成覆盖这个收藏？'),delete:tr('Delete this saved copy?','删除这个收藏副本？')}
 if(!confirmed){
  popup(esc(x.name),'<p>'+info[op]+' '+tr('Active games stay unchanged.','已开始的对战不受影响。')+'</p><div class="rosterBar">'+button('close',tr('Cancel','取消'),'outline')+button(cmd+':yes',tr('Confirm','确认'),'outline primary')+'</div>')
  return true
 }
 if(op==='delete')library.splice(library.indexOf(x),1)
 if(op==='update')Object.assign(x,cloneRoster(working(s)))
 if(op==='away'){
  drafts[team.slug]={...cloneRoster(x),source:'custom'}
  modal.close();saveDraft();return true
 }
 if(op==='load'||op==='home'){
  team=get(s);idx=0;tab=5;page=op==='home'?'game':'team'
  rosters[s]=cloneRoster(x.roster);gear[s]=[...x.equipment];editingOpponent=false
  window.scrollTo(0,0)
 }
 saveLibrary()
 return true
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='gameTeam'){team=get(el.value);idx=0;tab=0;editingOpponent=false;render();window.scrollTo(0,0)}
 if(['awayList','homeList'].includes(el.id)&&el.value){
  libraryAction('lib:'+(el.id==='awayList'?'away':'home')+':'+el.value)
  el.value=''
 }
})
