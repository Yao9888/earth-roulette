const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const dir=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/';
const c=vm.createContext({});const fileList=(p)=>fs.readdirSync(dir).filter(x=>p.test(x)).sort((a,b)=>Number(a.match(/-(\d+)\.js$/)?.[1]||1)-Number(b.match(/-(\d+)\.js$/)?.[1]||1));
const files=[...fileList(/^country-data(?:-\d+)?\.js$/),...fileList(/^country-quotes(?:-\d+)?\.js$/)];
vm.runInContext(files.map(x=>fs.readFileSync(dir+x,'utf8')).join('\n')+';globalThis.snap={countryProfiles,countryQuoteRecords}',c);
const {countryProfiles,countryQuoteRecords}=c.snap;
assert.equal(Object.keys(countryQuoteRecords).length,199);
assert.equal(Object.keys(countryProfiles).length,199);
assert.equal(countryQuoteRecords['中国'].length,22);
let total=0,refs=0,counts={},min=999,max=0;
for(const [country,p] of Object.entries(countryProfiles)){
 const records=countryQuoteRecords[country];assert.ok(records&&records.length>=2,country+' coverage');
 assert.equal(p.sections.length,8,country);assert.equal(p.sections[7].length,records.length,country);
 const seen=new Set();
 for(let i=0;i<records.length;i++){
  const q=records[i];assert.ok(q.title&&q.zh&&q.original&&q.context&&q.interpretation&&q.sourceName&&q.originalLabel,country);
  assert.match(q.zh,/[\u3400-\u9fff]/,country);assert.ok(!/译文待整理|\[UNK\]|<unk>|⁇/.test(q.zh),country);
  assert.ok(!seen.has(q.original),country+' duplicate');seen.add(q.original);
  assert.ok(q.sources.length>0&&q.sources.every(s=>s[0]&&/^https:\/\//.test(s[1])),country);
  assert.ok(p.sections[7][i][2].length>0&&p.sections[7][i][2].every(ref=>p.sources[ref]),country);
  if(q.kind==='sourced_person')assert.ok(q.sources.some(x=>/^https:\/\/en.wikiquote.org\/w\/index.php\?oldid=\d+$/.test(x[1])),country);
  if(q.kind==='un_speech')assert.ok(q.sources.some(x=>/^https:\/\/digitallibrary.un.org\/record\/\d+/.test(x[1])),country);
  total++;refs+=q.sources.length;counts[q.kind]=(counts[q.kind]||0)+1;
 }
 min=Math.min(min,records.length);max=Math.max(max,records.length);
}
console.log({countries:Object.keys(countryProfiles).length,total,refs,min,max,counts});
