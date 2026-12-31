const assert=require('node:assert/strict')
module.exports=async function checkRevisions(p,click,shot){
 const result=await p.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m)}
  const initialLanguage=lang
  let count=0,extra=0
  for(const [slug,items] of Object.entries(revisions)){
   const d=get(slug)
   check(d.team&&items.length,slug)
   for(lang=0;lang<2;lang++){
    const panel=reviewPanel(d)
    check(panel.includes(items[0][lang+1].slice(0,6)),slug)
    check(!panel.includes('undefined'),slug)
    for(const [keys,en,zh] of items){
     for(const key of keys){
      const n=Number(key.slice(1))
      if(key[0]==='o'){
       const row={i:n,k:0},r={...newRoster(),rows:[row]}
       previewMember(0,r,[],d)
       check(modal.innerText.includes(lang?zh:en),slug+key)
       action('readProfile:'+slug+':'+n)
      }else{
       action('card:'+slug+':rule:'+n)
       check(modal.querySelector('.currentRule')?.innerText.includes(lang?zh:en),slug+key)
      }
      check(!modal.innerHTML.includes('undefined'),slug+key)
      count++
     }
    }
   }
  }
  lang=initialLanguage
  for(const [slug,ops] of Object.entries(separateActions))for(const [i,slots] of Object.entries(ops)){
   const d=get(slug)
   check(actionLinks(d,i).includes('extraCard:'),slug)
   for(const [pn,j] of slots){
    check(pn>=1&&pn<=Math.min(...d.pages)&&j>=0&&j<4,'bbox');extra++
   }
  }
  const b=get('celestian-insidiants')
  check(b.rules[10].name[1]==='苦难与牺牲'&&b.rules[11].name[1]==='神圣强韧','CN titles')
  for(const i of [10,11])check(cardSlot(b,'rule',b.rules[i].at[1],i,1)===b.rules[21-i].at[1]&&b.rules[i].at[0]===b.rules[21-i].at[0],'CN slot')
  const g=makeBattle(get('hearthkyn-salvagers'),{rows:[{i:9,k:0}]},[])
  addOpponent(g,{slug:'hearthkyn-salvagers',roster:{rows:[{i:9,k:0}]},equipment:[]})
  beginSequence(g);g.flow.phase=2;g.initiative=1;advancePhase(g)
  check(String(g.cp)==='4,4','Lugger first turn CP')
  newTurn(g);g.initiative=1;advancePhase(g)
  check(String(g.cp)==='6,5','Lugger extra CP is once')
  modal.close();return {count,extra,teams:Object.keys(revisions).length}
 })
 assert.equal(result.teams,49);assert.equal(result.extra,8)
 await p.setViewportSize({width:390,height:844})
 const use=cmd=>p.evaluate(c=>action(c),cmd)
 await use('lang:1');await use('go:angels-of-death:0');await click('tab:4')
 await click('card:angels-of-death:rule:2')
 assert.match(await p.innerText('.currentRule'),/防御骰 5\+/)
 await click('reviewLang:angels-of-death:2')
 assert.match(await p.innerText('.currentRule'),/defence rolls of 5\+/)
 await click('close')
 await use('go:celestian-insidiants:0');await click('lang:1')
 await click('tab:2');await click('card:celestian-insidiants:rule:10');await click('rawRule:celestian-insidiants:10')
 await p.waitForSelector('#reader .nativePage',{timeout:9000});await shot('correctedCN')
 await click('close')
 await use('go:hierotek-circle:2');await click('tab:4')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await shot('updatesZH')
 await click('readProfile:hierotek-circle:2')
 await click('extraCard:hierotek-circle:2:0')
 await p.waitForSelector('#reader .nativePage',{timeout:9000});await shot('extraAction')
 await click('close');await use('go:warpcoven:0');await click('lang:0')
 await p.setViewportSize({width:1340,height:960});await click('tab:4')
 await shot('updatesEN')
 await click('englishLog:warpcoven');await p.waitForSelector('#reader .nativePage',{timeout:9000})
 assert.equal(await p.evaluate(()=>currentDoc.l),0);await click('close')
 console.log('Verified bilingual rulings, Necron action panels and source links',result)
}
