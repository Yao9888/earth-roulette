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
 function renderSmartSearch(){}
 const $=()=>({value:''}), matches=()=>true, net={}, preferB=true, networkHint=''
 const document={createElement:()=>({})},videos={replaceChildren(){this.links=[]},append(a){this.links.push(a)}}
 let id
 assert.equal(new Set([...topics.capitals.rows].flatMap(countryKeys)).size,195)
 assert.equal([...topics.capitals.rows].filter(ready).length,203)
 assert.equal(places.length,977)
 assert.equal(members.filter(ready).length,510)
 for(const g of series.slice(1))for(const [k] of g[1])assert.ok([...topics[k].rows].every(ready),k)
 assert.deepEqual(places.filter((p,i)=>!ready(i)).map(p=>p[1]),['Otite'])
 assert.match(videoSearchQueries(places.findIndex(p=>p[1]==='Otite')).walk,/Otite Okene Kogi State Nigeria/)
 for(const [i,p] of places.entries()){
  for(const f of p.slice(5))assert.match(f[0],/^(BV[A-Za-z0-9]{10}|[A-Za-z0-9_-]{11})$/)
  const q=videoSearchQueries(i)
  assert.ok(q.walk.length>0&&q.travel.length>0&&q.b.includes(p[0]))
  assert.doesNotMatch(q.walk+' '+q.travel,/中文|English|[一-鿿]/)
 }
 const byName=(cn,country)=>places.findIndex(p=>p[0]===cn&&p[2]===country)
 assert.match(videoSearchQueries(byName('圣约翰','安提瓜和巴布达')).walk,/Antigua/)
 assert.match(videoSearchQueries(byName('罗索','多米尼克')).walk,/Dominica/)
 assert.match(videoSearchQueries(byName('大峡谷国家公园','美国')).travel,/Grand Canyon.*travel documentary/)
 for(const key of ['all',...series.flatMap(g=>g[1].map(row=>row[0]))]){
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
    const urls=videos.links.map(link=>decodeURIComponent(link.href))
    assert.match(urls[0],/bilibili/)
    for(const url of urls.slice(1)){
     assert.match(url,/youtube/)
     assert.doesNotMatch(url,/中文|English|[一-鿿]/)
     assert.match(url,/walking tour|travel vlog|travel documentary/)
    }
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
