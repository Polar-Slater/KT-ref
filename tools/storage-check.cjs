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
console.log('Saved data recovery checks passed')


