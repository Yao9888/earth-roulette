# 地球盲盒 · Earth Roulette

今天去哪里？选一个主题，转动 3D 地球，看看落点附近的人怎么逛街、吃饭和生活。

**[打开地球盲盒](https://earth-roulette-fahu-7k2.ripeowl256.chatgpt.site) · [查看 四大类 34 个子专题的进度与计划](ROADMAP.md)**

Spin an interactive globe, pick a random destination and explore it through travel vlogs on Bilibili and YouTube.

## 第一次玩

1. 先选人类城市、自然地理、文明与历史或地球极限，再选子专题。想让结果更意外，就把地区和国家留在全部。
2. 随机抽取地点，点开片单里的视频。也可以从城市库直接查看感兴趣的地方。
3. 标记到访足迹。换设备之前先导出个人记录，网页工具包本身不包含足迹。

## 在地球上点选城市

切换到「自由旋转」，拖动时保留圆点，松手不自动选城。点击单个圆点直接查看片单，密集区域按屏幕距离列出候选，点名称即可定位。双击仍用于缩放。甩动选城模式沿用转动时暂时隐藏普通点、停稳后就近选城的规则。

## 放大地球

在地球上滚动鼠标滚轮，或用两根手指捏合。单指拖动仍可旋转。双击或双点切换 2 倍与原始大小，也可以点 − / + 微调。点击倍率只恢复大小，“回到目的地”同时居中所选城市。

V20 默认加载 4K（4096×2048），不会因缩放自动加载 8K。点击倍率右侧画质选择器可手动切换 8K（8192×4096）或返回 4K；设备须支持 8192 像素 WebGL 纹理，加载或上传失败时保留原画质。实际放大上限随屏幕尺寸和像素密度变化，4K 硬上限 4 倍，8K 硬上限 8 倍。切回 4K 时自动收回超出清晰度限制的倍率，旋转时降低画布分辨率，停稳后恢复。便携版嵌入两档贴图，默认仅解码并加载 4K。此功能适合观察区域地形，无法解析街道。

两档贴图均由 [NASA Earth Observatory · Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) 的 [2004 年 8 月地形和海底地貌图](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/august/world.topo.bathy.200408.3x21600x10800.jpg) 缩小、压缩而成。原图 21600 × 10800，非实时影像。仓库不包含视频封面。

## 当前数据

V24 收录 **977 个地点、1,892 个不同的视频编号**。选择「全部地点」可抽取全部 977 个地点，其中 976 个有视频直链。仅有搜索入口的地点不计入直链数。专题间有重叠。世界文化遗产按游戏目的地点位计数，同一项遗产可有多个组成地点，并非 UNESCO 独立遗产项目数。极限专题收录有依据的代表地点，不作为全球排名。

| 主题 | 可抽 | 有直链 | 仅搜索 | 只看 B 站 |
|---|---:|---:|---:|---:|
| 百万级城市 | 511 | 510 | 1 | 278 |
| 各国首都及政府驻地 | 203 | 203 | 0 | 121 |

自动模式优先匹配专题和中文标题，标题语言未必等于解说语言。缺片时提供 B 站地点游记、YouTube 地点原名＋国家／地区＋实地街景或旅行见闻搜索。只看 B 站会过滤没有 B 站直链的地点。原平台决定视频可用性。本轮扩充的地点、专题归类、坐标和视频依据见 [catalog-sources.json](catalog-sources.json)；原地址与片单保留。此前四大类现有地点均已搜索补片；只有奥蒂特（Otite，尼日利亚科吉州）未找到可信专属视频，保留精准搜索，不冒用邻近城镇视频。 2026-12-30 根据公开权威地理来源和视频索引核对地点、标题，未逐条试看。

## 本地运行

下载并解压仓库，在项目根目录运行以下命令。无需安装前端依赖。

```sh
python3 -m http.server 8000
```

打开 http://localhost:8000/ 。Windows 也可以使用 `py -m http.server 8000`。如需离线浏览，运行 `python3 portable.py` 后解压生成的 EarthBox.zip，双击 EarthBox.html。视频播放需要联网，最新代码以仓库根目录为准。

## 维护指南

| 文件 | 修改位置 |
| --- | --- |
| index.html | 页面布局、样式、筛选控件和弹窗 |
| globe.js、earth.jpg、earth-8k.jpg | 地球渲染与表面贴图 |
| data.js | 地点、坐标、视频编号、主题成员和 ready 函数 |
| app.js | 抽取、地理筛选、足迹、片单与计划面板 |
| portable.py | 单文件便携版打包（两档贴图） |
| quality.cjs | 画质与缩放逻辑回归测试 |
| catalog-sources.json | V21 起新增及复用地点的来源、坐标、专题依据和视频编号 |
| catalog-check.cjs | 校验新增来源、地点及专题归属 |

提交新地点时请附中英文地名、国家或地区、经纬度和来源。修复视频时请附地点、失效链接与替代 Vlog，优先推荐中文实拍。外部视频及相关素材的权利归各自权利人所有。

运行 `python3 portable.py` 可重新生成单文件离线包。修改画质后运行 `node quality.cjs`；修改数据后运行 `node coverage.cjs` 与 `node catalog-check.cjs` 核对统计、来源及专题归属，并在页面测试随机抽取、切换主题、空结果和足迹导出。

