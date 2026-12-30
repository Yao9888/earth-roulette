const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/';
const list=re=>fs.readdirSync(root).filter(f=>re.test(f)).sort((a,b)=>Number(a.match(/-(\d+)\.js$/)?.[1]||1)-Number(b.match(/-(\d+)\.js$/)?.[1]||1));
const files=[...list(/^country-data(?:-\d+)?\.js$/),...list(/^country-quotes(?:-\d+)?\.js$/),...list(/^country-proverbs(?:-\d+)?\.js$/)];
const code=files.map(f=>fs.readFileSync(root+f,'utf8')).join('\n');
const human=fs.readFileSync(root+'country-human.js','utf8').split(';(function initCountryHuman')[0];
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
for(const [width,height,mobile] of [[320,568,true],[390,844,true],[844,390,true],[768,1024,false],[1440,900,false]]){
 const ctx=vm.createContext({matchMedia:()=>({matches:mobile}),window:{innerWidth:width,innerHeight:height}});
 vm.runInContext(code+'\n'+human+'\n;globalThis.snap={countryProfiles,countryProverbRecords,countrySectionPages}',ctx);
 const {countryProfiles,countryProverbRecords,countrySectionPages}=ctx.snap;
 assert.equal(Object.keys(countryProverbRecords).length,199);
 assert.equal(countryProverbRecords['挪威'].length,21);
 const num=Object.values(countryProfiles).reduce((n,p)=>n+p.sections[7].length,0);assert.equal(num,1141);
 let total=0,all=0,pages=0;
 for(const [name,p] of Object.entries(countryProfiles)){
  const rows=countryProverbRecords[name];assert.ok(rows.length>=20,name);
  const seen=new Set(p.sections[7].map(b=>norm(b[3].original)));
  for(const b of rows){const [label,line,refs,q]=b;assert.ok(q.original&&q.originalLabel&&q.zh&&q.context&&q.interpretation&&q.sourceName,name);assert.match(q.zh,/[\u3400-\u9fff]/,name);assert.ok(!/<unk>|⁇|\[UNK\]/.test(q.zh),name);assert.ok(refs.length&&refs.every(r=>p.sources[r]?.[1].startsWith('https://')),name);if(label.startsWith('共享'))assert.ok(refs.length>=2,name);assert.ok(!seen.has(norm(q.original)),name+' duplicate');seen.add(norm(q.original));total++;}
  for(const rows2 of [...p.sections,rows]){const paged=countrySectionPages(rows2);assert.equal(paged.flat().length,rows2.length,name);assert.ok(paged.flat().every((b,i)=>b===rows2[i]),name);all+=rows2.length;pages+=paged.length;}
 }
 assert.equal(total,3987);console.log(width+'x'+height,{countries:199,added:total,historical:num,all,pages});
}
