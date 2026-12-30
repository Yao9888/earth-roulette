const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const root=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/'
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync(root+'data.js','utf8')+';globalThis.snapshot={places,regions,topics,videoSearchCountries}',ctx)
const {places,regions,topics,videoSearchCountries}=ctx.snapshot
const records=JSON.parse(fs.readFileSync(__dirname+'/catalog-sources.json','utf8'))
const ids=new Map(places.map((p,i)=>[p[1],i]))
assert.equal(ids.size,places.length)
assert.equal(places.length,regions.length)
for(const r of records){
 assert.ok(/^https:\/\//.test(r.source)&&/^https:\/\//.test(r.coordinateSource),r.en)
 const i=ids.get(r.en);assert.notEqual(i,undefined,r.en)
 const p=places[i]
 assert.equal(p[0],r.cn);assert.equal(p[2],r.country);assert.equal(p[3],r.lat);assert.equal(p[4],r.lon)
 assert.equal(regions[i],r.region)
 for(const k of r.topics)assert.ok(topics[k]?.rows.has(i),r.en+' '+k)
 for(const f of r.films)assert.ok(p.slice(5).some(v=>v[0]===f[0]),r.en+' '+f[0])
 assert.ok(p.length>5,r.en)
}
console.log('Catalog sources checked:',records.length,'records;',places.length,'unique locations.')
