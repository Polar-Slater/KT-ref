const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const text=fs.readFileSync('app/reference.js','utf8'),source=text.slice(0,text.indexOf(String.fromCharCode(10)+'}')+2)
const values=new Map(),localStorage={getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,v)}
const context=vm.createContext({localStorage,console:{warn(){}}})
vm.runInContext(source,context)
const read=(key,fallback)=>context.readSavedCollection(key,fallback)
assert.equal(JSON.stringify(read('missing',{})),'{}')
values.set('valid','{"roster":1}');assert.equal(read('valid',{}).roster,1)
for(const raw of ['{broken','null','[]','42']){
 values.clear();values.set('game',raw)
 assert.equal(JSON.stringify(read('game',{})),'{}')
 assert.equal(values.get('game.invalid'),raw)
 assert.equal(values.get('game'),raw)
}
values.clear();values.set('pins','{}');assert.equal(JSON.stringify(read('pins',[])),'[]');assert.equal(values.get('pins.invalid'),'{}')
const clean=list=>list.includes(null)?list.filter(x=>x!==null):list
const readList=()=>context.readSavedCollection('list',[],clean)
values.set('list','[1]')
assert.equal(JSON.stringify(readList()),'[1]')
assert(!values.has('list.invalid'))
values.set('list','[null,1]')
assert.equal(JSON.stringify(readList()),'[1]')
assert.equal(values.get('list'),'[null,1]')
values.set('list','[2,null]')
assert.equal(JSON.stringify(readList()),'[2]')
assert.equal(values.get('list.invalid'),'[null,1]')
values.delete('list.invalid')
localStorage.setItem=()=>{throw Error('Storage full')}
assert.equal(JSON.stringify(readList()),'[2]')
console.log('Saved data recovery checks passed')


