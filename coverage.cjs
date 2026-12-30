const fs = require('node:fs')
const assert = require('node:assert/strict')
const root = fs.existsSync(__dirname+'/dist/data.js') ? __dirname+'/dist/' : __dirname+'/'
const app = fs.readFileSync(root+'app.js','utf8')
const extract = (start,end) => app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)))
const code = [
 fs.readFileSync(root+'data.js','utf8'),
 extract('function eligible(', "$('totals')"),
 extract('const pool=', 'const hint='),
 extract('function renderVideos()', 'function show('),
 `
 const ids=places.map((_,i)=>i), collectionEl={}, source={}, areas={}, scope={}
 const $=()=>({value:''}), matches=()=>true, net={}, preferB=true, networkHint=''
 const document={createElement:()=>({})},videos={replaceChildren(){this.links=[]},append(a){this.links.push(a)}}
 let id
 assert.equal(new Set([...topics.capitals.rows].flatMap(countryKeys)).size,195)
 for(const key of ['all','million','capitals','heritage','beaches','islands']){
  collectionEl.value=key
  source.value='auto'
  const a=pool()
  if(key==='million'||key==='capitals'){
   const ref=key==='million'?members:[...topics.capitals.rows]
   assert.equal(a.length,key==='million'?511:203)
   assert.deepEqual(new Set(a),new Set(ref))
  }
  for(id of a){
   assert.ok(Math.abs(places[id][3])<=90&&Math.abs(places[id][4])<=180)
   videos.innerHTML=''
   renderVideos()
   if(ready(id))assert.ok(videos.innerHTML.includes('直链'))
   else{
    assert.equal(videos.links.length,3)
    for(const link of videos.links)assert.match(decodeURIComponent(link.href),/Vlog|vlog/)
   }
  }
  source.value='only'
  const b=pool()
  for(id of b){
   assert.ok(a.includes(id))
   videos.innerHTML=''
   renderVideos()
   assert.ok(videos.innerHTML.includes('bilibili.com/video/')&&!videos.innerHTML.includes('youtube.com'))
  }
  console.log(key,'可抽',a.length,'有直链',a.filter(ready).length,'仅 B 站',b.length)
 }
 `
].join('\n')
require('node:vm').runInNewContext(code,{console,assert})
