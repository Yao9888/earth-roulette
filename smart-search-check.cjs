const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/'
const context=vm.createContext({URL,decodeURIComponent,encodeURIComponent})
vm.runInContext(['data.js','knowledge.js','smart-search.js'].map(x=>fs.readFileSync(dir+x,'utf8')).join('\n')+';globalThis.snapshot={places,topics,smartSearchKind,smartSearchOptions,smartBases,smartCanOpen}',context)
const {places,topics,smartSearchKind,smartSearchOptions,smartBases,smartCanOpen}=context.snapshot
let cases=0
for(const [i,p] of places.entries()){
 const relevant=['all',...Object.entries(topics).filter(([k,t])=>t.rows.has(i)).map(([k])=>k)]
 for(const k of relevant)for(const platform of ['b','y']){
  const a=smartSearchOptions(i,platform,k),base=smartBases(i)
  assert.ok(a.length>=5&&a.length<=6,p[1]+' '+k)
  assert.equal(new Set(a.map(x=>x.query)).size,a.length,p[1])
  for(const opt of a){
   const url=new URL(opt.url)
   assert.equal(url.hostname,platform==='b'?'search.bilibili.com':'www.youtube.com')
   assert.equal(url.searchParams.get(platform==='b'?'keyword':'search_query'),opt.query)
   if(platform==='y'){
    assert.ok(opt.query.startsWith(base.y),p[1]+' '+opt.query)
    assert.doesNotMatch(opt.query,/中文|English|[一-鿿]/)
   }else assert.ok(opt.query.startsWith(base.b)||opt.query.startsWith(base.y),p[1]+' '+opt.query)
   assert.ok(opt.label.length>1&&opt.query.length<180)
  }
  cases++
 }
}
const id=en=>places.findIndex(p=>p[1]===en)
const queries=(en,p='y',k='all')=>smartSearchOptions(id(en),p,k).map(x=>x.query).join(' | ')
for(const en of ['Machu Picchu','Baalbek','Pompeii Ruins','Petra']){assert.match(queries(en),/ruin|archaeolog|historic/i);assert.doesNotMatch(queries(en),/street life|food market/)}
assert.match(queries('Kunming'),/Dianchi Lake/)
assert.match(queries('Lake Baikal'),/lake|ice/i)
assert.doesNotMatch(queries('Lake Baikal'),/street life|food market/)
assert.match(queries('Huangling Wuyuan'),/autumn harvest|village/)
assert.match(queries('Longyearbyen'),/town|settlement/)
assert.match(queries('Daintree Rainforest'),/rainforest/)
assert.match(queries('Niagara Falls'),/waterfall|Horseshoe Falls/)
assert.match(queries('Otite'),/Otite Okene Kogi State Nigeria/)
assert.doesNotMatch(queries('Otite'),/city tour|street markets/)
const duplicates=new Map()
for(const [i,p] of places.entries()){if(!duplicates.has(p[0]))duplicates.set(p[0],[]);duplicates.get(p[0]).push(i)}
for(const [cn,ids] of duplicates){if(ids.length<2)continue;for(const platform of ['b','y'])assert.equal(new Set(ids.map(i=>smartSearchOptions(i,platform)[0].query)).size,ids.length,cn)}
const last={at:1000,platform:'b',query:'test'}
assert.equal(smartCanOpen({at:-Infinity,query:'',platform:''},0,'b','test'),true)
assert.equal(smartCanOpen(last,2000,'y','other'),false)
assert.equal(smartCanOpen(last,4000,'b','test'),false)
assert.equal(smartCanOpen(last,4000,'b','different'),true)
assert.equal(smartCanOpen(last,9000,'b','test'),true)
const script=fs.readFileSync(dir+'smart-search.js','utf8')
assert.doesNotMatch(script,/\b(fetch|XMLHttpRequest|setInterval|sendBeacon)\s*\(/)
console.log('Smart search:',places.length,'locations;',cases,'platform/location/topic cases passed.')
