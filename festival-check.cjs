const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/';
const list=re=>fs.readdirSync(root).filter(f=>re.test(f)).sort((a,b)=>Number(a.match(/-(\d+)\.js$/)?.[1]||1)-Number(b.match(/-(\d+)\.js$/)?.[1]||1));
const files=[...list(/^country-data(?:-\d+)?\.js$/),...list(/^country-quotes(?:-\d+)?\.js$/),...list(/^country-proverbs(?:-\d+)?\.js$/),...list(/^country-festivals(?:-\d+)?\.js$/)];
const index=fs.readFileSync(root+'index.html','utf8');
for(const f of files.filter(x=>x.startsWith('country-festivals')))assert.ok(index.includes('<script src='+f+'></script>'),f);
assert.ok(index.indexOf('src=country-festivals')<index.indexOf('src=country-human.js'));
assert.match(index,/id="countryCultureSwitch"/);
const code=files.map(f=>fs.readFileSync(root+f,'utf8')).join('\n');
const human=fs.readFileSync(root+'country-human.js','utf8').split(';(function initCountryHuman')[0];
for(const [w,h,mobile] of [[320,568,true],[390,844,true],[844,390,true],[768,1024,false],[1440,900,false]]){
 const ctx=vm.createContext({matchMedia:()=>({matches:mobile}),window:{innerWidth:w,innerHeight:h}});
 vm.runInContext(code+'\n'+human+'\n;globalThis.snap={countryProfiles,countryFestivalRecords,countryProverbRecords,countrySectionPages}',ctx);
 const {countryProfiles,countryFestivalRecords,countryProverbRecords,countrySectionPages}=ctx.snap;
 assert.equal(Object.keys(countryProfiles).length,199);assert.equal(Object.keys(countryFestivalRecords).length,199);
 assert.equal(Object.values(countryProverbRecords).reduce((n,r)=>n+r.length,0),3987);
 assert.equal(Object.values(countryProfiles).reduce((n,p)=>n+p.sections[7].length,0),1141);
 let total=0,partial=0;const missing={};
 for(const [name,p] of Object.entries(countryProfiles)){
  const rows=countryFestivalRecords[name];assert.ok(rows.length>0,name);
  assert.ok(p.sections[5].length>0,name+' overview preserved');
  const seen=new Set();
  for(const [title,line,refs,q] of rows){
   assert.ok(title&&q.festival&&q.original&&q.scope&&q.search&&q.sourceName,name);
   assert.ok(!seen.has(title),name+' duplicate');seen.add(title);
   assert.ok(q.search.startsWith(p.en+' '),name+' country search');
   for(const k of ['when','origin','custom','meaning']){assert.match(q[k],/[\u3400-\u9fff]/,name+' '+k);assert.ok(!/⁇|<unk>|\[UNK\]|▁/.test(q[k]),name+' '+k);}
   assert.ok(refs.length&&refs.every(ref=>p.sources[ref]?.[1]?.startsWith('https://')),name+' refs');
   for(const [k,fieldRefs] of Object.entries(q.fieldRefs)){assert.ok(['when','origin','custom','meaning'].includes(k));assert.ok(fieldRefs.length&&fieldRefs.every(ref=>Number.isInteger(ref)&&refs.includes(ref)&&p.sources[ref]?.[1]?.startsWith('https://')),name+' '+k+' citation');}
   assert.ok(line.includes(q.original)&&line.includes(q.when)&&line.includes(q.meaning),name);
   let incomplete=false;for(const k of ['when','origin','custom','meaning'])if(/^现有资料未/.test(q[k])){missing[k]=(missing[k]||0)+1;incomplete=true;}
   if(incomplete)partial++;total++;
  }
  const pages=countrySectionPages(rows);assert.equal(pages.flat().length,rows.length,name);assert.ok(pages.flat().every((b,i)=>b===rows[i]),name);
 }
 assert.equal(total,897);assert.equal(partial,0);assert.deepEqual(missing,{});
 console.log(w+'x'+h,{countries:199,total,partial,missing});
}
