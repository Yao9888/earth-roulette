// V29: offline country humanities library. Country labels are the original catalog labels,
// including separate territorial profiles; cross-border destinations open each country's profile.
const countryCategoryNames=['人的精神与价值','历史与身份','社会结构','制度与规则','经济与生产','文化表达','日常生活方式','历史名言']
const countryCategoryIntros=[
 '信仰与价值调查、社会信任、家庭观等。调查回答、宗教归属与制度资料不能用来给某国所有人贴标签。',
 '从地名、语言、历史变迁与身份传统，理解城市生活背后的历史层次。',
 '人口、家庭、教育、就业、福利、城乡和人口迁移等，以具体调查或统计年份为准。',
 '法律制度、行政与公共服务的结构化知识，非实时法律建议或政治评级。',
 '产业构成、工作与市场、财富分配等，以原始数据口径为准，不把GDP当作居民收入。',
 '真实的非遗、建筑、饮食、节日、文学艺术与生活传统；列举案例不表示它们只存在于一个国家。',
 '从出行、工作时间、数字和水电服务以及节庆活动认识生活条件；不同地方和个人有差异。',
 '以可追溯的历史名言、传统格言与文献原文了解不同年代的思想。中文译文仅供理解；语录来源可能是明确出处的转引，不等同于全文原件。不同人物观点并不代表整个国家。'
]
function countryLabelsForPlace(i){
 const raw=typeof countryKeys==='function'?countryKeys(i):[places[i][2]]
 const out=[]
 for(const label of raw){
  if(label==='马尔维纳斯群岛／福克兰群岛'||!label.includes('／'))out.push(label)
  else out.push(...label.split('／'))
 }
 return [...new Set(out)]
}
function renderPlaceCountryLinks(container,i,mode){
 const labels=countryLabelsForPlace(i)
 container.replaceChildren()
 let target=container
 if(mode==='main'){target=document.createElement('em');container.append(target);target.append(document.createTextNode('◉　'+regions[i]+'　/　'))}
 labels.forEach((name,idx)=>{
  if(idx)target.append(document.createTextNode('／'))
  const b=document.createElement('button');b.type='button';b.className='country-link';b.textContent=name
  b.title='查看'+name+'国家／地区人文知识系统'
  b.setAttribute('aria-label',name+' · 人文知识系统')
  b.addEventListener('click',()=>openCountryHuman(name))
  target.append(b)
 })
 if(mode==='knowledge')target.append(document.createTextNode(' · '+places[i][0]+' · 知识卡'))
}
const countryHumanState={name:'',section:0,page:0,quoteMode:'history',cultureMode:'festivals'}
const chEl=id=>document.getElementById(id)
// Same viewport rule as the globe layout (short touch landscape is mobile).
const countryMobile=matchMedia('(max-width:767px),(max-width:999px) and (max-height:599px) and (hover:none)')
function countrySectionPages(blocks){
 // Desktop keeps its existing batches. On phones, estimate wrapped text lines
 // from the full bilingual content and usable reading area. Never truncate or
 // split an oversized entry; it scrolls inside the content pane on its own page.
 const mobile=countryMobile.matches
 const columns=Math.max(12,Math.floor((window.innerWidth*.96-46)/14))
 const budget=Math.max(5,Math.floor((window.innerHeight*.94-260)/24))
 const lines=t=>String(t??'').split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil([...l].reduce((sum,c)=>sum+(/[\u0000-\u024f]/.test(c)?.55:1),0)/columns)),0)
 const out=[];let page=[],size=0
 for(const b of blocks||[]){
  const q=b[3]
  const n=mobile
   ? 3+lines(b[0])+(q?.festival?lines(b[1])+4:q?lines(q.zh)+lines(q.originalLabel+'：'+q.original)+lines(q.context+'\n出处：'+q.sourceName+'\n价值线索：'+q.interpretation):lines(b[1]))
   : (b[0]?.length||0)+(b[1]?.length||0)
  if(page.length&&(page.length>=3||size+n>(mobile?budget:470))){out.push(page);page=[];size=0}
  page.push(b);size+=n
 }
 if(page.length)out.push(page)
 return out.length?out:[[]]
}
function renderCountryHuman(){
 const p=countryProfiles[countryHumanState.name];if(!p)return
 const s=countryHumanState.section
 const hq=p.sections[7]||[],fq=(typeof countryProverbRecords!=='undefined'?countryProverbRecords[p.name]:[])||[]
 const folk=s===7&&countryHumanState.quoteMode==='folk'
 const festivals=typeof countryFestivalRecords!=='undefined'?countryFestivalRecords[p.name]||[]:[]
 const festivalMode=s===5&&countryHumanState.cultureMode==='festivals'
 const blocks=folk?fq:festivalMode?festivals:p.sections[s]||[]
 chEl('countryCultureSwitch').hidden=s!==5
 chEl('countryCultureOverview').textContent='文化概览 · '+(p.sections[5]||[]).length
 chEl('countryFestivals').textContent='特色节庆 · '+festivals.length
 chEl('countryCultureOverview').setAttribute('aria-pressed',String(!festivalMode))
 chEl('countryFestivals').setAttribute('aria-pressed',String(festivalMode))
 chEl('countryQuoteSwitch').hidden=s!==7
 chEl('countryHistorical').textContent='历史名言 · '+hq.length
 chEl('countryProverbs').textContent='民间智慧与价值表达 · '+fq.length
 chEl('countryHistorical').setAttribute('aria-pressed',String(!folk))
 chEl('countryProverbs').setAttribute('aria-pressed',String(folk))
 const pages=countrySectionPages(blocks)
 countryHumanState.page=Math.min(Math.max(countryHumanState.page,0),pages.length-1)
 chEl('countryTitle').textContent=p.name+' · 国家人文知识系统'
 chEl('countryPicker').value=p.name
 chEl('countryMeta').textContent=p.en+' · 资料整理 '+p.checked
 chEl('countrySectionTitle').textContent=(s+1)+'. '+countryCategoryNames[s]
 chEl('countrySectionIntro').textContent=festivalMode?'当地有特色的传统节庆、社区庆典与国家纪念日；跨国共有节日注明当地实践，不宣称独有。日期可能随历法与主办方变化。点击 YouTube 仅打开精准搜索，不自动请求平台。':folk?'包含传统格言、俗语、文化价值表达与公共价值文献，保留资料原文及中文译意。共享语言传统并非国家独有；点击角标查阅出处。':countryCategoryIntros[s]
 const tabs=[...chEl('countryCategories').querySelectorAll('button')]
 tabs.forEach((b,i)=>{b.setAttribute('aria-selected',i===s?'true':'false');b.tabIndex=i===s?0:-1})
 chEl('countryPanel').setAttribute('aria-labelledby','countryTab'+s)
 const host=chEl('countryBlocks');host.replaceChildren()
 if(festivalMode&&!blocks.length){const msg=document.createElement('p');msg.textContent='暂无可核验的特色节庆记录。可切换至文化概览。';host.append(msg)}
 if(folk&&!blocks.length){const msg=document.createElement('p');msg.textContent='该地区仍在补充可核验且有当地原文的民间格言。';host.append(msg)}
 for(const [label,line,refs,quote] of pages[countryHumanState.page]){
  const block=document.createElement('section');block.className='country-block'
  const h=document.createElement('h4'),text=document.createElement('p')
  h.textContent=label
  if(festivalMode&&quote?.festival){
   block.classList.add('country-festival-block')
   const o=document.createElement('p');o.className='festival-original';o.textContent=quote.original+' · '+quote.scope
   const dl=document.createElement('dl');dl.className='festival-details'
   for(const [heading,key] of [['节日时间','when'],['来源与历史','origin'],['庆祝习俗','custom'],['文化寓意','meaning']]){
    const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=heading;dd.textContent=quote[key];
    const sup=document.createElement('sup');sup.className='country-citations';sup.setAttribute('aria-label',heading+'资料来源');
    for(const ref of quote.fieldRefs?.[key]||[]){const src=p.sources[ref];if(!src||!/^https:\/\//.test(src[1]))continue;const a=document.createElement('a');a.href=src[1];a.target='_blank';a.rel='noopener noreferrer';a.textContent='['+(ref+1)+']';a.title=src[0];a.setAttribute('aria-label','查阅'+heading+'资料：'+src[0]);sup.append(a)}
    if(sup.childElementCount)dd.append(document.createTextNode(' '),sup);dl.append(dt,dd)
   }
   text.className='country-quote-context';text.textContent='资料：'+quote.sourceName
   const a=document.createElement('a');a.className='festival-youtube';a.href='https://www.youtube.com/results?search_query='+encodeURIComponent(quote.search);a.target='_blank';a.rel='noopener noreferrer';a.textContent='▶ YouTube 搜索';a.setAttribute('aria-label','在 YouTube 搜索 '+quote.search)
   block.append(h,o,dl,a,text)
  }else if(s===7&&quote){
   block.classList.add('country-quote-block');const q=document.createElement('blockquote');q.textContent='“'+quote.zh.replace(/^[“"]|[”"]$/g,'')+'”'
   block.append(h,q)
   if(quote.original&&(folk||quote.original!==quote.zh)){const o=document.createElement('p');o.className='country-quote-original';o.textContent=quote.originalLabel+'：'+quote.original;block.append(o)}
   text.className='country-quote-context';text.textContent=quote.context+'\n出处：'+quote.sourceName+'\n'+(folk?'译意说明：':'价值线索：')+quote.interpretation
   block.append(text)
  }else{text.textContent=line;block.append(h,text)}
  if(refs?.length){
   const sup=document.createElement('sup');sup.className='country-citations';sup.setAttribute('aria-label','段落资料来源')
   for(const ref of refs){
    const entry=p.sources[ref];if(!entry||!/^https:\/\//.test(entry[1]))continue
    const a=document.createElement('a');a.href=entry[1];a.target='_blank';a.rel='noopener noreferrer';a.textContent='['+(ref+1)+']';a.title='查看资料原文或所引出处：'+entry[0];a.setAttribute('aria-label','资料 '+(ref+1)+'：'+entry[0]+'，在新标签打开出处');sup.append(a)
   }
   if(sup.childElementCount)text.append(document.createTextNode(' '),sup)
  }
  host.append(block)
 }
 const jump=chEl('countryPageJump')
 jump.max=String(pages.length-1)
 jump.value=String(countryHumanState.page)
 jump.setAttribute('aria-valuetext','第 '+(countryHumanState.page+1)+' / '+pages.length+' 页')
 jump.disabled=pages.length<=1
 chEl('countryPageInfo').textContent='第 '+(countryHumanState.page+1)+' / '+pages.length+' 页 · '+blocks.length+' 个知识条目'
 chEl('countryPrev').disabled=countryHumanState.page===0
 chEl('countryNext').disabled=countryHumanState.page>=pages.length-1
 chEl('countryDisclaimer').textContent=(s===7?'引用区分原语言、英文译载、法律文本和资料转引；机器辅助中文译文仅供理解，具体语义以原出处为准。名言不等于国民共识。 ':'')+'不同文化、地区和个人存在差异；资料以各来源与所标年份为准。缺少可比数据时明确说明，不以邻国或推测代替。国家与地区分类沿用地球盲盒，不表示主权或政治地位判断。段落角标直达原始来源；维基百科选读按 CC BY-SA 4.0 授权。'+(p.scope?' '+p.scope:'')
 chEl('countryScroll').scrollTop=0
}
function openCountryHuman(name){
 if(!Object.hasOwn(countryProfiles,name))return
 countryHumanState.name=name;countryHumanState.section=0;countryHumanState.page=0;countryHumanState.quoteMode='history';countryHumanState.cultureMode='festivals'
 renderCountryHuman()
 const dialog=chEl('countryDialog')
 if(!dialog.open)dialog.showModal()
 chEl('countryCategories').querySelector('button[aria-selected=true]')?.focus({preventScroll:true})
}
;(function initCountryHuman(){
 const picker=chEl('countryPicker')
 if(!picker)return
 for(const name of Object.keys(countryProfiles).sort((a,b)=>a.localeCompare(b,'zh-CN'))){const o=document.createElement('option');o.value=o.textContent=name;picker.append(o)}
 picker.addEventListener('change',()=>openCountryHuman(picker.value))
 const tabs=chEl('countryCategories')
 countryCategoryNames.forEach((title,i)=>{
  const b=document.createElement('button');b.type='button';b.id='countryTab'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','countryPanel');b.setAttribute('aria-selected',i===0?'true':'false');b.tabIndex=i===0?0:-1
  b.textContent=(i+1)+' · '+title
  b.onclick=()=>{countryHumanState.section=i;countryHumanState.page=0;renderCountryHuman()}
  b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%countryCategoryNames.length;else if(e.key==='ArrowLeft')next=(i+countryCategoryNames.length-1)%countryCategoryNames.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=countryCategoryNames.length-1;else return;e.preventDefault();countryHumanState.section=next;countryHumanState.page=0;renderCountryHuman();chEl('countryTab'+next).focus()})
  tabs.append(b)
 })
 chEl('countryCultureOverview').onclick=()=>{countryHumanState.cultureMode='overview';countryHumanState.page=0;renderCountryHuman()}
 chEl('countryFestivals').onclick=()=>{countryHumanState.cultureMode='festivals';countryHumanState.page=0;renderCountryHuman()}
 chEl('countryHistorical').onclick=()=>{countryHumanState.quoteMode='history';countryHumanState.page=0;renderCountryHuman()}
 chEl('countryProverbs').onclick=()=>{countryHumanState.quoteMode='folk';countryHumanState.page=0;renderCountryHuman()}
 chEl('countryPrev').onclick=()=>{countryHumanState.page--;renderCountryHuman()}
 chEl('countryNext').onclick=()=>{countryHumanState.page++;renderCountryHuman()}
 chEl('countryPageJump').addEventListener('input',e=>{countryHumanState.page=Number(e.target.value);renderCountryHuman()})
 let resizeTimer=0
 window.addEventListener('resize',()=>{
  if(!chEl('countryDialog').open)return
  clearTimeout(resizeTimer)
  resizeTimer=setTimeout(()=>{if(chEl('countryDialog').open)renderCountryHuman()},160)
 })

})();
