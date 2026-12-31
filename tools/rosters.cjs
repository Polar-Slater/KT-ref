const fs=require('fs'),assert=require('node:assert/strict')
const code=['data','rules','selection','examples','validate'].map(n=>fs.readFileSync('app/'+n+'.js','utf8')).join('\n')
eval(code+"\nconst get=s=>DB.find(t=>t.slug===s),uni=get('universal-equipment');"+'\n('+run.toString()+')()')
function run(){
 // use the same data as both shells
 const teams=DB.filter(d=>d.team)
 initSelection()
 assert.equal(teams.length,50)
 assert.equal(priority({updated:['30/11/2025','02/01/2026']}),1)
 assert.equal(priority({updated:['09/12/2026','09/12/2026']}),0)
 assert.equal(priority({updated:['01/01/2026','31/12/2025']}),0)
 assert.match(get('death-korps').ops[2].wp[1][0][2],/4\+/)
 assert.match(get('imperial-navy-breachers').ops[7].wp[1][0][0],/热熔/)
 assert.equal(get('plague-marines').ops[2].wp[1][0][0],'爆矢手枪')
 assert.equal(get('plague-marines').ops[6].wp[1].length,2)
 assert.equal(get('hand-of-the-archon').ops[8].stats[1][3],'9')
 let options=0,profiles=0
 for (const t of teams){
  const s=t.slug,st=exampleRoster(s)
  const check=(x,gear=[])=>inspectRoster(t,x,gear)
  assert.ok(check(st).ok,s+': '+check(st).errors.join(', '))
  assert.ok(inspectRoster(t,st,[],1).ok)
  assert.ok(!check(newRoster()).ok)
  assert.equal(itemList(t).length,15)
  for(const {key} of itemList(t))assert.equal(check(st,[key]).ok,key!=='MUTOID VERMIN',s+'/'+key)
  assert.ok(!check({...st,rows:st.rows.slice(1)}).ok)
  assert.ok(!check({...st,rows:[...st.rows,st.rows[0]]}).ok)
  assert.ok(!check(st,['u1','u1']).ok)
  assert.ok(!check(st,['wrong']).ok)
  assert.ok(!check(st,['u0','u1','u2','u3','u4','u5']).ok)
  assert.ok(check(st,['u0','u1','u2','u3']).ok,s)
  for(const [i,o] of t.ops.entries()){
   profiles++
   assert.deepEqual(o.stats[0],o.stats[1])
   assert.equal(o.wp[0].length,o.wp[1].length)
   for(const [j,w] of o.wp[0].entries()){
    const zh=o.wp[1][j]
    assert.deepEqual(w.slice(1,4),zh.slice(1,4),s+' '+i+' '+j)
    assert.deepEqual((w[4].match(/\d+/g)||[]).sort(),(zh[4].match(/\d+/g)||[]).sort(),s+' '+i+' '+j)
   }
   for(const k of (layouts[s][i]||[0]).keys()){
    options++
    for(const l of [0,1]){
     const rows=weaponRows(t,i,k,l)
     assert.equal(rows.length,new Set(rows).size)
     for(const j of o.wp[l].keys())assert.ok((layouts[s][i]||[0]).some((_,a)=>weaponRows(t,i,a,l).includes(j)),s+' unreachable row '+j)
     for(const j of rows)assert.ok(o.wp[l][j],s+'/'+i+'/'+j)
    }
   }
  }
 }
 console.log(teams.length,'teams,',profiles,'profiles,',options,'combinations including fixed kits')
 for(const [s,i,k] of [['battleclade',4,1],['wrecka-krew',1,0],['deathwatch',3,0],['brood-brothers',12,0],['scout-squad',1,0],['warpcoven',1,0]]){
  const st=exampleRoster(s),x=st.rows.find(r=>r.i===i&&r.k===k)
  assert.ok(x);x.k=999;assert.ok(!inspectRoster(get(s),st,[]).ok)
 }
 function test(s,edit,ok=false,eq=[]){
  const st=exampleRoster(s)
  edit(st,st.rows)
  for(const lang of [0,1]){
   const out=inspectRoster(get(s),st,eq,lang)
   assert.equal(out.ok,ok,s+' '+out.errors.join(', '))
  }
 }
 test('battleclade',(_,a)=>a[8].k=0)
 test('battleclade',(_,a)=>a[4].k=1)
 test('warpcoven',(_,a)=>a[1].trait=0)
 test('warpcoven',(_,a)=>a[1].k=a[0].k=2)
 test('warpcoven',(_,a)=>a.splice(4,1,{i:9,k:0},{i:9,k:1}),true)
 test('legionaries',(_,a)=>a.find(r=>r.i===3).trait=1)
 test('brood-brothers',(_,a)=>a.splice(-1,1,{i:11,k:0},{i:13,k:0},{i:13,k:0}),true)
 test('brood-brothers',(_,a)=>a.splice(-1,1,{i:10,k:0},{i:8,k:0},{i:8,k:0}))
 test('death-korps',(st,a)=>{a.pop();st.ploys.push(get('death-korps').rules.find(r=>r.kind===2).name[0])},true)
 test('ratlings',(_,a)=>a[2]={i:9,k:0})
 test('ratlings',(st,a)=>{a[2]={i:9,k:0};st.ploys.push(get('ratlings').rules.find(r=>r.kind===2).name[0])},true)
 test('imperial-navy-breachers',(_,a)=>a[10]={i:1,k:0})
 test('exodite-dragon-masters',(_,a)=>a[0].upgrades=[8,9],true)
 test('exodite-dragon-masters',(_,a)=>a[1].upgrades=[8,9])
 test('chaos-cult',(_,a)=>a[6].i=5)
 test('gellerpox-infected',(_,a)=>{for(let j=0;j<8;j++)a.push({i:6,k:0})},false,['MUTOID VERMIN','MUTOID VERMIN'])
 test('gellerpox-infected',(_,a)=>{for(let j=0;j<4;j++)a.push({i:6,k:0})},true,['MUTOID VERMIN'])
 const requisitioned=(from,i,n)=>Array.from({length:n},()=>({i,k:0,from}))
 for(const [from,i,n] of [['death-korps',8,6],['exaction-squad',10,5],['kasrkin',6,5],['imperial-navy-breachers',1,5],[undefined,11,5],[undefined,16,5]]){
  test(ia,(_,a)=>a.splice(7,5,...requisitioned(from,i,n)),true)
 }
 test(ia,(_,a)=>{a.splice(7,5,...requisitioned('death-korps',8,6));a[7].i=7})
 test(ia,(_,a)=>{a.splice(7,5,...requisitioned(undefined,11,5));a[7].i=16})
 test(ia,(_,a)=>{a.splice(6,6,{i:10,k:1},...requisitioned('kasrkin',6,5));a[7]={i:3,k:3,from:'kasrkin'}})
 test('phobos-strike-team',()=>{},false,['ADDITIONAL UTILITY GRENADES','u6'])
 test('wyrmblade',()=>{},false,['EXPLOSIVE TRAPS','u3'])
 test('celestian-insidiants',st=>st.variants.u6=1,false,['PSYK-OUT GRENADES','u6'])
 test('celestian-insidiants',st=>st.variants.u6=0,true,['PSYK-OUT GRENADES','u6'])
 for(const s of ['ratlings','hearthkyn-salvagers','deathwatch','spectre-squad','elucidian-starstriders'])
  test(s,st=>st.consideration=true,true,['u0','u1','u2','u3','u4'])
 test('spectre-squad',()=>{},false,['u2','u3','u6','u7','u8'])
 console.log('Passed bilingual composition, weapon, equipment and requisition checks')
}
