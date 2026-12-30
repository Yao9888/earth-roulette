const fs = require('node:fs')
const vm = require('node:vm')
const data = fs.readFileSync(__dirname + '/data.js', 'utf8')
vm.runInNewContext(data + `
const ids = places.map((_, i) => i)
function report(label, rows) {
  const list = [...rows]
  console.log(label, list.filter(ready).length, '/', list.length)
}
report('常规可抽 / 总计', ids)
report('百万级城市', members)
for (const key of ['capitals','heritage','beaches','islands']) {
  report(topics[key].title, topics[key].rows)
}
console.log('视频编号', new Set(places.flatMap(p => p.slice(5).map(v => v[0]))).size)
`, { console })
