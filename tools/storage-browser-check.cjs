const assert=require('node:assert/strict')
module.exports=async function(p,click){
 const errors=[],onError=e=>errors.push(e.message)
 p.on('pageerror',onError)
 const key='fieldguide.rosterLibrary.v1'
 async function seed(values){
  await p.evaluate(data=>{
   localStorage.clear()
   for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value))
  },values)
  await p.reload()
  assert.deepEqual(errors,[])
 }
 const read=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
 const prefs={lang:1,team:'battleclade',stars:{},choices:{'battleclade:3':1}}
 await seed({fieldguide:prefs,[key]:[null]})
 assert.deepEqual(await read('fieldguide.invalid'),prefs)
 assert.deepEqual(await read(key+'.invalid'),[null])
 await click('nav:saved')
 assert.deepEqual(errors,[])
 assert.match(await p.innerText('body'),/收藏特工/)
 await click('nav:team')
 await click('save')
 await p.reload()
 assert.deepEqual((await read('fieldguide')).stars,['battleclade:0'])
 assert.deepEqual(await read('fieldguide.invalid'),prefs)

 const examples=await p.evaluate(()=>teams.map(d=>({
  slug:d.slug,id:d.slug,name:d.title[0],roster:exampleRoster(d.slug),equipment:[]
 })))
 const draft={id:'test1',name:'测试 Draft',slug:'inquisitorial-agents',equipment:['u0'],
  roster:{rows:[{from:'death-korps',i:1,k:0}]}}
 const damaged=[null,42,{}, {...draft,name:null},{...draft,slug:'missing'},{...draft,equipment:{}},
  ...[null,{rows:[null]},{rows:[{i:999,k:0}]},{rows:[{i:0,k:0,from:'missing'}]},
   {rows:[],ploys:{}},{rows:[{i:0,k:0,upgrades:1}]}].map(roster=>({...draft,roster}))]
 const stars=[null,{},'missing:0','battleclade:3','battleclade:999','battleclade:0:1','battleclade:01','wrecka-krew:0']
 const mixed=[...damaged,draft,...examples]
 await seed({fieldguide:{...prefs,stars},[key]:mixed})
 await click('nav:saved')
 assert.equal(await p.locator('.savedLine').count(),examples.length+1)
 assert.deepEqual(await read(key+'.invalid'),mixed)
 assert.deepEqual((await read('fieldguide')).stars,['battleclade:3','wrecka-krew:0'])
 await click('go:battleclade:3')
 assert.equal(await p.locator('#choice').inputValue(),'1')
 await click('save')
 await click('lang:0')
 await click('nav:saved')
 assert.match(await p.innerText('body'),/Saved operatives/i)
 await click('lib:load:test1')
 await click('lib:load:test1:yes')
 assert.equal(await p.locator('.member').count(),1)
 await p.reload()
 await click('nav:saved')
 assert.deepEqual((await read('fieldguide')).stars,['wrecka-krew:0'])
 assert.deepEqual((await read(key))[0].roster.rows,draft.roster.rows)
 assert.deepEqual(await read(key+'.invalid'),mixed)
 assert.equal(await p.locator('.savedLine').count(),examples.length+1)
 await seed({})
 p.off('pageerror',onError)
 console.log('Saved favorites, mixed roster recovery and reload checks passed in both languages')
}
