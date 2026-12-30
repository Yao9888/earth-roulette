const filmCount=new Set(places.flatMap(p=>p.slice(5).map(v=>v[0]))).size
const $=id=>document.getElementById(id),statusText=$('status'),areas=$('area'),globe=$('earth')
let gpu,ctx
function init(){try{gpu=renderer(globe)}catch{gpu=null}
if(!gpu){const cv=document.createElement('canvas');ctx=cv.getContext('2d');if(!globe.getContext('2d')){globe.replaceWith(cv);cv.id='earth'}else ctx=globe.getContext('2d')}}
init()
const surface=$('earth'),s=stars.getContext('2d'),rad=Math.PI/180,img=new Image(),sin=Math.sin,cos=Math.cos
stars.width=1600;stars.height=960
for(let i=0;i<1100;i++){s.fillStyle='rgba(187,223,255,'+Math.random()*.65+')';let d=.5+Math.random()*1.6;s.fillRect(Math.random()*1600,Math.random()*960,d,d)}
let data,lon=120,lat=27,id=0,frame,drag,bag=[]
let cinema=false,loaded=false,spinning=false
const screenPoints=[]
let pickTimer
const dotList=places.map(()=>dots.appendChild(document.createElement('i')))
let zoom=1, textureWidth=4096, zoomTarget=1, zoomFrame=0
const quality=$('quality'),qualityHint=$('qualityHint'),qualityHD=$('qualityHD')
let qualityRequest=0, qualityPending=false, baseSource
const canHD=()=>!!gpu&&gpu.limit>=8192
const pixelRatio=()=>Math.min(devicePixelRatio||1,gpu?2:1.5)
const diameter=()=>Math.max(1,surface.clientWidth)
// At the equator a full globe spans textureWidth / PI source pixels.
const zoomLimit=()=>Math.max(1,Math.min(textureWidth>=8192?8:4,Math.floor(textureWidth*10/(Math.PI*diameter()*Math.min(1.5,pixelRatio())))/10))
const bounded=z=>Math.min(zoomLimit(),Math.max(1,z))
function qualityMessage(message=''){
 qualityHint.textContent=message
 qualityHint.hidden=!message
}
function finishQuality(width,message=''){
 textureWidth=width
 qualityPending=false
 quality.value=width===8192?'8':'4'
 cancelZoom()
 zoomTarget=zoom=bounded(zoom)
 qualityMessage(message)
 draw()
}
function chooseQuality(value){
 if(!loaded)return
 const ticket=++qualityRequest
 qualityPending=false
 if(value==='4'){
  if(textureWidth===8192){
   if(!gpu.load(baseSource)){
    quality.value='8'
    qualityMessage('切回 4K 失败，已保留 8K')
    zoomUI()
    return
   }
  }
  finishQuality(gpu?Math.min(gpu.limit,4096):4096)
  return
 }
 if(textureWidth===8192){finishQuality(8192);return}
 if(!canHD()){
  finishQuality(textureWidth,'设备不支持 8K，已保留当前画质')
  return
 }
 qualityPending=true
 quality.value='8'
 qualityMessage('正在加载 8K…')
 zoomUI()
 const hd=new Image()
 hd.onload=()=>{
  if(ticket!==qualityRequest)return
  if(hd.naturalWidth===8192&&hd.naturalHeight===4096&&gpu.load(hd)){
   finishQuality(8192,'8K 已启用')
  }else finishQuality(textureWidth,'8K 加载失败，已保留 4K')
 }
 hd.onerror=()=>{if(ticket===qualityRequest)finishQuality(textureWidth,'8K 加载失败，已保留 4K')}
 hd.src='earth-8k.jpg'
}
quality.onchange=()=>chooseQuality(quality.value)
function zoomUI(){
 $('zoomValue').textContent=zoom.toFixed(1)+'×'
 $('zoomValue').title='恢复原始大小 · 最高 '+zoomLimit().toFixed(1)+'×'
 $('zoomOut').disabled=zoom<=1
 $('zoomIn').disabled=zoom>=zoomLimit()
 quality.disabled=!loaded
 qualityHD.disabled=!canHD()
 qualityHD.textContent=canHD()?'8K':'8K（设备不支持）'
 quality.value=qualityPending||textureWidth===8192?'8':'4'
 quality.title=(textureWidth/1024)+'K · 最高 '+zoomLimit().toFixed(1)+'×'
}
img.onload=()=>{
 const width=gpu?Math.min(gpu.limit,4096):4096
 textureWidth=width
 let src=img
 if(!gpu||width!==img.naturalWidth){
  const c=document.createElement('canvas');c.width=width;c.height=width/2
  const g=c.getContext('2d');g.drawImage(img,0,0,width,width/2)
  if(!gpu)data=g.getImageData(0,0,width,width/2).data
  src=c
 }
 baseSource=src
 if(gpu&&!gpu.load(src))return
 loaded=true;draw()
}
zoomUI()
 img.src='earth.jpg'
