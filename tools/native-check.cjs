const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear())
 const unwanted=[]
 p.on('request',r=>{if(/\.pdf$|\/pdfs\/|\/vendor\/pdf\./i.test(r.url()))unwanted.push(r.url())})
 await p.reload()
 const result=await p.evaluate(()=>{
  let pages=0,cards=0
  const images=new Set()
  for(const [s,editions] of Object.entries(nativeLibrary)){
   const d=get(s)
   if(editions[0].length!==editions[1].length)throw Error('Translation count '+s)
   for(const [l,entries] of editions.entries()){
    if(entries.length<d.pages[l])throw Error('Missing page '+s)
    for(const [i,entry] of entries.entries()){
     const html=nativeBody(d,i+1,null,l)
     if(!html.includes('nativePage')||/undefined|\ufffd|<canvas|<iframe|<embed/.test(html))throw Error(s+' '+l+' '+(i+1))
     for(const [kind,value] of entry.flat())if(kind==='img')images.add(value)
     pages++
    }
    for(const [kind,items] of [['rule',d.rules||[]],['op',d.ops||[]]]){
     for(const [n,item] of items.entries())for(const [type,pos] of [[kind,item.at],['back',item.back]]){
      if(!pos)continue
      const html=nativeBody(d,pos[0],pos[1]==null?null:[type,pos[1],n],l)
      if(!html.includes('nativePage')||!html.includes('</article>'))throw Error([s,l,type,n])
      cards++
     }
    }
   }
  }
  return {pages,cards,images:[...images]}
 })
 assert.equal(result.pages,1586)
 for(const name of result.images)assert(require('fs').existsSync('app/img/reference/'+name+'.jpg'),name)
 for(const width of [320,390,1280]){
  await p.setViewportSize({width,height:800})
  for(const [s,num] of [['wrecka-krew',1],['kill-team-lite-rules',2],['warcom-core-rules',4],['ops-companion',10],['ops-log',2],['sanctifiers',15]]){
   await p.evaluate(([s,num])=>action('doc:'+s+':'+num),[s,num])
   for(const l of [0,1]){
    if(l)await click('switch')
    assert(await p.evaluate(l=>{
     const r=document.querySelector('#reader')
     return currentDoc.l===l&&r.clientHeight>130&&r.scrollWidth<=r.clientWidth+1&&!r.querySelector('canvas')&&r.innerText.trim().length>6
    },l),[s,num,width,l].join(' '))
   }
   if(s==='ops-companion'){
    await p.locator('#reader img').first().evaluate(el=>el.decode())
    await click('zoom:1')
    assert(await p.evaluate(()=>currentDoc.zoom>1))
    await p.selectOption('#nativeJump','11')
    assert.equal(await p.evaluate(()=>currentDoc.p),11)
    await click('turn:-1')
    assert.equal(await p.evaluate(()=>currentDoc.p),10)
   }
   await click('close')
  }
 }
 await p.evaluate(()=>action('doc:deathwatch:2'))
 const melta=p.locator('#reader tbody tr').filter({hasText:'Melta bomb'}).first()
 assert.deepEqual((await melta.locator('.chip').allTextContents()).slice(-2),['Limited 1','Piercing 2'])
 await click('close')
 await p.evaluate(()=>action('search'))
 await p.fill('#q','timesplinter')
 await p.locator('.results [data-do="doc:hierotek-circle:1"]').click({timeout:3000})
 assert.match(await p.innerText('#reader'),/TIMESPLINTER/i)
 await click('close')
 assert.deepEqual(unwanted,[])
 console.log('Native pages',result.pages,'card links',result.cards,'illustrations',result.images.length,'no PDF requests')
}
