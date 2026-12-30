const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/'
const e=vm.createContext({})
vm.runInContext(['data.js','knowledge.js','encyclopedia.js'].map(x=>fs.readFileSync(dir+x,'utf8')).join('\n')+';globalThis.snapshot={places,knowledgeById,encyclopediaById}',e)
const {places,knowledgeById,encyclopediaById}=e.snapshot
assert.equal(encyclopediaById.size,places.length)
let wiki=0,other=0;const revisions=new Map()
for(const p of places){
 const id=p[1],c=encyclopediaById.get(id)
 assert.ok(c&&c.summary&&/[\u3400-\u9fff]/.test(c.summary),id)
 assert.ok(Array.isArray(c.facts)&&c.facts.length>=1,id)
 assert.ok(c.facts.every(([label,line])=>label&&line&&/[\u3400-\u9fff]/.test(line)),id)
 assert.ok(knowledgeById.get(id).sources.length,id)
 if(c.source){
  wiki++;assert.ok(/^https:\/\/(?:zh|en|id)\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/.test(c.source.url),id)
  assert.ok(c.source.revision&&c.source.title&&c.source.match,id)
  const key=c.source.lang+':'+c.source.revision
  assert.ok(!revisions.has(key),id+' shares encyclopedia revision with '+revisions.get(key));revisions.set(key,id)
 } else{
  other++;assert.ok(c.sources?.length&&c.sources.every(([label,url])=>label&&url.startsWith('https://')),id)
 }
}
console.log('Encyclopedia cards:',places.length,'Wikipedia:',wiki,'other authoritative:',other)
