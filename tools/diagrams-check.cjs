const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear())
 await p.reload()
 await p.setViewportSize({width:1280,height:960})
 await click('nav:core');await click('lang:0');await click('core:0')
 await click('refGroup:-3')
 const ids=await p.evaluate(()=>Array.from(ruleFigures.keys()))
 assert.equal(await p.locator('main .fieldRows [data-do^="topic:"]').count(),ids.length)
 await click('topic:terrain')
 await shot('terrainEN')
 await click('refDiagram:2')
 await click('refLang')
 assert.equal(await p.innerText('.dgOptions [aria-pressed=true]'),'制高点')
 await click('refClose')
 await p.setViewportSize({width:390,height:844})
 await click('lang:1')
 await click('topic:cover')
 await shot('diagramCoverZH')
 await click('refDiagram:2')
 await click('refLang')
 assert.equal(await p.innerText('.dgOptions [aria-pressed=true]'),'Close shot')
 await click('refClose')
 await click('topic:climb');await shot('diagramClimbZH');await click('refClose')
 await click('lang:0')
 await click('topic:target');await shot('diagramSightEN');await click('refClose')
 await click('topic:obscure');await shot('diagramHeavyEN');await click('refClose')
 for(const width of [320,1280]){
  await p.setViewportSize({width,height:850})
  const results=await p.evaluate(()=>{
   let count=0,errors=[]
   for(const [id,f] of ruleFigures)for(const l of [0,1]){
    action('topic:'+id);ruleLang=l;paintReference()
    for(const [n,ex] of f.cases.entries()){
     count++
     rulePanel.querySelector('[data-do="refDiagram:'+n+'"]').click()
     const fig=rulePanel.querySelector('.ruleDiagram')
     if(fig.querySelector('figcaption').textContent!==ex[l+2]||fig.querySelector('[aria-pressed=true]').textContent!==ex[l]||/undefined|NaN/.test(fig.innerHTML))throw Error('Example '+id+n)
     const svg=fig.querySelector('svg')
     if(svg.clientWidth<230||svg.clientHeight<120||rulePanel.scrollWidth>rulePanel.clientWidth+1)throw Error('Layout '+id+' '+l)
     for(const el of svg.querySelectorAll('text')){
      const bounds=svg.getBoundingClientRect(),r=el.getBoundingClientRect()
      if(r.left<bounds.left||r.right>bounds.right||r.top<bounds.top||r.bottom>bounds.bottom)errors.push([id,el.textContent])
     }
    }
    rulePanel.close()
   }
   return {count,errors}
  })
  console.log('Diagram renders',width,ids.length,results.count,results.errors)
  assert.deepEqual(results.errors,[])
 }
}
