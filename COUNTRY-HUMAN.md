# V28–V29 国家／地区人文知识系统

覆盖地点目录内的 199 个国家／地区。跨国目的地分别链接到其涉及的国家，地名和地区分类仍沿用原目录，不表示对主权或政治地位的判断。共 1,393 个类别、5,341 条知识块和 8,916 处段落资料角标。国家条目的 7 类依次为人的精神与价值、历史与身份、社会结构、制度与规则、经济与生产、文化表达、日常生活方式。

## 资料与口径

- [中文维基百科](https://zh.wikipedia.org/)：国家页面逐一匹配，历史选读链接到固定 oldid，内容遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。百科为背景阅读，不取代统计或现行法规。
- [CIA World Factbook 2025 档案](https://github.com/factbook/factbook.json/tree/144d6977b2b01ac1cbd220de754c0a005616760b)：198 个国家／地区的历史档案，主要用于语言、行政、产业、纪念日、文化背景等。有日期的以原字段为准，不当作实时状况。巴勒斯坦使用具体来源明确的统计口径，不混拼地区资料。
- [世界银行 WDI](https://data.worldbank.org/)：人口、教育、就业、健康、公共服务、经济结构、分配等按指标逐一引用，展示各指标实际年份。人均 GDP 不等于个人工资，相关统计不用于价值或政治评价。
- [Pew Research Center](https://www.pewresearch.org/religion/feature/religious-composition-by-country-2010-2070/)：2020 年宗教归属的公开估计，182 个国家／地区匹配；归属不等同于信仰实践。
- [World Values Survey](https://www.worldvaluessurvey.org/WVSContents.jsp?CMSID=Documentation)／EVS 汇编，经 [Our World in Data](https://ourworldindata.org/) 公开数据提供家庭重要性和人际信任指标；分别覆盖 112 和 113 地区。采用波次末年，不假定每一份问卷都在该年采集。
- [UNESCO 非物质文化遗产](https://ich.unesco.org/en/lists)：161 个国家／地区有可匹配的非遗实例，条目链接到对应项目，保留原始名称。共享遗产不排他。
- [Penn World Table / OWID 年均工作时长](https://ourworldindata.org/grapher/annual-working-hours-per-worker)：129 个国家／地区匹配，注明年份，属于就业者实际年均工时而非法定工时。单人家庭数据同样注明原调查年份。

## 内容维护

country-data*.js 为静态离线资料，country-human.js 负责展示；来源数组每项为 [名称, URL]，每段记录为 [标题, 正文, 来源索引数组]。引用角标只在国家人文系统内展示，点击直接打开源网站；不得在没有证据时添加或推断事实。资料缺口明确标注，尤其微型国家与特殊统计地区。已有数据采用真实公开来源，部分档案与非遗字段为辅助翻译，并保留原文链接；不代表已逐项由人手审校，后续应优先补充具体的地方生活、教育、福利、历史习俗的第一手资料、核对翻译和过期统计。

新增或修订资料后执行 `node country-check.cjs`；其余原地点、视频、百科和智能搜索回归检查不应改变。

## V29 第八类：历代思想与价值名言

原有七类不变，第八类覆盖 199 个国家／地区，每地 2–22 条，共 1,141 条、1,347 处引用。详见 [VALUE-QUOTES.md](VALUE-QUOTES.md)。全部类别共 1,592 类、6,482 个知识块，10,263 处引用，3,297 页。

V30 将第八类显示名称简化为「历史名言」，内容、页码与资料来源均不变。
