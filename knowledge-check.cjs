const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/'
const env=vm.createContext({})
vm.runInContext(['data.js','knowledge.js'].map(x=>fs.readFileSync(dir+x,'utf8')).join('\n')+';globalThis.snapshot={places,details,topics,knowledgeCards,knowledgeById}',env)
const {places,details,topics,knowledgeCards,knowledgeById}=env.snapshot
assert.equal(knowledgeCards.length,places.length)
assert.equal(knowledgeById.size,places.length)
for(const [i,p] of places.entries()){
 const c=knowledgeById.get(p[1]);assert.ok(c,p[1])
 assert.ok(c.intro.length>=18&&/[\u3400-\u9fff]/.test(c.intro),p[1])
 assert.ok(c.facts.length>=3&&c.sources.length>=1,p[1])
 assert.ok(c.facts.every(([l,v])=>l&&v),p[1])
 assert.ok(c.sources.every(([l,u])=>l&&/^https:\/\//.test(u)),p[1])
 assert.equal(c.checked,'2026-12-30')
 if(details[i])assert.ok(c.sources.some(([l,u])=>u.includes('WUP2025-F21')),p[1])
 if(topics.capitals.rows.has(i))assert.ok(c.sources.some(([l,u])=>u.includes('WUP2025-F20')),p[1])
 if(['Phuket','Pingtan','Niagara Falls','Victoria Falls','Baalbek','Anuradhapura','Fatehpur Sikri','Palmyra'].includes(p[1]))assert.ok(!c.facts.some(([l])=>l.includes('城市人口（UN')),p[1])
}
console.log('Knowledge cards checked:',places.length,'of',places.length,'locations, all Chinese and source-linked.')
