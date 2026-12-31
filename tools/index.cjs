const { chromium } = require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage();
p.on('response',async r=>{if(r.request().resourceType()==='fetch'||r.request().resourceType()==='xhr'){if(r.url().includes('/api/search/'))console.log(r.request().postData()); if(r.url().includes('warhammer-community.com')){let body=await r.text().catch(()=> ''); if(body.includes('.pdf'))fs.writeFileSync('tmp/links'+body.length+'.json',body)}}})
await p.goto('https://www.warhammer-community.com/en-gb/downloads/kill-team/',{waitUntil:'domcontentloaded',timeout:22000})
await p.waitForTimeout(1800);console.log((await p.locator('a[href*=pdf]').first().getAttribute('href',{timeout:1000}).catch(()=>null)),(await p.locator('select').evaluateAll(ls=>ls.map(el=>el.outerHTML.slice(0,800)))));console.log((await p.locator('body').innerHTML()).split('Download language:').pop().slice(0,900))

}finally{await b.close()}
})()