function draw(moving=false){
 if(!loaded)return
 zoom=bounded(zoom)
 const native=Math.round(diameter()*pixelRatio())
 const n=Math.min(native,gpu?(moving?800:1920):(moving?260:960))
 if(!moving&&!cinema)zoomUI()
 if(surface.width!==n)surface.width=surface.height=n
 const u=sin(lat*rad),v=cos(lat*rad)
 if(gpu)gpu.draw(lon,u,v,zoom)
 else cpu(n)
 screenPoints.length=0
 const free=!cinema&&spinMode.value==='free'
 const allowed=free?new Set(pool()):null
 places.forEach((p,i)=>{
 if(cinema&&!has(i))return
 if((free?!allowed.has(i):!eligible(i))&&i!==id&&!has(i)){if(!dotList[i].hidden)dotList[i].hidden=true;return}
 if(moving&&!free&&i!==id&&!has(i)){if(!dotList[i].hidden)dotList[i].hidden=true;return}
 const el=i===id&&!spinning&&!cinema?pin:dotList[i],t=p[3]*rad,l=(p[4]-lon)*rad
 if(el===pin)dotList[i].hidden=true
 const px=zoom*cos(t)*sin(l),py=zoom*(sin(t)*v-cos(t)*cos(l)*u)
 el.hidden=sin(t)*u+cos(t)*cos(l)*v<.1||px*px+py*py>1
 if(!el.hidden&&free)screenPoints.push([i,px,py])
 if(!el.hidden){el.style.left=50+50*px+'%';el.style.top=50-50*py+'%'}
 })
 pin.hidden=spinning||pin.hidden;aim.hidden=!spinning||spinMode.value!=='pick'
}
function cpu(n){
 let out=ctx.createImageData(n,n),a=out.data,b=lat*rad,u=sin(b),v=cos(b),r=n/2
 for(let j=0;j<n;j++){
 let y=(r-j-.5)/(r*zoom),w=1-y*y
 for(let i=0;i<n;i++){
 let x=(i+.5-r)/(r*zoom),z2=w-x*x;if(z2<0)continue
 const z=Math.sqrt(z2),tw=textureWidth
 const xx=Math.floor(tw*(.5+lon/360+Math.atan2(x,z*v-y*u)/(2*Math.PI)))&(tw-1)
 const yy=Math.min(tw/2-1,Math.max(0,Math.floor(tw*(.25-Math.asin(Math.max(-1,Math.min(1,y*v+z*u)))/(2*Math.PI)))))
 let p=(yy*tw+xx)*4,k=(j*n+i)*4,f=Math.max(.14,.48+.65*z-.55*x+.36*y),h=(1-z)**4
 a[k]=data[p]*f+70*h;a[k+1]=data[p+1]*f+157*h+8*z;a[k+2]=data[p+2]*f+240*h+25*z;a[k+3]=255
 }}
 ctx.putImageData(out,0,0)
}
const ids=places.map((_,i)=>i)
let persistent=true
function read(k,d){try{return JSON.parse(localStorage.getItem('earth2.'+k))??d}catch{persistent=false;return d}}
function save(k,v){try{localStorage.setItem('earth2.'+k,JSON.stringify(v))}catch{persistent=false;statusText.textContent='浏览器禁止保存，足迹只在本次有效'}}
const visited=new Set(read('stars',[])),has=i=>visited.has(places[i][1])
for(const r of new Set(regions))areas.add(new Option(r,r))
const matches=(i,f)=>!f||has(i)===(f==='old')
const collectionEl=$('collection')
const topicKeys=Object.keys(topics)
const topicsFor=i=>topicKeys.filter(k=>topics[k].rows.has(i)).map(k=>topics[k].title)
const topicButtons={},seriesButtons=[]
const chooser=$('subtopics')
function applyGroup(){
 const key=collectionEl.value
 seriesButtons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(series[j][1].some(([k])=>k===key))))
 $('tip').textContent=topics[key]?.summary||''
 $('currentTheme').textContent=collectionEl.selectedOptions[0].textContent
 const list=ids.filter(eligible)
 $('coverage').textContent=list.length+' 可抽 · '+list.filter(ready).length+' 有直链'
}
function useGroup(k){
 collectionEl.value=k
 collectionEl.dispatchEvent(new Event('change'))
 if(pool().includes(id))show(id)
}
function choose(k){
 chooser.close();useGroup(k)
 if(location.protocol!=='file:')history.replaceState(null,'','#'+k)
}
for(const [name,items] of series){
 const btn=document.createElement('button')
 btn.textContent=name+' ›';btn.setAttribute('aria-haspopup','dialog')
 $('themes').append(btn);seriesButtons.push(btn)
 const children=[]
 for(const [key,title] of items){
  const count=key==='million'?members.length:topics[key].rows.size
  if(key!=='million'){
   collectionEl.add(new Option(title,key))
   $('collectionList').add(new Option(title+' · '+count,key))
  }
  const child=document.createElement('button')
  child.textContent=title+' · '+count
  child.onclick=()=>choose(key);topicButtons[key]=child;children.push(child)
 }
 btn.onclick=()=>{
  $('seriesTitle').textContent=name
  $('sublist').replaceChildren(...children)
  children.forEach(el=>el.setAttribute('aria-pressed',String(el===topicButtons[collectionEl.value])))
  chooser.showModal()
 }
}
$('everywhere').onclick=()=>choose('all')
$('linked').onclick=()=>choose('videos')
function eligible(i){return inPool(i,collectionEl.value,source.value==='only')}
$('totals').textContent=ids.length+' 地点 · '+filmCount+' 条视频'
function countries(){
 const el=$('nations')
 el.replaceChildren(new Option('所有国家和地区',''))
 const list=ids.filter(i=>eligible(i)&&(!areas.value||regions[i]===areas.value)).flatMap(countryKeys)
 for(const c of [...new Set(list)].sort((a,b)=>a.localeCompare(b,'zh-CN')))el.add(new Option(c+' · '+list.filter(x=>x===c).length,c))
}
countries()
const pool=()=>ids.filter(i=>eligible(i)&&(!$('nations').value||countryKeys(i).includes($('nations').value))&&(!areas.value||regions[i]===areas.value)&&matches(i,scope.value))
const hint=()=> (matchMedia('(pointer:coarse)').matches?'双指缩放':'滚轮缩放')+' · 双击切换 · '+(spinMode.value==='pick'?'拖动停稳后就近选城':'点选城市 · 密集处可选列表')
function refresh(){
 surface.classList.toggle('free',spinMode.value==='free')
 applyGroup();const n=pool().length
 bag=[];go.disabled=!n;go.lastChild.textContent=n?'随机下一站 · '+n+' 个可选':'暂无匹配城市'
 count.textContent=ids.filter(has).length
 pin.classList.toggle("done",has(id));visit.textContent=has(id)?'★ 已去过':'☆ 标为去过';visit.classList.toggle('on',has(id));visit.setAttribute('aria-pressed',has(id))
 label.textContent=(has(id)?'★ ':'')+places[id][0]
 dotList.forEach((el,i)=>el.classList.toggle('done',has(i)))
 statusText.textContent=n?hint():'没有符合条件的城市，请更换区域或足迹筛选'
}
const light=$('glow')
function illuminate(on){
 $('space').classList.toggle('lit',on)
 light.setAttribute('aria-pressed',String(on))
 light.textContent=on?'✦ 关闭点亮':'✦ 点亮足迹'
}
dotList.forEach((d,i)=>d.style.setProperty('--delay',(-i*.71)+'s'))
illuminate(read('lit',false))
light.onclick=()=>{
 const on=light.getAttribute('aria-pressed')!=='true'
 illuminate(on);save('lit',on)
 statusText.textContent=on?(visited.size?'金色星光标记去过的城市，旋转可查看另一面':'先点“☆ 标为去过”，城市就会亮起来'):hint()
}
function toggle(i){const k=places[i][1];if(has(i))visited.delete(k);else visited.add(k);refresh();save('stars',[...visited]);if(library.open)manage()}
visit.onclick=()=>toggle(id)
const aliases=['東京 tokyo 日本 japan','首爾 seoul korea 韓國','france 法國','bangkok thailand 泰國','星洲 狮城 獅城 新加坡 singapore','倫敦 英國 uk england','昆明 雲南 云南 china 中國','上海 china 中國','大阪 japan','紐約 纽约 美國 usa nyc','溫哥華 canada','雪梨 澳洲 澳大利亞 australia','開羅 egypt','里約熱內盧 里约 里約 rio brazil','羅馬 義大利 意大利 italy','伊斯坦堡 伊斯坦布爾 土耳其 turkey türkiye']
aliases.push('北京 beijing china','成都 四川 china','重慶 china','西安 xi an xi’an 陕西 china','大理 雲南 云南 china','香港 hongkong china','京都 japan','清邁 chiangmai thailand','吉隆坡 kuala lumpur malaysia','河內 vietnam','杜拜 uae','巴塞隆納 巴塞羅那 spain','里斯本 portugal','阿姆斯特丹 netherlands','布拉格 czechia','維也納 austria','雅典 greece','舊金山 三藩市 usa','洛杉磯 la usa','墨西哥城 mexico','布宜諾斯艾利斯 布市 argentina','開普敦 開普城 south africa','墨爾本 australia','奧克蘭 紐西蘭 new zealand')
aliases.push(...expanded.map(x=>x[2]));members.forEach(i=>aliases[i]=(aliases[i]||"")+" "+details[i].name)
function manage(){
 const key=query.value.trim().toLowerCase()
 results.replaceChildren()
 const tab=$('collectionList').value
 const rows=(topics[tab]?[...topics[tab].rows]:tab==='un'?members:ids).filter(i=>(tab==='pending'?!ready(i):tab==='ready'?ready(i):true)&&matches(i,group.value)&&[...places[i].slice(0,3),...countryKeys(i),regions[i],aliases[i],...topicsFor(i)].join(' ').toLowerCase().includes(key))
 stats.textContent='去过 '+count.textContent+' / '+ids.length+' 城　·　匹配 '+rows.length+' 城'
 saveState.textContent=persistent?'星标仅保存在此浏览器。抽到城市不会自动标星。':'当前浏览器未能保存足迹'
 for(const i of (tab==="un"?rows:rows.sort((a,b)=>Number(has(b))-Number(has(a))))){
 const [city,en,nation]=places[i],row=document.createElement('div');row.className='row'
 row.innerHTML='<button>'+city+' · '+nation+'<small>'+en+' / '+regions[i]+(details[i]?' · #'+details[i].rank:'')+(ready(i)?' · '+(places[i].length-5)+' 条':' · 待补片')+'</small></button><button class="'+(has(i)?'gold':'')+'">'+(has(i)?'★ 去过':'☆ 未去过')+'</button>'
 row.lastChild.setAttribute('aria-label',city+(has(i)?'取消去过':'标为去过'))
 row.lastChild.onclick=()=>toggle(i)
 row.firstChild.onclick=()=>{library.close();bag=[];show(i);statusText.textContent=pool().length?'从城市库查看 · 随机筛选保持不变':'当前筛选无匹配，仍可从城市库查看'}
 results.append(row)}
 if(!rows.length)results.textContent='没有匹配结果，试试更换关键词或足迹筛选。'
}
$('seeAll').onclick=()=>{libraryBtn.click()}
libraryBtn.onclick=()=>{$('collectionList').value=topics[collectionEl.value]?collectionEl.value:['million','atlas'].includes(collectionEl.value)?'un':'';group.value='';query.value='';manage();library.showModal()}
closeLib.onclick=()=>library.close()
$('collectionList').onchange=group.onchange=query.oninput=manage
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function stop(){clearTimeout(pickTimer);cancelAnimationFrame(frame);frame=0;drag=null;spinning=false}
function fly(){
 stop();cancelZoom()
 const a=lon,b=lat,dx=((places[id][4]-a)%360+540)%360-180,dy=places[id][3]-b,start=performance.now()
 function step(now){
 const t=reduced()?1:Math.max(0,Math.min(1,(now-start)/520)),p=t*t*(3-2*t)
 lon=a+dx*p;lat=b+dy*p;draw(t<1)
 if(t<1)frame=requestAnimationFrame(step);else frame=0}
 frame=requestAnimationFrame(step)
}
const clamp=y=>Math.min(89.9,Math.max(-89.9,y))
function nearest(candidates,y,x){
 let best=-1,score=-2
 for(const i of candidates){const p=places[i],t=p[3]*rad,l=(p[4]-x)*rad,d=sin(t)*sin(y*rad)+cos(t)*cos(y*rad)*cos(l)
 if(d>score){score=d;best=i}}
 return [best,Math.round(Math.acos(Math.min(1,Math.max(-1,score)))*6371)]
}
function settle(){
 stop()
 if(cinema||spinMode.value==='free'||!pool().length){draw();return}
 const [i,km]=nearest(pool(),lat,lon)
 bag=[];show(i);statusText.textContent='最近的匹配城市 · '+places[i][0]+'　距落点约 '+km.toLocaleString()+' 公里'
}
// Keep the geographic point under the cursor fixed during zoom.
function focusPoint(x,y){
 const r=surface.getBoundingClientRect()
 const a=2*(x-r.left)/r.width-1,b=1-2*(y-r.top)/r.height
 return a*a+b*b<.99?[a,b]:[0,0]
}
function zoomAt(next,[a,b]){
 next=bounded(next)
 if(next===zoom)return
 if(next>1){
  const x=a/zoom,y=b/zoom,z=Math.sqrt(Math.max(0,1-x*x-y*y))
  const phi=lat*rad,lambda=Math.atan2(x,z*cos(phi)-y*sin(phi))
  const dx=a/next,dy=b/next,dz=Math.sqrt(Math.max(0,1-dx*dx-dy*dy))
  const sine=(y*cos(phi)+z*sin(phi))/Math.hypot(dy,dz)
  const newLat=clamp((Math.asin(Math.min(1,Math.max(-1,sine)))-Math.atan2(dy,dz))/rad)
  lon+=(lambda-Math.atan2(dx,dz*cos(newLat*rad)-dy*sin(newLat*rad)))/rad
  lat=newLat
 }
 zoom=next
}
function cancelZoom(){
 cancelAnimationFrame(zoomFrame);zoomFrame=0;zoomTarget=zoom
}
function animateZoom(value,point=[0,0]){
 if(!loaded||pointers.size)return
 stop();cancelZoom()
 zoomTarget=bounded(value)
 const from=zoom,start=performance.now()
 function tick(now){
  const t=reduced()?1:Math.min(1,Math.max(0,(now-start)/180))
  zoomAt(t===1?zoomTarget:from+(zoomTarget-from)*(1-(1-t)**3),point)
  draw(t<1)
  zoomFrame=t<1?requestAnimationFrame(tick):0
 }
 zoomFrame=requestAnimationFrame(tick)
}
$('zoomIn').onclick=()=>animateZoom(zoomTarget*1.3)
$('zoomOut').onclick=()=>animateZoom(zoomTarget/1.3)
$('zoomValue').onclick=()=>animateZoom(1)
surface.addEventListener('wheel',e=>{
 if(!e.deltaY||pointers.size)return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?diameter():1)
 animateZoom(zoomTarget*Math.exp(-Math.min(160,Math.max(-160,delta))*.0025),focusPoint(e.clientX,e.clientY))
},{passive:false})
surface.ondblclick=e=>{if(!e.sourceCapabilities?.firesTouchEvents)animateZoom(zoom>1.01?1:2,focusPoint(e.clientX,e.clientY))}
const pointers=new Map()
let pinch=null,lastTap=null
function pair(){
 const [a,b]=pointers.values()
 return {distance:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y)),point:focusPoint((a.x+b.x)/2,(a.y+b.y)/2)}
}
function pickCity(x,y,touch){
 if(cinema||spinMode.value!=='free'||pointers.size||spinning)return
 const box=surface.getBoundingClientRect(),r=box.width/2
 const hits=screenPoints.map(([i,u,v])=>[i,Math.hypot(x-box.left-r*(1+u),y-box.top-r*(1-v))])
  .filter(([,d])=>d<=(touch?20:10)).sort((a,b)=>a[1]-b[1])
 if(!hits.length)return
 const select=i=>{
  $('nearby').close();bag=[];show(i)
  statusText.textContent='已选中 '+places[i][0]+' · 可查看当地视频'
 }
 if(hits.length===1){select(hits[0][0]);return}
 $('nearTitle').textContent='选择地点 · '+hits.length
 $('nearList').replaceChildren(...hits.map(([i])=>{
  const [cn,en,country]=places[i],button=document.createElement('button')
  button.textContent=cn+' · '+country
  const line=document.createElement('small')
  line.textContent=en+'　'+(ready(i)?(places[i].length-5)+' 条视频':'搜索 Vlog')
  button.append(line);button.onclick=()=>select(i);return button
 }))
 $('nearby').showModal()
}
surface.onpointerdown=e=>{
 clearTimeout(pickTimer)
 if(e.button!==0||pointers.size>=2)return
 stop();cancelZoom();surface.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size===2){
  lastTap=null;pinch={...pair(),zoom};return
 }
 drag={x:e.clientX,y:e.clientY,t:e.timeStamp,v:0,w:0,k:130/(diameter()*zoom)}
 draw()
}
surface.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch){
  if(pointers.size===2){
   zoomAt(pinch.zoom*pair().distance/pinch.distance,pinch.point)
   zoomTarget=zoom
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(true)})
  }
  return
 }
 if(!drag)return
 let d=drag,dx=(d.x-e.clientX)*d.k,dy=(e.clientY-d.y)*d.k,dt=Math.max(5,e.timeStamp-d.t)
 if(!spinning&&(spinMode.value==='free'?Math.hypot(d.x-e.clientX,d.y-e.clientY)<(e.pointerType==='touch'?7:3):Math.hypot(dx,dy)<.65))return
 lastTap=null
 spinning=true;lon+=dx;lat=clamp(lat+dy)
 d.x=e.clientX;d.y=e.clientY;d.t=e.timeStamp;d.v=.45*d.v+.55*dx/dt;d.w=.45*d.w+.55*dy/dt
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(true)})
}
surface.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return
 if(pinch){
  if(!pointers.size){pinch=null;stop();draw()}
  return
 }
 if(!drag)return
 if(!spinning&&e.pointerType==='touch'){
  if(lastTap&&e.timeStamp-lastTap.t<320&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<26){
   e.preventDefault();lastTap=null;animateZoom(zoom>1.01?1:2,focusPoint(e.clientX,e.clientY));return
  }
  lastTap={t:e.timeStamp,x:e.clientX,y:e.clientY}
 }
 const d=drag;drag=null;cancelAnimationFrame(frame);frame=0
 if(!spinning){
  draw()
  if(!cinema&&spinMode.value==='free'){
   const {clientX:x,clientY:y,pointerType}=e
   pickTimer=setTimeout(()=>pickCity(x,y,pointerType==='touch'),330)
  }
  return
 }
 if(reduced()||e.timeStamp-d.t>105){settle();return}
 const scale=Math.max(1,Math.hypot(d.v,d.w)/.95),vx=d.v/scale,vy=d.w/scale,start=performance.now(),a=lon,b=lat
 function coast(now){
 const t=Math.max(0,now-start),decay=Math.exp(-t/330)
 lon=a+vx*330*(1-decay);lat=clamp(b+vy*330*(1-decay))
 if(t>1500||Math.hypot(vx,vy)*decay<.009){settle();return}
 draw(true);frame=requestAnimationFrame(coast)}
 frame=requestAnimationFrame(coast)
}
surface.onpointercancel=surface.onlostpointercapture=e=>{
 if(!pointers.delete(e.pointerId))return
 pointers.clear();pinch=null;lastTap=null;stop();draw()
}
new ResizeObserver(()=>{cancelZoom();zoomTarget=zoom=bounded(zoom);draw()}).observe(surface)
reset.onclick=()=>{cancelZoom();zoom=zoomTarget=1;fly()}
function next(){
 const candidates=pool()
 if(!candidates.length)return
 if(!bag.length)bag=candidates.filter(i=>i!==id||candidates.length===1)
 show(bag.splice(Math.floor(Math.random()*bag.length),1)[0])
 statusText.textContent=candidates.length===1?'当前条件只有这一座城市':hint()
}
go.onclick=next
collectionEl.onchange=$('nations').onchange=scope.onchange=areas.onchange=e=>{if(e.target===areas||e.target===collectionEl){if(e.target===collectionEl)areas.value='';countries()}stop();refresh();if(pool().length&&!pool().includes(id))next();else{renderVideos();draw()}}
spinMode.onchange=()=>{stop();refresh();draw();save('spin',spinMode.value)}
spinMode.value=read('spin','pick')
let networkHint='检测中',preferB=true
const cn=['Asia/Shanghai','Asia/Urumqi','Asia/Chongqing'].includes(Intl.DateTimeFormat().resolvedOptions().timeZone)
function probe(url){
 return new Promise(resolve=>{
 const im=new Image();im.referrerPolicy='no-referrer'
 const timer=setTimeout(()=>resolve(false),3200)
 im.onload=()=>{clearTimeout(timer);resolve(true)}
 im.onerror=()=>{clearTimeout(timer);resolve(false)}
 im.src=url
 })
}
async function check(){
 retry.disabled=true;net.textContent='正在检测平台连通性…'
 const [b,y]=await Promise.all([probe('https://www.bilibili.com/favicon.ico'),probe('https://www.youtube.com/favicon.ico')])
 preferB=cn||!y
 networkHint=!navigator.onLine?'网络离线':!b&&!y?'连通性未知':!y?'YouTube 未连通':!b?'B站未确认':'双平台可连通'
 retry.disabled=false;renderVideos()
}
function renderKnowledge(i){
 const card=knowledgeById.get(places[i][1])
 $('knowledgeCard').hidden=!card
 if(!card)return
 const wiki=encyclopediaById.get(card.id)
 $('knowledgeIntro').textContent=wiki?.summary||card.intro
 $('knowledgeHint').textContent=(wiki?.source?'百科速读':'权威资料速读')+' · '+(new Set([...card.sources.map(s=>s[1]),...(wiki?.sources||[]).map(s=>s[1]),...(wiki?.source?[wiki.source.url]:[])]).size)+' 项资料来源'
 if($('knowledgeDialog').open)renderKnowledgeDialog(i)
}
function renderKnowledgeDialog(i){
 const card=knowledgeById.get(places[i][1])
 if(!card)return
 renderPlaceCountryLinks($('knowledgeTitle'),i,'knowledge')
 $('knowledgeFull').textContent=card.intro
 const wiki=encyclopediaById.get(card.id)
 $('encyclopediaSection').hidden=!wiki
 const encyclopediaHeading=$('encyclopediaHeading')
 const encyclopediaLabel=wiki?.source?'百科速读 · '+(wiki.source.lang==='zh'?'中文维基百科':'维基百科中文整理'):'权威资料速读'
 encyclopediaHeading.textContent=encyclopediaLabel
 const encyclopediaUrl=wiki?.source?.url
 if(typeof encyclopediaUrl==='string'&&/^https:\/\/[a-z]+\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/.test(encyclopediaUrl)){
  const wikiLink=document.createElement('a')
  wikiLink.href=encyclopediaUrl;wikiLink.target='_blank';wikiLink.rel='noopener noreferrer'
  wikiLink.textContent=encyclopediaLabel+' ↗';wikiLink.title='打开对应维基百科原文（新标签页）'
  encyclopediaHeading.replaceChildren(wikiLink)
 }

 $('encyclopediaSummary').textContent=wiki?.summary||''
 $('encyclopediaScope').textContent=wiki?.source?.scope||''
 $('encyclopediaScope').hidden=!wiki?.source?.scope
 $('encyclopediaFacts').replaceChildren()
 for(const [label,line] of wiki?.facts||[]){const h=document.createElement('h5'),p=document.createElement('p');h.textContent=label;p.textContent=line;$('encyclopediaFacts').append(h,p)}
 $('knowledgeObserve').textContent=card.observation
 const dl=$('knowledgeFacts')
 dl.replaceChildren()
 for(const [k,v] of card.facts){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=k;dd.textContent=v;dl.append(dt,dd)
 }
 const links=$('knowledgeLinks')
 links.replaceChildren()
 const sources=[...(wiki?.source?[["维基百科 · "+wiki.source.title+"（核对版本）",wiki.source.url],["维基百科内容许可 · CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"]]:[]),...(wiki?.sources||[]),...card.sources]
 for(const [index,[name,url]] of Array.from(new Map(sources.map(s=>[s[1],s])).values()).entries()){
  if(!url.startsWith('https://'))continue
  const a=document.createElement('a')
  a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  a.textContent=(index+1)+'. '+name
  a.title=url;links.append(a)
 }
 $('knowledgeNote').textContent='资料整理日期：'+card.checked+'。'+card.statNote+' '+(wiki?.source?'百科内容为'+wiki.method+'，依据页面指定版本，CC BY-SA 4.0；统计以独立官方来源为准。':'未确认独立维基百科词条，采用其他可核实来源。')+' 联合国地理名称及统计分类不代表对主权地位的判断。'
}
$('knowledgeOpen').onclick=()=>{renderKnowledgeDialog(id);$('knowledgeDialog').showModal();$('knowledgeScroll').scrollTop=0}
// Smart search is entirely client-side: no background fetch, retries, scraping, or platform API.
let smartPlatformChoice=read('smartPlatform',null)
let lastSmartSearch={at:-Infinity,query:'',platform:''}
const smartPlatform=$('smartPlatform'),smartResults=$('smartSearchResults'),smartStatus=$('smartSearchStatus')
smartPlatform.onchange=()=>{
 smartPlatformChoice=smartPlatform.value
 save('smartPlatform',smartPlatformChoice)
 smartStatus.textContent=''
 renderSmartSearch()
}
function renderSmartSearch(){
 const platform=smartPlatformChoice==='b'||smartPlatformChoice==='y'?smartPlatformChoice:source.value==='b'||source.value==='only'?'b':source.value==='y'?'y':preferB?'b':'y'
 smartPlatform.value=platform
 smartResults.replaceChildren()
 const opts=smartSearchOptions(id,platform,collectionEl.value)
 for(const opt of opts){
  const a=document.createElement('a'),title=document.createElement('strong'),query=document.createElement('small')
  a.href=opt.url;a.target='_blank';a.rel='noopener noreferrer'
  title.textContent=opt.label+' ↗';query.textContent=opt.query
  a.append(title,query)
  a.addEventListener('click',e=>{
   const now=performance.now()
   if(!smartCanOpen(lastSmartSearch,now,platform,opt.query)){
    e.preventDefault()
    smartStatus.textContent='刚刚已经发起过搜索，稍等几秒再试，避免重复请求。'
    return
   }
   lastSmartSearch={at:now,query:opt.query,platform}
   smartStatus.textContent='已打开'+(platform==='b'?'哔哩哔哩':'YouTube')+'搜索页：'+opt.label
  })
  smartResults.append(a)
 }
 $('smartSearchHint').textContent=places[id][0]+' · '+opts.length+' 个推荐关键词。仅在主动点击时打开平台搜索页面。'
}
function renderVideos(){
 renderSmartSearch()
 const mode=source.value,bFirst=mode==='b'||mode==='only'||(mode==='auto'&&preferB)
 net.textContent=networkHint+' · '+(mode==='only'?'仅 B站':(bFirst?'B站':'YouTube')+' 优先')
 const [c,en,n]=places[id]
 const rows=places[id].slice(5),isB=r=>r[0].startsWith('BV')
 if(!rows.length||(mode==='only'&&!rows.some(isB))){
  $('smartSearchPanel').open=true
  const link=(url,query,label)=>{
   const a=document.createElement('a')
   a.target='_blank';a.rel='noopener noreferrer';a.className='find'
   a.href=url+encodeURIComponent(query);a.textContent=label+' ↗';videos.append(a)
  }
  const note=document.createElement('p');note.className='explain'
  note.textContent='暂无'+(mode==='only'?' B 站':'')+'直链 · 以下为搜索入口'
  videos.replaceChildren(note)
  const q=videoSearchQueries(id)
  link('https://search.bilibili.com/all?keyword=',q.b,'B 站搜索 · '+c+' 实地游记')
  if(mode!=='only'){
   link('https://www.youtube.com/results?search_query=',q.walk,'YouTube 搜索 · '+c+(q.nature?' 实地徒步':' 街头实拍'))
   link('https://www.youtube.com/results?search_query=',q.travel,'YouTube 搜索 · '+c+' 旅行见闻')
  }
  return
 }
 const match=topics[collectionEl.value]?.match,hit=f=>!!match?.(f)
 const chinese=f=>/[一-龥]/.test(f[1])
 videos.innerHTML=rows.filter(r=>mode!=='only'||isB(r)).sort((a,b)=>Number(hit(b))-Number(hit(a))||(mode==="auto"?Number(chinese(b))-Number(chinese(a)):0)||(Number(isB(b))-Number(isB(a)))*(bFirst?1:-1)).map(([key,title,tag])=>{
 const bil=key.startsWith('BV')
 return '<a target="_blank" rel="noopener noreferrer" href="'+(bil?'https://www.bilibili.com/video/'+key+'/':'https://www.youtube.com/watch?v='+key)+'">'+(bil?'<div class="thumb bthumb">▶　bilibili</div>':'<div class="thumb bthumb" style="color:#ffdbdb">▶ YouTube</div>')+'<div>'+title+'<p>直链 · '+(bil?'哔哩哔哩':'YouTube')+'　·　'+(hit([key,title])?'✦ '+topics[collectionEl.value].title:tag)+'</p></div><span>↗</span></a>'
 }).join('')
}
function show(i,move=true){
 id=i;smartStatus.textContent='';const [city,en,nation,y,x]=places[i]
 $('themeLine').textContent=topicsFor(i).join('　·　')
 const d=details[i]
 $('population').textContent=d?'联合国 2025 · 第 '+d.rank+' 名 · 约 '+(d.pop/10).toFixed(1)+' 万人'+(d.note?' · '+d.note:''):''
 renderPlaceCountryLinks(country,i,'main')
 namebox.innerHTML=city+' <span>'+en+'</span>'
 coord.textContent=Math.abs(y).toFixed(2)+'° '+(y<0?'S':'N')+'　 '+Math.abs(x).toFixed(2)+'° '+(x<0?'W':'E')
 pin.classList.toggle("done",has(id));visit.textContent=has(i)?'★ 已去过':'☆ 标为去过';visit.classList.toggle('on',has(i));visit.setAttribute('aria-pressed',has(i))
 label.textContent=(has(i)?'★ ':'')+city
 renderKnowledge(i);renderVideos();if(move)fly()
}
source.value=read('source','auto');countries()
source.onchange=()=>{
 save('source',source.value)
 {
  stop()
  const nation=$('nations').value
  countries()
  if([...$('nations').options].some(o=>o.value===nation))$('nations').value=nation
  refresh()
  if(!eligible(id)&&pool().length)next()
 }
 renderVideos()
}
retry.onclick=check;window.addEventListener('online',check)
window.addEventListener('offline',()=>{networkHint='网络离线';preferB=true;renderVideos()})
info.onclick=()=>{content.innerHTML='<h3>地球盲盒 · 收录说明</h3><p>各国首都按联合国 2025 年 F20 表整理，含分设首都职能和政府驻地，按城市归并，非实时政治名录。耶路撒冷及东耶路撒冷沿用一个地图入口，不表示对地位的判断。科特与科伦坡沿用联合统计区域。专题按地点归类，地球极限为代表地点精选。自然区域使用代表坐标。专题共用同一份城市、片单和足迹记录。</p><p>全部地点均可抽取，缺片时提供搜索。只看 B 站时只抽有 B 站直链的地点。自动模式优先中文标题，标题语言不一定等于解说语言。全库共 '+filmCount+' 条视频（含单条收录），均跳转原站。新收录卡片展示原站标题节选。尚未逐条试看、评级或定时更新。</p><p>自动模式检测两站图标能否加载，并参考设备时区。中国大陆常用时区或 YouTube 未连通时优先 B 站。检测不代表每条视频都能播放。可手动覆盖。</p><p>星标只记录你确认去过的城市，保存在当前浏览器。甩动按中心点到候选城市的球面距离选取，可能跨国。伊斯坦布尔按欧洲区归类。</p><p>人口与新增城市坐标来自联合国经社部人口司《世界城镇化展望 2025》F21 表。按人口密度、规模和连片程度划分，人口取 2025 年年中估算，按未取整数据排序。范围可能跨行政区。中文地名含音译，原名见城市库及表格。</p><a target="_blank" rel="noopener" href="https://population.un.org/wup/downloads/?tab=Cities">查看联合国原始数据 ↗</a><p>地球贴图来自 NASA Blue Marble（2004 年 8 月）。滚轮或双指缩放，双击切换放大，点击倍率恢复；点击 4K/8K 可手动切换画质，8K 最高 8 倍，实际倍数按屏幕自适应。</p>';modal.showModal()}
refresh()
if(!pool().length){scope.value='old';refresh()}
const initial=pool()[0]??0
show(initial,false);lon=places[id][4];lat=places[id][3]
check()
const exportBox=$('exportsBox'),feedback=$('notice')
$('transfer').onclick=$('manageExport').onclick=()=>{
 feedback.textContent='当前已标记 '+ids.filter(has).length+' 座城市'
 exportBox.showModal()
}
function downloadFile(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a')
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('backup').onclick=()=>{
 const cities=ids.filter(has).map(i=>({name:places[i][0],id:places[i][1],country:places[i][2]}))
 downloadFile('EarthBox-Footprints.json',JSON.stringify({format:'EarthBox',version:1,cities},null,2),'application/json')
 feedback.textContent='已生成 '+cities.length+' 座城市的足迹备份'
}
function parseStars(raw){
 const x=JSON.parse(raw)
 if(x?.format!=='EarthBox'||x.version!==1||!Array.isArray(x.cities)||x.cities.some(c=>typeof c?.id!=='string'))throw Error()
 const keys=new Set(x.cities.map(c=>c.id))
 const recognized=ids.filter(i=>keys.has(places[i][1]))
 return {recognized,skipped:keys.size-recognized.length}
}
$('restore').onclick=()=>$('filePick').click()
$('filePick').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 try{
 if(f.size>2000000)throw Error()
 const {recognized,skipped}=parseStars(await f.text())
 const before=visited.size
 recognized.forEach(i=>visited.add(places[i][1]))
 refresh();save('stars',[...visited]);if(library.open)manage()
 feedback.textContent='新增 '+(visited.size-before)+' 城，跳过 '+skipped+' 个未收录地点。'+(persistent?'':'浏览器未能保存，请保留备份。')
 }catch{feedback.textContent='无法读取，请选择本工具导出的足迹 JSON 文件。'}
}
function table(){
 const rows=[['大洲','国家','城市','英文名','纬度','经度','去过','平台','内容概述','链接','联合国城市名','2025 人口（千人）','百万城排名','探索专题']]
 places.forEach(([c,en,n,y,x,...films],i)=>(films.length?films:[['','待补片']]).forEach(([v,t])=>{
 const b=v.startsWith('BV')
 rows.push([regions[i],n,c,en,y,x,has(i)?'是':'否',!v?'':b?'B站':'YouTube',t,!v?'':b?'https://www.bilibili.com/video/'+v+'/':'https://www.youtube.com/watch?v='+v,details[i]?.name||'',details[i]?.pop||'',details[i]?.rank||'',topicsFor(i).join('、')])
 }))
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
$('sheet').onclick=()=>{downloadFile('EarthBox-Cities.csv',table(),'text/csv;charset=utf-8');feedback.textContent='已生成城市与视频表格'}

let wallpaperFrame=0,hideTimer=0,previous=0,paused=false,origin
function controls(){
 if(!cinema)return
 document.body.classList.remove('sleep')
 clearTimeout(hideTimer)
 hideTimer=setTimeout(()=>{if(cinema&&!paused)document.body.classList.add('sleep')},2800)
}
function wallpaper(t){
 if(!cinema||paused||document.hidden)return
 if(!previous)previous=t
 if(drag||frame||spinning||pinch||zoomFrame)previous=t
 else if(t-previous>=(gpu?40:105)){
  lon=(lon+Math.min(150,t-previous)*Number($('pace').value)/1000)%360
  previous=t;draw()
 }
 wallpaperFrame=requestAnimationFrame(wallpaper)
}
function loop(){
 cancelAnimationFrame(wallpaperFrame);previous=0
 if(cinema&&!paused&&!document.hidden)wallpaperFrame=requestAnimationFrame(wallpaper)
 $('rotateBtn').textContent=paused?'继续自转':'暂停自转'
}
function leave(){
 if(!cinema)return
 stop();cinema=false;clearTimeout(hideTimer);loop()
 document.body.classList.remove('cinema','sleep')
 cancelZoom();[lon,lat,zoom]=origin;zoomTarget=zoom
 draw();$('movie').focus({preventScroll:true})
}
$('movie').onclick=async()=>{
 stop();cancelZoom();origin=[lon,lat,zoom];zoom=zoomTarget=1;cinema=true;paused=false
 document.body.classList.add('cinema')
 lat=Math.max(-45,Math.min(45,lat))
 try{document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch{}
 draw();controls();loop()
}
async function quit(){
 leave()
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
}
$('exitBtn').onclick=quit
$('rotateBtn').onclick=()=>{paused=!paused;controls();loop()}
$('pace').onchange=controls
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leave()})
document.addEventListener('visibilitychange',loop)
document.addEventListener('pointermove',controls)
document.addEventListener('pointerdown',controls)
document.addEventListener('keydown',e=>{
 if(!cinema)return
 controls()
 if(e.key==='Escape')quit()
 if(e.code==='Space'&&!['BUTTON','SELECT'].includes(e.target.tagName)){e.preventDefault();$('rotateBtn').click()}
})

