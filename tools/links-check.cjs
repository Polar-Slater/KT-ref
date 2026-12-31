const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 const urls=['https://www.warhammer-community.com/en-gb/downloads/kill-team/','https://battlekit.killteam.ru/','https://killteam.cn/']
 const fs=require('node:fs')
 for(const path of ['Windows/Guide.cs','Android/MainActivity.java']){
  const wrapper=fs.readFileSync(path,'utf8')
  for(const url of urls)assert.ok(wrapper.includes('"'+url+'"'))
 }
 await p.reload()
 await click('nav:saved')
 await click('nav:links')
 for(const lang of [0,1]){
  await click('lang:'+lang)
  assert.equal(await p.locator('nav button.on').getAttribute('data-do'),'nav:links')
  assert.equal(await p.locator('nav [data-do="nav:saved"] + button').getAttribute('data-do'),'nav:links')
  assert.equal(await p.locator('main h1').textContent(),lang?'常用链接':'Useful links')
  assert.deepEqual(await p.locator('main a').evaluateAll(links=>links.map(a=>a.href)),urls)
  for(const width of [1440,1341,1280,971,900,761,760,390,360,320]){
   await p.setViewportSize({width,height:width>760?900:800})
   const issues=await p.evaluate(()=>{
    const problems=[]
    const bar=document.querySelector('.bar')
    for(const el of document.querySelectorAll('nav button,.resourceCard,.lang,.search,.brand')){
     const r=el.getBoundingClientRect()
     if(r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1)problems.push(el.innerText)
    }
    if(bar.scrollWidth>bar.clientWidth+1||document.documentElement.scrollWidth>innerWidth)problems.push('page')
    return problems
   })
   assert.deepEqual(issues,[],width+' @ '+lang+' '+issues.join('/'))
   if(width===390||width===1440)await shot('links124-'+width+'-'+lang)
  }
  await p.evaluate(()=>linkUnavailable())
  assert.ok(await p.locator('#linkError').isVisible())
 }
 await click('nav:game')
 await click('nav:links')
 await p.evaluate(()=>window.backAction())
 assert.equal(await p.locator('nav button.on').getAttribute('data-do'),'nav:team')
 console.log('Useful links OK · three destinations, seven tabs, English and Chinese, 320–1440 px')
}
