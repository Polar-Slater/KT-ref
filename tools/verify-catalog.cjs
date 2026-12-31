// Refresh the English catalogue used by tools/revisions.py without altering the PDF library.
const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const page=await b.newPage()
  const [res]=await Promise.all([
   page.waitForResponse(async r=>{
    if(!['xhr','fetch'].includes(r.request().resourceType()) || !/(^|\.)warhammer-community\.com$/.test(new URL(r.url()).hostname))return false
    const data=await r.json().catch(()=>null)
    return data?.hits?.some(h=>h.id?.file?.startsWith('eng_') && h.id?.download_categories?.[0]?.slug==='team-rules') || false
   }),
   page.goto('https://www.warhammer-community.com/en-gb/downloads/kill-team/',{waitUntil:'domcontentloaded'})
  ])
  const data=await res.json()
  if(data.totalPages>1 || data.totalHits!==data.hits.length)throw Error('Incomplete catalogue. Check pagination before review.')
  fs.mkdirSync('tmp',{recursive:true})
  fs.writeFileSync('tmp/live-eng.json',JSON.stringify(data))
  console.log('Official downloads:',data.hits.length)
 }finally{await b.close()}
})()
