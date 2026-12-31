const assert=require('node:assert/strict')
module.exports=async function(p,click,shot){
 await p.evaluate(()=>localStorage.clear())
 await p.reload()
 await p.setViewportSize({width:1340,height:1000})
 await click('lang:0');await click('tab:1')
 await click('archetype:destroy')
 assert.equal(await p.locator('.tacTile').count(),3)
 await click('topic:trophy')
 assert.match(await p.innerText('.ruleArticle'),/Trophies/i)
 await click('refClose')
 await click('archetype:all')
 await shot('tacsEN')
 await click('tab:2')
 await shot('ploysEN')
 await click('teams')
 await p.fill('#q','battleclade')
 await click('go:battleclade:0')
 await click('tab:3')
 assert.match(await p.innerText('.intelGrid'),/0 AP/)
 await click('gear:16')
 await click('recentTeam:wrecka-krew')
 assert.equal(await p.evaluate(()=>tab),3)
 await click('recentTeam:battleclade')
 assert.equal(await p.locator('[data-do="gear:16"].added').count(),1)
 await click('lang:1')
 await shot('teamEquipmentZH')
 await p.setViewportSize({width:390,height:844})
 await click('tab:6')
 await shot('tacsZH')
 await click('archetype:recon')
 await click('lang:0')
 assert.equal(await p.locator('.tacTile').count(),3)
 await p.reload()
 assert.equal(await p.locator('[data-do="recentTeam:wrecka-krew"]').count(),1)
 await p.setViewportSize({width:1340,height:1000})
 await click('teams')
 await p.fill('#q','angels of death')
 await click('go:angels-of-death:0')
 await click('tab:2')
 await shot('quickEN')
 await p.setViewportSize({width:390,height:844})
 await click('lang:1')
 await click('tab:3')
 await p.locator('.ruleDeck.kind4').evaluate(el=>el.scrollIntoView({block:'start'}))
 await shot('quickZH')
 await p.setViewportSize({width:320,height:800})
 const result=await p.evaluate(()=>{
  const compare=(actual,exp)=>{if(JSON.stringify(actual)!==JSON.stringify(exp))throw Error(JSON.stringify(actual))}
  const blades=arr=>teamOptions('blades-of-khaine',arr.map(i=>({i})))
  compare(blades([0,1,1,1,1,3,3,5]),['destroy','security'])
  compare(blades([4,5,5,5,3,3,3,3]),['destroy','recon','infiltration'])
  compare(teamOptions(ia).length,4)
  compare(teamOptions('exaction-squad'),['security','destroy'])
  compare(teamOptions('wrecka-krew'),['security','destroy'])
  compare(teamOptions('battleclade'),['infiltration','recon'])
  const ids=Object.values(tacGroups).flatMap(g=>g.ids)
  compare(new Set(ids).size,12)
  for(const n of ids)compare(topicById.get(tacTopics[n]).name.map(s=>s.split(' · ')[1]),tacNames[n])
  for(const [s,obj] of Object.entries(teamReminders))for(const key of Object.keys(obj)){
   if(!get(s).rules.some(r=>r.name[0]===key))throw Error('Missing rule '+key)
  }
  const box=document.createElement('div')
  box.innerHTML=tacPicker({slug:'battleclade'},1,4)
  compare(box.querySelector('select').value,'4')
  compare(box.querySelectorAll('option').length,13)
  compare(!!box.querySelector('.tacMismatch'),true)
  box.innerHTML=tacPicker({slug:'wrecka-krew'},0,4)
  compare(!!box.querySelector('.tacMismatch'),false)
  let cards=0,summaries=0,added=0,reviewed=0
  compare(Object.keys(quickNotes).length,48)
  const bladefins=get('murderwing').rules.findIndex(r=>r.name[0]==='BLADEFINS')
  for(const text of quickNotes.murderwing[bladefins]){
   if(!/(^|[^0-9])D3\+1/.test(text))throw Error('Bladefins must use the English damage value')
  }
  for(const d of teams){
   team=d;idx=0;tacFilter='all'
   for(lang=0;lang<2;lang++){
    for(tab of [1,2,3,6]){
     render()
     if(main.innerText.includes('undefined')||document.documentElement.scrollWidth>innerWidth+1)throw Error(d.slug+' '+lang+' '+tab)
     if(tab===2||tab===3){
      for(const kind of tab===2?[2,3]:[4]){
       const deck=main.querySelectorAll('.ruleDeck.kind'+kind+' .intelCard')
       compare(deck.length,4)
       for(const article of deck){
        const index=+article.querySelector('[data-do^="card:"]').dataset.do.split(':').pop()
        const key=d.slug+' '+index+' '+lang
        compare(d.rules[index].kind,kind)
        const el=article.querySelector('.intelNote p')
        if(!el?.offsetHeight||!(lang?/[一-鿿]/:/[a-z]/i).test(el.innerText))throw Error('Missing summary '+key)
        summaries++
        if(quickNotes[d.slug]){
         compare(el.textContent,quickNotes[d.slug][index][lang])
         added++
         if(forCard(d,'rule',index).length){
          if(!el.closest('.ruling'))throw Error('Unmarked ruling '+key)
          reviewed++
         }
        }
       }
      }
     }
     if(tab===6){
      const count=main.querySelectorAll('.tacTile').length
      compare(count,teamOptions(d.slug).length*3)
      cards+=count
     }
    }
   }
  }
  compare([summaries,added,reviewed],[1200,1152,148])
  return {teams:teams.length,cards,summaries,added,reviewed}
 })
 console.log('Team guide, bilingual cards, mobile layout, recent teams, Aspect ties and mission options',result)
}