function routeTopic(){
 const key=location.hash.slice(1)
 if(['all','videos','atlas'].includes(key)||Object.hasOwn(topicButtons,key))useGroup(key)
}
window.addEventListener('hashchange',routeTopic)
routeTopic()

$('planBtn').onclick=()=>{
 const body=$('planBody');body.replaceChildren()
 for(const [name,items] of series){
 const head=body.insertRow().insertCell();head.colSpan=5;head.textContent=name;head.className='groupTitle'
 for(const [key,title,target] of items){
 const list=key==='million'?members:key?[...topics[key].rows]:[]
 const tr=document.createElement('tr')
 tr.innerHTML='<td>'+title+'</td><td>'+target+'</td><td>'+list.length+'</td><td>'+list.filter(i=>inPool(i,key)).length+'</td><td>'+list.filter(ready).length+'</td>'
 if(key){
 const b=document.createElement('button');b.textContent=title
 b.onclick=()=>{$('planBox').close();topicButtons[key].click()}
 tr.firstChild.replaceChildren(b)
 }
 body.append(tr)
 }
 }
 $('planBox').showModal()
}


 ;(()=>{
 const main=document.querySelector('main'),panes=['globePane','controlPane','videoPane'].map(id=>document.getElementById(id)),stage=document.getElementById('globeStage'),bar=document.getElementById('layoutSplit2'),reset=document.getElementById('layoutReset'),toggles=['toggleControl','toggleVideo'].map(id=>document.getElementById(id));
 if(!main||!stage||!bar||!reset||panes.some(x=>!x)||toggles.some(x=>!x))return;
 // New layout storage: old V28 user-defined globe widths are intentionally not migrated.
 // Only the location/video width split is adjustable, the globe independently fits its stage.
 const key='earth2.layoutRightColumns.v30',hideKey='earth2.layoutHidden',min=[220,220,235],props=['--layout-a','--layout-b','--layout-c'],media=matchMedia('(min-width:768px) and (min-height:600px),(min-width:768px) and (hover:hover),(min-width:1000px)');
 const classes=['layoutHideControl','layoutHideVideo'],names=['地点栏','视频栏'],defaults=[1.22,.95,1.02];
 const desktop=()=>media.matches&&!document.body.classList.contains('cinema');
 const widths=()=>panes.map(x=>x.getBoundingClientRect().width);
 const normalize=ws=>{const sum=ws.reduce((x,y)=>x+y,0);return ws.map(x=>x/sum)};
 let ratios=normalize(defaults),hidden=[false,false];
 const visible=()=>[0,...(!hidden[0]?[1]:[]),...(!hidden[1]?[2]:[])];
 const adjustable=()=>desktop()&&!hidden[0]&&!hidden[1];
 function paintRatios(){const total=visible().reduce((sum,i)=>sum+ratios[i],0);ratios.forEach((r,i)=>main.style.setProperty(props[i],(r/(!hidden[0]&&!hidden[1]&&i>0?ratios[1]+ratios[2]:total))+'fr'))}
 function remember(){try{localStorage.setItem(key,JSON.stringify(ratios[1]/(ratios[1]+ratios[2])))}catch{}}
 function fitGlobe(){if(!desktop())return;const n=Math.max(0,Math.floor(.89*Math.min(stage.clientWidth,stage.clientHeight)));stage.style.setProperty('--globe-fit',n+'px')}
 function sync(){fitGlobe();if(!adjustable())return;const w=widths(),t=w[1]+w[2];if(t<=0)return;const pct=n=>Math.round(n*100/t);bar.setAttribute('aria-valuemin',pct(min[1]));bar.setAttribute('aria-valuemax',pct(t-min[2]));bar.setAttribute('aria-valuenow',pct(w[1]));bar.setAttribute('aria-valuetext',Math.round(w[1])+' 像素 / '+Math.round(w[2])+' 像素')}
 function resize(ws,delta){if(!adjustable())return;const sum=ws[1]+ws[2];if(sum<min[1]+min[2])return;const w=Math.max(min[1],Math.min(sum-min[2],ws[1]+delta)),weight=ratios[1]+ratios[2];ratios[1]=weight*w/sum;ratios[2]=weight-ratios[1];paintRatios();sync()}
 function restore(){ratios=normalize(defaults);paintRatios();try{localStorage.removeItem(key)}catch{};sync()}
 function setHidden(){paintRatios();classes.forEach((c,i)=>document.body.classList.toggle(c,hidden[i]));toggles.forEach((b,i)=>{b.textContent=(hidden[i]?'显示':'隐藏')+names[i];b.setAttribute('aria-pressed',String(hidden[i]))});try{localStorage.setItem(hideKey,JSON.stringify(hidden))}catch{};sync()}
 try{const v=JSON.parse(localStorage.getItem(key));if(typeof v==='number'&&Number.isFinite(v)&&v>0&&v<1){const weight=ratios[1]+ratios[2];ratios[1]=weight*v;ratios[2]=weight-ratios[1]}}catch{}
 try{const h=JSON.parse(localStorage.getItem(hideKey));if(Array.isArray(h)&&h.length===2&&h.every(v=>typeof v==='boolean'))hidden=h}catch{}
 toggles.forEach((b,i)=>b.addEventListener('click',()=>{hidden[i]=!hidden[i];setHidden()}));
 let drag=null,frame=0;function paint(){frame=0;if(drag&&adjustable())resize(drag.widths,drag.x-drag.start)}
 bar.addEventListener('pointerdown',e=>{if(!adjustable()||e.button!==0)return;e.preventDefault();bar.focus();drag={id:e.pointerId,start:e.clientX,x:e.clientX,widths:widths()};bar.setPointerCapture(e.pointerId);bar.classList.add('active');document.body.classList.add('layoutDragging')});
 bar.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;drag.x=e.clientX;if(!frame)frame=requestAnimationFrame(paint)});
 const finish=e=>{if(!drag||drag.id!==e.pointerId)return;if(e.type==='pointerup')drag.x=e.clientX;if(frame)cancelAnimationFrame(frame);paint();drag=null;bar.classList.remove('active');document.body.classList.remove('layoutDragging');remember()};
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>bar.addEventListener(n,finish));bar.addEventListener('dblclick',restore);
 bar.addEventListener('keydown',e=>{if(!adjustable())return;const w=widths(),step=e.shiftKey?64:24;let d;if(e.key==='ArrowLeft')d=-step;else if(e.key==='ArrowRight')d=step;else if(e.key==='Home')d=min[1]-w[1];else if(e.key==='End')d=w[2]-min[2];else return;e.preventDefault();resize(w,d);remember()});
 reset.addEventListener('click',restore);if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(sync);[...panes,stage].forEach(p=>observer.observe(p))}else window.addEventListener('resize',sync);setHidden();
})();



