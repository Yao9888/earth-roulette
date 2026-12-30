const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const root=fs.existsSync(__dirname+'/dist/data.js')?__dirname+'/dist/':__dirname+'/'
const ctx=vm.createContext({matchMedia:()=>({matches:false}),window:{innerWidth:1440,innerHeight:900}});
const files=['data.js',...fs.readdirSync(root).filter(x=>/^country-data(?:-\d+)?\.js$/.test(x)).sort((a,b)=>a==='country-data.js'?-1:b==='country-data.js'?1:a.localeCompare(b)),'country-quotes.js','country-quotes-2.js','country-quotes-3.js','country-human.js']
const human=fs.readFileSync(root+'country-human.js','utf8').split(';(function initCountryHuman')[0]
vm.runInContext(files.slice(0,-1).map(f=>fs.readFileSync(root+f,'utf8')).join('\n')+'\n'+human+'\n;globalThis.snapshot={places,countryProfiles,countryLabelsForPlace,countrySectionPages,countryCategoryNames}',ctx)
const {places,countryProfiles,countryLabelsForPlace,countrySectionPages,countryCategoryNames}=ctx.snapshot
assert.equal(Object.keys(countryProfiles).length,199)
assert.equal(countryCategoryNames.length,8)
let count=0,links=0,pages=0;const missing=[]
for(let i=0;i<places.length;i++) for(const name of countryLabelsForPlace(i)) assert.ok(countryProfiles[name],places[i][1]+' '+name)
for(const [name,p] of Object.entries(countryProfiles)){
 assert.equal(name,p.name);assert.equal(p.sections.length,8);assert.ok(p.en&&p.iso&&p.checked)
 assert.ok(p.sources.every(([label,url])=>label&&/^https:\/\//.test(url)),name+' sources')
 assert.equal(new Set(p.sources.map(x=>x[1])).size,p.sources.length)
 for(const sec of p.sections){
  assert.ok(sec.length,name+' empty category')
  const viewed=countrySectionPages(sec);assert.equal(viewed.flat().length,sec.length);pages+=viewed.length
  for(const [heading,line,refs] of sec){assert.ok(heading&&line&&/[\u3400-\u9fff]/.test(heading+line),name);assert.ok(refs.length,name+' '+heading);for(const ref of refs)assert.ok(Number.isInteger(ref)&&p.sources[ref],name+' invalid source ref');count++;links+=refs.length}
 }
}
console.log('Countries:',Object.keys(countryProfiles).length,'places:',places.length,'categories:',Object.keys(countryProfiles).length*8,'knowledge blocks:',count,'source refs:',links,'pages:',pages)
