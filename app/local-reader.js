// Session-only reader. No private document, path or reading state enters the catalogue or saved game data.
const localReader=(()=>{
 let taps=0,last=0,enabled=false,previous=0,chosen=null,loading=null,doc=null,job=null
 let number=1,zoom=1,generation=0,failed=false,pending=false,request=null
 const bridge=window.chrome?.webview
 function dispose(){
  generation++
  groups=[];labels.clear();texts=[];indexed=0;query=''
  request?.abort()
  request=null
  job?.cancel()
  job=null
  loading?.destroy().catch(()=>{})
  loading=doc=null
  pending=failed=false
 }
 function toggle(){
  taps=0
  if(enabled){
   enabled=false
   dispose()
   bridge?.postMessage('reader-close')
   if(coreTab===4)coreTab=previous
   if(page==='core'){render();window.scrollTo(0,0)}
   return
  }
  enabled=true
  previous=coreTab
  page='core'
  coreTab=4
  pending=!!(window.localReaderAvailable&&bridge&&!chosen)
  render()
  window.scrollTo(0,0)
  if(chosen)load(chosen)
  else if(pending)bridge.postMessage('reader-open')
 }
 document.addEventListener('click',e=>{
  // A modal backdrop receives clicks on the still-visible logo.
  if(enabled&&e.target===modal&&modal.classList.contains('bookViewer')){
   const box=head.querySelector('.logo').getBoundingClientRect()
   if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom){
    modal.close()
    toggle()
    return
   }
  }
  if(!e.target.closest('header .logo')){taps=0;return}
  const now=performance.now()
  if(now-last>1600)taps=0
  last=now
  if(enabled||++taps===5)toggle()
 })
 bridge?.addEventListener('message',async e=>{
  if(!enabled||!pending||typeof e.data!=='string'||!e.data.startsWith('reader:'))return
  const key=e.data.slice(7)
  if(!/^[a-f0-9]{32}$/.test(key)){pending=false;mount();return}
  const token=generation
  request=new AbortController()
  try{
   const response=await fetch('https://reading.guide.example/'+key,{cache:'no-store',signal:request.signal})
   if(!response.ok)throw Error()
   const file=await response.blob()
   if(enabled&&token===generation)load(file)
  }catch{
   if(enabled&&token===generation){pending=false;failed=true;mount()}
  }
 })
 async function load(file){
  dispose()
  pending=true
  mount()
  const token=generation
  try{
   const engine=await import('./vendor/pdf.min.js')
   engine.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.js',location.href).href
   // Read one range at a time so a large scan need not fit in the phone's JS heap.
   const read=async(a,b)=>new Uint8Array(await file.slice(a,b).arrayBuffer())
   const first=await read(0,262144)
   if(token!==generation)return
   if(!new TextDecoder().decode(first.subarray(0,1024)).includes('%PDF-'))throw Error()
   const range=new engine.PDFDataRangeTransport(file.size,first)
   range.requestDataRange=async(a,b)=>{
    try{
     const bytes=await read(a,b)
     if(token===generation)range.onDataRange(a,bytes)
    }catch{if(token===generation)failure()}
   }
   loading=engine.getDocument({range,length:file.size,rangeChunkSize:262144,disableAutoFetch:true,disableStream:true,isEvalSupported:false})
   loading.onPassword=()=>{if(token===generation)failure()}
   const pdf=await loading.promise
   if(token!==generation)return
   await prepare(pdf,token)
  }catch{if(token===generation)failure()}
 }
 function failure(){
  dispose()
  chosen=null
  failed=true
  mount()
 }
 // PDF page numbers include both cover leaves. Keep these jumps specific to this edition.
 const chapters=[
  [['Battle sequence & actions','对战流程与行动'],[
   [38,'Turning points','转折点'],[39,'Strategy phase','战略阶段'],[40,'Firefight phase','交战阶段'],
   [42,'Actions','行动'],[43,'Dash, Charge & Fall Back','冲刺、冲锋与后撤'],[44,'Shooting','射击'],[46,'Fighting','近战'],
   [112,'Game sequence','游戏流程'],[113,'Weapon rules','武器规则'],[114,'Markers & tokens','标识与指示物']
  ]],
  [['Key principles','核心原则'],[
   [48,'Key principles · Control range','核心原则 · 控制范围'],[49,'Cover & damage','掩护与伤害'],[50,'Datacards','数据卡'],
   [52,'Dice, distances & equipment','骰子、距离与装备'],[53,'Intervening terrain','介入地形'],[54,'Keywords & markers','关键词与标识'],
   [55,'Obscured','遮挡'],[56,'Operatives, orders & ploys','特工、命令与计谋'],[57,'Visibility & valid targets','可见性与有效目标'],[108,'Index','索引']
  ]],
  [['Killzones & missions','杀戮区与任务'],[
   [58,'Killzones · Terrain & movement','杀戮区 · 地形与移动'],[60,'Terrain types','地形类型'],[63,'Accessible terrain','可通行地形'],
   [64,'Volkus','沃尔库斯'],[68,'Gallowdark','幽暗沉船'],[74,'Bheta-Decima','贝塔德西玛'],
   [81,'Missions','任务'],[83,'Preliminary Ops','初步行动'],[89,'Joint Ops','联合行动'],[100,'Multiplayer Ops','多人行动']
  ]]
 ]
 let groups=[],labels=new Map(),texts=[],query='',indexed=0
 function pageName(n){return labels.get(n)||['Page '+n,'第 '+n+' 页']}
 function pageTitle(n){return [tr('Core Book','核心书'),loc(pageName(n))].join(' · ')}
 function refreshResults(){
  const list=document.querySelector('.bookResults')
  if(list)list.innerHTML=contents()
  const input=document.querySelector('.lookup #q')
  if(input?.value)input.oninput()
 }
 async function prepare(pdf,token){
  let outline=[]
  try{outline=await pdf.getOutline()||[]}catch{}
  if(generation!==token)return
  if(pdf.numPages===116&&(pdf.fingerprints[0]==='653e5e042b65aa82d4bb8012759175b2'||outline.some(o=>o.title==='Welcome to the Killzone!'))){
   groups=chapters
  }else{
   // Other editions use their own PDF bookmarks. Never apply the 116-page map blindly.
   const entries=[]
   async function visit(nodes){
    for(const node of nodes){
     if(generation!==token||entries.length>=400)return
     try{
      const dest=typeof node.dest==='string'?await pdf.getDestination(node.dest):node.dest
      if(dest?.length){
       const n=(Number.isInteger(dest[0])?dest[0]:await pdf.getPageIndex(dest[0]))+1
       if(n>0&&n<=pdf.numPages&&node.title)entries.push([n,node.title,node.title])
      }
     }catch{}
     if(node.items?.length)await visit(node.items)
    }
   }
   await visit(outline)
   if(generation!==token)return
   if(entries.length)groups=[[['Contents','目录'],entries]]
  }
  labels=new Map(groups.flatMap(([,rows])=>rows.map(([n,...names])=>[n,names])))
  doc=pdf
  number=Math.min(number,doc.numPages)
  pending=false
  mount()
  // Only use the file's existing text layer. Discard all extracted data on hide.
  for(let n=1;n<=pdf.numPages&&generation===token;n++){
   let text=''
   try{
    const pg=await pdf.getPage(n)
    if(generation!==token)return
    const data=await pg.getTextContent()
    text=data.items.map(t=>t.str).join(' ').toLowerCase().replace(/\s+/g,' ')
    if(n!==number)pg.cleanup()
   }catch{}
   if(generation!==token)return
   texts[n]=text
   indexed=n
   if(n%10===0||n===pdf.numPages){
    if(query||document.querySelector('.lookup #q')?.value)refreshResults()
    await new Promise(resolve=>setTimeout(resolve,0))
   }
  }
 }
 function matches(value){
  if(!enabled||!doc||!value.trim())return []
  const q=value.toLowerCase().trim(),words=q.split(/\s+/),found=[],body=[]
  for(let n=1;n<=doc.numPages;n++){
   const names=pageName(n),heading=names.join(' ').toLowerCase()
   const match=String(n)===q||words.every(w=>heading.includes(w))
   if(!match&&!words.every(w=>heading.includes(w)||texts[n]?.includes(w)))continue
   const result={act:'localPage:'+n,names,group:tr('Core Book · p. ','核心书 · 第 ')+n+tr('',' 页')}
   if(String(n)===q)found.unshift(result)
   else if(match)found.push(result)
   else body.push(result)
  }
  return found.concat(body)
 }
 function row(n,names){
  return '<button class="row" data-do="localPage:'+n+'"'+(n===number?' aria-current="page"':'')+'>'+title(names)+'<small>'+n+' / '+doc.numPages+'</small>'+icon('right')+'</button>'
 }
 function contents(){
  if(query.trim()){
   const hits=matches(query)
   const info=indexed<doc.numPages?tr('Searching pages… ','正在搜索页面… ')+indexed+' / '+doc.numPages:tr('Matching pages','匹配页面')+' · '+hits.length
   return '<div class="panel"><h3>'+esc(info)+'</h3>'+hits.map(r=>row(+r.act.split(':')[1],r.names)).join('')+'</div>'
  }
  if(!groups.length)return '<div class="panel"><h3>'+tr('Pages','页面')+'</h3>'+Array.from({length:Math.min(200,doc.numPages)},(_,i)=>row(i+1,pageName(i+1))).join('')+'</div>'
  return '<div class="bookGrid">'+groups.map(([heading,items])=>'<section class="panel"><h3>'+title(heading)+'</h3>'+items.map(([n,...names])=>row(n,names)).join('')+'</section>').join('')+'</div>'
 }
 function mount(){
  const root=document.querySelector('.localReader')
  if(!root||!enabled)return
  const pick='<button class="outline" data-read="pick">'+icon('file')+tr('Choose PDF','选择 PDF')+'</button><input hidden type="file" accept="application/pdf">'
  if(!doc){
   const message=pending?tr('Opening PDF…','正在打开 PDF…'):failed?
    tr('Unable to read this file. Choose an accessible, unlocked PDF.','无法读取该文件。请选择可访问且未加密的 PDF。'):
    tr('Select your Core Book PDF on this device. It stays local.','请选择本机上的核心书 PDF。文件仅在本机读取。')
   root.innerHTML='<div class="panel readerPrompt"><p role="status">'+message+'</p>'+(pending?'':pick)+'</div>'
  }else{
   const placeholder=tr('Search chapters, PDF text or a page number','搜索章节、PDF 文字或页码')
   root.innerHTML='<div class="bookBar"><label class="bookQuery">'+icon('search')+'<input type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'" autocomplete="off" value="'+esc(query)+'"></label>'+
    button('localPage:'+number,icon('book')+(number===1?tr('Open book','打开核心书'):tr('Resume · p. ','继续阅读 · 第 ')+number+tr('',' 页')),'outline')+pick+'</div><div class="bookResults">'+contents()+'</div>'
  }
  root.onclick=e=>{
   if(e.target.closest('[data-read=pick]'))root.querySelector('[type=file]').click()
  }
  root.oninput=e=>{
   if(e.target.type==='search'){query=e.target.value;root.querySelector('.bookResults').innerHTML=contents()}
  }
  root.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&e.target.type==='search')root.querySelector('.bookResults .row')?.click()
  }
  root.onchange=e=>{
   if(e.target.type!=='file')return
   const file=e.target.files[0]
   if(!file||!enabled)return
   chosen=file
   number=zoom=1
   load(file)
  }
 }
 function open(n){
  if(!enabled||!doc||!Number.isInteger(n)||n<1||n>doc.numPages)return
  job?.cancel()
  job=null
  number=n
  const ctrl=(key,label,text,disabled)=>'<button data-read="'+key+'" aria-label="'+label+'"'+(disabled?' disabled':'')+'>'+text+'</button>'
  const tools='<div class="tools">'+ctrl('prev',tr('Previous page','上一页'),icon('back'),number===1)+
    '<input type="number" inputmode="numeric" aria-label="'+tr('Page','页码')+'" min="1" max="'+doc.numPages+'" value="'+number+'"><span> / '+doc.numPages+'</span>'+
    ctrl('next',tr('Next page','下一页'),icon('right'),number===doc.numPages)+'<i></i>'+
    ctrl('out',tr('Zoom out','缩小'),'−',zoom===1)+ctrl('in',tr('Zoom in','放大'),'+',zoom===3)+'</div>'
  popup(esc(pageTitle(n)),tools+'<div class="localSheet" id="reader"><p role="status">'+tr('Loading page…','正在载入页面…')+'</p></div>','viewer bookViewer')
  const bar=modal.querySelector('.tools'),input=bar.querySelector('input')
  bar.onclick=e=>{
   const cmd=e.target.closest('[data-read]')?.dataset.read
   if(cmd==='prev'||cmd==='next')open(number+(cmd==='prev'?-1:1))
   if(cmd==='in'||cmd==='out'){zoom+=cmd==='in'?0.5:-0.5;open(number)}
  }
  input.onchange=()=>{
   if(!input.isConnected||!modal.open)return
   const n=input.valueAsNumber
   if(Number.isInteger(n)&&n>=1&&n<=doc.numPages&&n!==number)open(n)
   else input.value=number
  }
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  paint(modal.querySelector('.localSheet'))
 }
 document.getElementById('modal').addEventListener('close',()=>{
  if(!modal.open&&modal.classList.contains('bookViewer')){
   job?.cancel()
   job=null
   mount()
  }
 })
 async function paint(sheet){
  try{
   const pg=await doc.getPage(number)
   if(!sheet.isConnected)return
   const size=pg.getViewport({scale:1})
   const scale=Math.min(2300/Math.max(size.height,size.width),Math.max(1150,sheet.clientWidth*zoom*devicePixelRatio)/size.width)
   const viewport=pg.getViewport({scale}),canvas=document.createElement('canvas')
   canvas.width=Math.ceil(viewport.width)
   canvas.height=Math.ceil(viewport.height)
   canvas.style.width=zoom*100+'%'
   canvas.setAttribute('aria-label',tr('Page ','第 ')+number+tr('',' 页'))
   job=pg.render({canvasContext:canvas.getContext('2d'),viewport})
   await job.promise
   if(sheet.isConnected){sheet.replaceChildren(canvas);job=null}
   pg.cleanup()
  }catch{
   if(sheet.isConnected)sheet.textContent=tr('Unable to display this page.','无法显示此页。')
  }
 }
 return {mount,open,matches,get enabled(){return enabled}}
})()