// Reuse the actual random button, so its state, filtering and event handler
// stay identical on both layouts. Desktop placement remains unchanged.
;(()=>{
 const media=matchMedia('(max-width:767px),(max-width:999px) and (max-height:599px) and (hover:none)'), mobile=$('mobileDraw'), bottom=$('controlBottom'), header=document.querySelector('header'), stage=$('globeStage');
 if(!mobile||!bottom||!header||!stage)return;
 function fit(){
  if(media.matches)document.body.style.setProperty('--mobile-headroom',Math.ceil(header.getBoundingClientRect().height)+'px');
 }
 function place(){
  const parent=media.matches?mobile:bottom;
  if(go.parentElement!==parent)parent.append(go);
  fit();
 }
 if(media.addEventListener)media.addEventListener('change',place);else media.addListener(place);
 if(typeof ResizeObserver==='function')new ResizeObserver(fit).observe(header);else window.addEventListener('resize',fit);
 go.addEventListener('click',()=>{
  if(!media.matches||document.body.classList.contains('cinema'))return;
  // If the user scrolled while exploring, reveal the whole draw stage
  // synchronously before the existing click handler begins the rotation.
  const r=stage.getBoundingClientRect(), b=mobile.getBoundingClientRect();
  if(b.top<0||r.bottom>window.innerHeight)mobile.scrollIntoView({block:'start',behavior:'instant'});
 },true);
 place();
})();
