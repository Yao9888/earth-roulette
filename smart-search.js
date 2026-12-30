// 本地规则生成云旅游关键词；只拼接公开搜索页 URL，不访问或抓取任何视频平台。
// 标签 [中文意图, B站关键词, YouTube关键词]
const smartKinds={
 city:[['实地漫步','街头漫步 实拍','walking tour 4K'],['当地生活','当地生活 市集','local life street markets'],['城市全景','城市漫游 Vlog','city tour travel vlog'],['居民日常','居民街区 日常','neighborhood walk local life'],['城市纪录片','城市 实地纪录片','city travel documentary']],
 town:[['小镇漫步','小镇街巷 实拍','town walking tour'],['当地生活','小镇日常 市集','small town local life'],['风景漫游','小镇风光 旅行','scenic town travel vlog'],['传统街区','老街 建筑','town streets architecture'],['旅行见闻','小镇旅行 纪录','small town travel documentary']],
 village:[['村落漫步','村落漫步 实拍','village walking tour'],['当地生活','乡村生活 日常','village local life'],['传统聚落','传统民居 人文','traditional village houses culture'],['自然与村落','村落风光 旅行','village scenery travel vlog'],['乡村纪录片','实地乡村 纪录片','rural life travel documentary']],
 heritageCity:[['历史街巷','老城漫步 实拍','historic old town walking tour'],['当地人文','当地生活 传统文化','local culture daily life'],['历史建筑','历史建筑 城区','historic architecture city tour'],['城市历史','历史文化 纪录片','city history travel documentary'],['旅行见闻','古城旅行 Vlog','old town travel vlog']],
 island:[['海岛漫游','海岛风光 实拍','island scenic tour'],['海岸实拍','海岸 海滩 漫步','island coast beach walk'],['岛上生活','海岛当地生活','island local life vlog'],['海岛旅行','海岛旅行 Vlog','island travel vlog'],['自然景观','海岛自然 纪录片','island nature documentary']],
 beach:[['滨海漫步','海滨 海滩 漫步','beach waterfront walking tour'],['海滨生活','海滨城市 当地生活','coastal city local life'],['海岸风光','海岸风光 实拍','coastal scenic tour'],['海边旅行','海滨旅游 Vlog','coastal travel vlog'],['城市漫游','城市街巷 实拍','city walking tour']],
 port:[['港湾漫步','港湾 水岸 漫步','harbor waterfront walking tour'],['港城生活','港口城市 当地生活','port city local life'],['海港见闻','海港 实地纪实','harbor travel documentary'],['城市漫游','街头实拍 旅行','city walking tour'],['海港风光','港口风景 旅行','harbor scenic travel vlog']],
 gourmet:[['在地美食','当地美食 小吃','local street food tour'],['市场漫游','本地菜市场 美食','local food market walk'],['饮食文化','传统饮食 美食纪录','traditional cuisine documentary'],['街头实拍','街巷漫步 日常','walking tour local life'],['旅行见闻','美食旅行 Vlog','food travel vlog']],
 mountain:[['山地实景','山地风光 实拍','mountain landscape 4K'],['山径徒步','山地 徒步 实拍','mountain hiking tour'],['自然纪录','山脉 高原 纪录片','mountain landscape documentary'],['远眺全景','山景 全景 实拍','mountain panoramic views'],['旅行见闻','山地旅行 Vlog','mountain travel vlog']],
 wonder:[['地貌实景','自然奇观 实拍','natural landmark scenic footage'],['景区漫游','自然景区 游览','scenic nature walk'],['自然纪录','地貌 自然纪录片','natural landscape documentary'],['俯瞰全景','自然风景 全景','scenic panoramic views'],['旅行见闻','实地旅行 Vlog','nature travel vlog']],
 desert:[['荒漠实景','沙漠 荒野 实拍','desert landscape 4K'],['地貌观察','荒漠 地貌 纪实','desert landscape documentary'],['实地旅行','沙漠旅行 Vlog','desert travel vlog'],['自然风景','沙漠风光 全景','desert scenic views'],['当地见闻','荒漠实地 游览','desert tour on location']],
 polar:[['冰雪景观','冰雪 极地 实拍','polar scenic footage'],['极地见闻','极地旅行 Vlog','polar travel vlog'],['自然纪录','冰雪 自然纪录片','polar nature documentary'],['地貌全景','冰雪地貌 实景','arctic landscape scenic tour'],['当地探索','极地 实地游览','polar landscape tour']],
 lake:[['湖岸漫步','湖岸 徒步 实拍','lakeside walking tour'],['湖泊风光','湖泊风景 全景','lake scenic views 4K'],['自然纪录','湖泊 生态 纪录片','lake nature documentary'],['水岸见闻','湖畔 实地游览','lake shore travel tour'],['湖区旅行','湖泊旅行 Vlog','lake travel vlog']],
 waterfall:[['瀑布实景','瀑布风光 实拍','waterfall scenic footage 4K'],['瀑布观景','瀑布 观景 徒步','waterfall walking tour'],['自然纪录','瀑布 自然地貌','waterfall nature documentary'],['高处视角','瀑布 全景 实拍','waterfall panoramic views'],['旅行见闻','瀑布旅行 Vlog','waterfall travel vlog']],
 volcano:[['火山实景','火山地貌 实拍','volcano landscape footage'],['火山地质','火山地貌 自然纪录','volcano geology documentary'],['景区游览','火山 实地徒步','volcano hiking tour'],['火山全景','火山风景 全景','volcano scenic views'],['旅行见闻','火山旅行 Vlog','volcano travel vlog']],
 rainforest:[['雨林漫步','雨林 徒步 实拍','rainforest hiking tour'],['生态观察','热带雨林 自然纪录','rainforest nature documentary'],['林中实景','雨林风光 实拍','rainforest walking footage'],['生态见闻','雨林 植物 野生动物','rainforest wildlife forest tour'],['旅行见闻','雨林旅行 Vlog','rainforest travel vlog']],
 park:[['公园漫游','国家公园 风光 实拍','national park scenic tour'],['自然步道','国家公园 徒步','national park hiking tour'],['自然纪录','自然地貌 生态 纪录片','national park nature documentary'],['公园全景','自然风景 全景','national park scenic views'],['旅行见闻','国家公园旅行 Vlog','national park travel vlog']],
 ruin:[['遗址实景','古迹遗址 实拍','archaeological site walking tour'],['历史纪录','古文明 遗址 纪录片','archaeological site history documentary'],['建筑观察','遗址建筑细节','ancient architecture site tour'],['现场见闻','古迹游览 实地','historic site guided tour'],['旅行见闻','遗址旅行 Vlog','archaeological site travel vlog']],
 faith:[['宗教建筑','宗教建筑 实拍','religious site walking tour'],['人文见闻','宗教文化 历史纪录','religious heritage documentary'],['建筑细节','建筑内部 外观','religious architecture tour'],['现场游览','文化遗产 实地游览','heritage site travel tour'],['旅行见闻','文化旅行 Vlog','religious heritage travel vlog']],
 castle:[['城堡漫步','城堡 实地游览','castle walking tour'],['城堡建筑','城堡 建筑细节','castle architecture tour'],['历史纪录','历史城堡 纪录片','castle history documentary'],['周边风光','城堡 城墙 风景','castle scenic views'],['旅行见闻','城堡旅行 Vlog','castle travel vlog']],
 architecture:[['建筑实景','建筑 外观 实拍','landmark architecture tour'],['历史纪录','建筑历史 纪录片','architecture history documentary'],['建筑细节','建筑细节 参观','architecture detailed walking tour'],['现场见闻','地标 实地游览','landmark travel tour'],['旅行见闻','地标旅行 Vlog','landmark travel vlog']],
 polarTown:[['极地居民生活','极地 小镇生活','arctic town local life'],['城镇漫步','城镇街巷 实拍','town walking tour'],['冬季生活','冬季街景 居民日常','winter town local life'],['实地纪录','寒冷地区 旅行纪实','northern settlement travel documentary'],['地理旅行','城镇风光 旅行','town scenic travel vlog']],
 southernTown:[['南端城镇生活','当地生活 日常','southern town local life'],['城镇漫步','城镇街巷 实拍','town walking tour'],['南端风光','南端城镇 风景','southern region scenic tour'],['人文见闻','城镇人文 纪录','town travel documentary'],['旅行见闻','城镇旅行 Vlog','town travel vlog']],
 hotTown:[['当地生活','高温城市 居民日常','hot climate local life'],['城市漫步','街头漫步 实拍','city walking tour'],['市场见闻','当地市场 生活','local market walk'],['地理文化','当地人文 旅行纪录','city travel documentary'],['旅行见闻','城市旅行 Vlog','city travel vlog']],
 highTown:[['高原城镇生活','高原城镇 当地生活','high altitude town local life'],['城镇漫步','街巷漫步 实拍','town walking tour'],['地理见闻','高原地貌 城镇风光','highland town scenic tour'],['当地文化','当地风土人情','local culture travel documentary'],['旅行见闻','高原城镇旅行','high altitude town travel vlog']],
 remote:[['孤岛生活','偏远岛屿 居民生活','remote island local life'],['岛上漫游','岛屿 实地漫游','remote island walking tour'],['自然实景','岛屿 地貌 风光','remote island scenic tour'],['人文纪录','岛屿人文 纪录片','remote island documentary'],['旅行见闻','孤岛旅行 Vlog','remote island travel vlog']],
 lowland:[['低洼地貌','低洼地貌 实拍','below sea level landscape'],['自然实景','当地自然风光','landscape scenic footage'],['地貌纪录','地貌 地理纪录片','geography travel documentary'],['现场探索','实地游览 纪实','on location travel tour'],['旅行见闻','当地旅行 Vlog','local travel vlog']]
}
const smartTypeKeys={falls:'waterfall',volcano:'volcano',lakes:'lake',rainforest:'rainforest',desert:'desert',parks:'park',polar:'polar',high:'mountain',wonders:'wonder',islands:'island',ruins:'ruin',castles:'castle',faith:'faith',architecture:'architecture',unesco:'architecture'}
const smartFeatureRules=[
 [/瀑布|冰瀑/,'瀑布实拍','瀑布 水流 实拍','waterfall scenic footage',['waterfall','park','wonder','mountain','village']],
 [/火山口|熔岩|地热/,'火山地貌','火山口 地热 实拍','volcanic crater geological footage',['volcano','park','wonder','mountain','island']],
 [/冰川|冰峡湾|冰河湖/,'冰川冰雪','冰川 冰河 实拍','glacier scenic footage',['polar','mountain','lake','wonder','park']],
 [/珊瑚礁|珊瑚环境|珊瑚景观/,'珊瑚海域','珊瑚 海域 实拍','coral reef underwater tour',['island','beach','park']],
 [/梯田/,'梯田景观','梯田 村落 实拍','terraced fields village tour',['village','town','mountain','park','wonder']],
 [/温泉/,'温泉见闻','温泉 实地旅行','hot springs town tour',['town','village','volcano','park','city']],
 [/盐湖|盐沼/,'盐湖地貌','盐湖 风光 实拍','salt lake scenic footage',['lake','desert','lowland','wonder','volcano']],
 [/运河|潟湖/,'运河与水岸','水岸 运河 漫步','canal waterfront walking tour',['city','town','heritageCity','village','beach','port']],
 [/城墙|城防/,'城墙与古街','古城墙 实地','historic city walls walking tour',['heritageCity','town','ruin','castle','architecture']],
 [/石窟|洞穴/,'石窟或洞穴','石窟 洞穴 实拍','cave site walking tour',['ruin','architecture','faith','park','wonder']],
 [/木屋|传统民居|合掌|石屋/,'传统民居','传统民居 实拍','traditional houses village walk',['village','town','heritageCity']],
 [/古港|港湾|海港/,'港湾风光','港湾 风景 实拍','historic harbor waterfront tour',['port','city','town','heritageCity','beach','island']],
 [/宗教|寺院|神庙|教堂/,'宗教文化','宗教建筑 参观','religious heritage architecture tour',['faith','ruin','architecture','heritageCity']],
 [/博物馆/,'文化馆藏','博物馆 城市文化','museum city culture tour',['city','heritageCity','town']],
 [/雨林|云雾森林/,'森林生态','森林 徒步 自然实景','forest trail nature footage',['rainforest','park','wonder','mountain','island']],
 [/沙丘|沙漠/,'沙丘荒漠','沙丘 荒漠 全景','sand dune landscape footage',['desert','wonder','park','lowland']],
 [/草原|高山草甸/,'草原风光','草原 山地 实拍','grassland landscape scenic tour',['mountain','park','wonder']],
 [/港口城市|海运|港口经济/,'港口生活','港口城市 水岸','port city waterfront walk',['city','port','heritageCity']]
]
const smartSpecific={
 'Tokyo':[['街区特辑','涩谷 新宿 街头','Shibuya Shinjuku street walk']],
 'Kunming':[['滇池风光','滇池 海埂大坝 实拍','Dianchi Lake waterfront walk'],['云南街巷','云南 老街 美食','Yunnan old streets food tour']],
 'Beijing':[['古都街巷','胡同 老城 实拍','hutong old town walking tour']],
 'Shanghai':[['外滩漫步','外滩 黄浦江 实拍','Bund Huangpu River walking tour']],
 'Chengdu':[['川菜见闻','川菜 市集 小吃','Sichuan street food local market']],
 'Xian':[['关中古都','城墙 回民街 实拍','city wall Muslim Quarter walking tour']],
 'Dali':[['苍洱风光','苍山 洱海 实拍','Cangshan Erhai Lake scenic tour']],
 'Paris':[['塞纳河漫步','塞纳河 历史街区','Seine historic city walk']],
 'London':[['泰晤士河畔','泰晤士河 市区漫步','Thames riverside walking tour']],
 'New York':[['曼哈顿街景','曼哈顿 街头实拍','Manhattan street walking tour']],
 'Vancouver':[['滨水公园','斯坦利公园 滨水 实拍','Stanley Park seawall walk']],
 'Sydney':[['悉尼海港','海港大桥 歌剧院 实拍','Sydney Harbour Bridge Opera House walk']],
 'Istanbul':[['历史城区','博斯普鲁斯 海峡 古城','Bosphorus historic city tour']],
 'Machu Picchu':[['印加遗址','印加古城 梯田 实拍','Inca ruins terraces walking tour']],
 'Angkor Wat':[['吴哥古迹','吴哥窟 寺庙 实拍','Angkor temple complex walking tour']],
 'Giza Pyramids':[['古埃及遗址','古埃及 吉萨 金字塔 实拍','Giza pyramid complex archaeological tour']],
 'Grand Canyon National Park':[['峡谷地层','科罗拉多河 大峡谷 观景','Colorado River canyon viewpoint']],
 'Yellowstone National Park':[['地热与间歇泉','间歇泉 地热 地貌','geysers geothermal landscape']],
 'Lake Baikal':[['贝加尔湖冬季','蓝冰 冰湖 实拍','Baikal winter ice scenic footage']],
 'Erhai Lake':[['苍洱湖岸','苍山 洱海 环湖','Cangshan Erhai lakeside walk']],
 'Niagara Falls':[['马蹄瀑布','马蹄瀑布 实景','Horseshoe Falls viewpoint']],
 'Mount Fuji':[['富士山景','富士山 山景湖畔','Mount Fuji scenic lakeside views']],
 'Mount Everest':[['珠峰远景','珠穆朗玛峰 喜马拉雅 山景','Himalayas Everest panoramic view']],
 'Huangling Wuyuan':[['晒秋村落','晒秋 徽派民居','autumn harvest traditional village']],
 'Hongcun':[['徽派古村','月沼 南湖 徽派民居','Huizhou traditional village walk']],
 'Shirakawa-go Ogimachi':[['合掌造民居','合掌造 农家 聚落','Gassho-zukuri traditional village']],
 'Nozawa Onsen':[['温泉村生活','野泽温泉 温泉村','Nozawa hot spring village walk']],
 'Nazca Lines':[['地画鸟瞰','纳斯卡地画 空中 实拍','Nazca geoglyphs aerial tour']],
 'Ahu Tongariki':[['摩艾石像','摩艾 石像 祭坛','Moai ceremonial platform tour']],
 'Rapa Nui':[['摩艾与岛屿文化','摩艾 石像 岛屿文化','Moai island culture documentary']],
 'Longyearbyen':[['斯瓦尔巴小镇','斯瓦尔巴 朗伊尔城 当地生活','Svalbard Longyearbyen town life']],
 'Otite':[['当地生活实拍','当地生活 实拍','local life video'],['地点漫步','实地漫步','walking tour'],['当地见闻','实地旅行见闻','local travel vlog'],['地理位置记录','地方风光 实拍','local landscape video'],['地方纪实','当地人文 纪实','local documentary']]
}
const smartCache=new Map()
function smartSearchKind(i,selected='all'){
 const p=places[i],card=typeof knowledgeById!=='undefined'?knowledgeById.get(p[1]):null
 const has=k=>!!topics[k]?.rows.has(i)
 const settlement=!!details[i]||has('capitals')||has('towns')||has('villages')||has('heritage')||((has('polar')||has('cold')||has('farNorth')||has('farSouth'))&&/聚居|社区|居民点|城镇|聚落|首府|港城|村落|科研基地/.test(card?.intro||''))||!!card?.facts.some(([l])=>l==='2025 年城市人口（UN估计）'||l.startsWith('首都／驻地'))
 const natural=['falls','lakes','volcano','rainforest','desert','islands','parks','polar','high','wonders']
 // A named waterfall/park/island remains a geographic site, even where the nearby city has a similar name.
 if(has('islands'))return 'island'
 if(has('villages'))return 'village'
 if(has('towns'))return 'town'
 if(settlement){
  if(selected==='gourmet'&&has('gourmet'))return 'gourmet'
  if(selected==='ports'&&has('ports'))return 'port'
  if(has('farNorth')||has('cold')||has('polar'))return 'polarTown'
  if(has('farSouth'))return 'southernTown'
  if(has('altitude')&&selected==='altitude'||has('high')&&selected==='high')return 'highTown'
  if(has('heat')&&selected==='heat')return 'hotTown'
  if(has('heritage')||['unesco','faith','ruins','castles','silk','architecture'].includes(selected)&&has(selected))return 'heritageCity'
  if(has('gourmet'))return 'gourmet'
  if(has('ports'))return 'port'
  if(has('beaches'))return 'beach'
  return 'city'
 }
 if(natural.includes(selected)&&has(selected))return smartTypeKeys[selected]
 for(const k of natural)if(has(k))return smartTypeKeys[k]
 if(has('remote'))return 'remote'
 if(has('farNorth')||has('cold'))return 'polarTown'
 if(has('farSouth'))return 'southernTown'
 if(has('heat'))return 'hotTown'
 if(has('altitude'))return 'highTown'
 if(has('below')||has('dry'))return 'lowland'
 if(['faith','ruins','castles','architecture','unesco'].includes(selected)&&has(selected))return smartTypeKeys[selected]
 for(const k of ['castles','ruins','faith','architecture','unesco'])if(has(k))return smartTypeKeys[k]
 return 'city'
}
function smartBases(i){
 const [cn,en,c]=places[i]
 let base=videoSearchQueries(i).walk.replace(/(?: hiking walking tour| walking tour street life)$/,'').trim()
 const countryEn=videoSearchCountries[c]||''
 // Keep a single country qualifier; aliases from V19 already identify the difficult toponym.
 if(countryEn&&base.endsWith(countryEn+' '+countryEn))base=base.slice(0,-countryEn.length).trim()
 if(en==='Otite')base='Otite Okene Kogi State Nigeria'
 const card=typeof knowledgeById!=='undefined'?knowledgeById.get(en):null
 let admin=card?.facts.find(([l])=>l==='所在一级行政区')?.[1]||''
 if(!/^[\u3400-\u9fff]+(?:省|市|自治区|地区|州|县|区)$/.test(admin))admin=''
 if(en==='Otite')return {b:'尼日利亚 奥蒂特 Otite Okene Kogi',y:base}
 if(c==='中国'&&admin&&!cn.includes(admin.replace(/省|市|自治区$/,'')))return {b:admin+' '+cn,y:base}
 if(c==='中国')return {b:cn,y:base}
 if(countryKeys(i).length>1)return {b:cn+' 耶路撒冷',y:base}
 return {b:c+' '+cn,y:base}
}
function smartSearchOptions(i,platform,selected='all'){
 const key=i+'|'+platform+'|'+selected
 if(smartCache.has(key))return smartCache.get(key)
 const p=places[i],kind=smartSearchKind(i,selected),base=smartBases(i)
 const card=typeof knowledgeById!=='undefined'?knowledgeById.get(p[1]):null
 const specific=smartSpecific[p[1]]||[]
 const matched=smartFeatureRules.filter(([re,_,b,y,kinds])=>kinds.includes(kind)&&re.test(card?.intro||'')).slice(0,2).map(x=>x.slice(1,4))
 const definitions=[...specific,...matched,...(p[1]==='Otite'?[]:smartKinds[kind])]
 const seen=new Set(),opts=[]
 for(const [label,b,y] of definitions){
  const q=((platform==='b'?base.b+' '+b:base.y+' '+y).replace(/\s+/g,' ').trim())
  if(!q||seen.has(q))continue
  seen.add(q);opts.push({label,query:q,url:platform==='b'?'https://search.bilibili.com/all?keyword='+encodeURIComponent(q):'https://www.youtube.com/results?search_query='+encodeURIComponent(q)})
  if(opts.length>=6)break
 }
 // If the Chinese platform has no direct indexed link, also offer the original place spelling without requiring a Chinese transliteration.
 if(platform==='b'&&!p.slice(5).some(f=>f[0].startsWith('BV'))&&p[2]!=='中国'&&p[1]!=='Otite'){
  const q=(base.y+' 实拍 旅行').trim()
  if(!seen.has(q)){const original={label:'原地名实拍',query:q,url:'https://search.bilibili.com/all?keyword='+encodeURIComponent(q)};if(opts.length>=6)opts[opts.length-1]=original;else opts.push(original)}
 }
 smartCache.set(key,opts);return opts
}
function smartCanOpen(last,now,platform,query){
 const dt=now-last.at
 return dt>=2500 && !(last.query===query&&last.platform===platform&&dt<8000)
}
