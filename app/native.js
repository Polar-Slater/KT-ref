// All regular references are offline data. Only local-reader.js can start PDF.js.
function nativeSection(section,l){
 const labels=l?['行动点','移动','豁免','耐伤']:['APL','Move','Save','Wounds']
 const fields=l?['武器','攻击','命中','伤害','武器规则']:['Weapon','ATK','Hit','Dmg','Weapon rules']
 return section.map(([kind,value],i)=>{
  if(kind==='stats')return '<dl>'+value.map((v,j)=>'<div><dt>'+labels[j]+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'
  if(kind==='weapons')return '<div class="nativeTable"><table><thead><tr>'+fields.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
   value.map(w=>'<tr>'+w.map((v,j)=>'<td data-label="'+fields[j]+'">'+(j===4?ruleChips(v,null,l):esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  if(kind==='img')return '<figure><img loading="lazy" src="img/reference/'+esc(value)+'.jpg" alt="'+(l?'本节参考图':'Section illustration')+'"></figure>'
  if(kind==='source')return '<details><summary>'+(l?'武器原文':'Weapon text')+'</summary>'+value.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>'
  if(kind==='h')return '<h4>'+esc(value)+'</h4>'
  let html=esc(value)
  if(kind==='p')html=html.replace(/^([^:.。：]{1,40}[:：])/,'<strong>$1</strong>')
  return '<p class="passage-'+kind+'">'+html+'</p>'
 }).join('')
}
function nativeBody(d,p,cut,l){
 const panels=nativeLibrary[d.slug][l][p-1]
 const slot=cut?cardSlot(d,...cut,l):null
 return panels.map((panel,j)=>{
  if(!panel.length||slot!=null&&slot!==j)return ''
  const index=d.rules?.findIndex((r,i)=>r.at[0]===p&&cardSlot(d,'rule',r.at[1],i,l)===j)??-1
  const profile=d.ops?.findIndex(o=>o.at[0]===p&&o.at[1]===j)??-1
  const key=cut||(index>=0?['rule',j,index]:profile>=0?['op',j,profile]:null)
  let nav=''
  if(key?.[0]==='op'&&d.ops[key[2]].back)nav=button('card:'+d.slug+':back:'+key[2],tr('Reverse side','背面规则')+icon('right'),'outline')
  if(key?.[0]==='back')nav=button('card:'+d.slug+':op:'+key[2],tr('Front of card','正面规则'),'outline')
  if(!cut&&index>=0&&(d.rules[index].parts||d.rules[index].start!=null))nav=button('card:'+d.slug+':rule:'+(d.rules[index].start??index),tr('All parts','查看各部分')+icon('right'),'outline')
  return '<article class="nativePage">'+(key?readerReminder(d,key):'')+nativeSection(panel,l)+nav+'</article>'
 }).join('')
}
function nativePage(d,p,cut=null,zoom=1,l=null){
 if(!d||get(d.slug)!==d||!nativeLibrary[d.slug]||!Number.isInteger(p))return
 const conflict=d.team&&cut&&cut[0]!=='rule'&&d.ops[cut[2]]?.diff
 l??=conflict||d.updated[0]!==d.updated[1]?priority(d):lang
 const editions=nativeLibrary[d.slug]
 if(!editions[l][p-1]&&editions[1-l][p-1])l=1-l
 const total=editions[l].length
 p=Math.max(1,Math.min(p,total))
 const rule=cut?.[0]==='rule'?d.rules[cut[2]]:null
 const parts=rule?partLinks(d,cut[2],l):''
 const heading=rule?clean(rule.name[l]):esc(d.title[l])
 const more=step=>button('turn:'+step,icon(step>0?'right':'back'),'outline',step>0?tr('Next page','下一页'):tr('Previous page','上一页'))
 const select='<select id="nativeJump" aria-label="'+tr('Go to page','跳转到页面')+'">'+editions[l].map((_,i)=>'<option value="'+(i+1)+'" '+(p===i+1?'selected':'')+'>'+(i+1)+' / '+total+'</option>').join('')+'</select>'
 const counterpart=editions[1-l][p-1]
 const source=p>d.pages[l]?'English reading guide · Chinese appendix':counterpart?(l===priority(d)?(l?'优先采用':'Preferred source'):(l?'如有冲突以此版为准 ':'In a conflict use ')+(l?'EN':'中文')+' '+esc(d.updated[1-l])):tr('Chinese appendix only','仅有中文附录')
 const edition='<div class="edition">'+(l?'中文':'EN')+' · '+esc(d.updated[l])+' · '+source+'</div>'
 const paging=cut?'<b>'+p+' / '+total+'</b>'+button('whole',l?'整页':'Full page','outline'):(p>1?more(-1):'')+select+(p<total?more(1):'')
 const controls='<div class="tools">'+paging+'<i></i>'+(counterpart?button('switch',l?'EN':'中文','outline'):'')+button('zoom:-1','−','outline',tr('Zoom out','缩小'))+button('zoom:1','+','outline',tr('Zoom in','放大'))+'</div>'
 const previous=window.currentDoc
 const keep=modal.open&&previous?.d===d&&previous.p===p&&previous.cut===cut
 const oldTop=keep?$('#reader')?.scrollTop||0:0
 window.currentDoc={d,p,cut,zoom,l}
 popup(heading,parts+edition+controls+'<div id="reader" tabindex="0" lang="'+(l?'zh-Hans':'en')+'" style="--scale:'+zoom+'">'+nativeBody(d,p,cut,l)+'</div>','viewer nativeViewer'+(rule?' narrow':''))
 $('#reader').scrollTop=oldTop
 if(!cut)$('#nativeJump').onchange=e=>nativePage(d,Number(e.target.value),null,zoom,l)
}
let nativeIndex
function addNativeSearch(add){
 nativeIndex??=Object.entries(nativeLibrary).flatMap(([slug,editions])=>{
  const d=get(slug)
  return Array.from({length:Math.max(...editions.map(e=>e.length))},(_,i)=>{
   const text=editions.map(pages=>(pages[i]||[]).flat().filter(([kind])=>kind!=='img').map(([,v])=>v).flat(3).join(' ')).join(' ')
   return ['doc:'+slug+':'+(i+1),[d.title[0]+' · p. '+(i+1),d.title[1]+' · 第 '+(i+1)+' 页'],text]
  })
 })
 for(const [cmd,names,text] of nativeIndex)add(cmd,names,tr('Full reference','完整手册'),text)
}
