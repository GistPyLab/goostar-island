# 星布谷地 · 星球布局

[全部布局](https://gistpylab.github.io/goostar-island/)　·　[花市后街 · 百花溪](https://gistpylab.github.io/goostar-island/#plan/bloom)　·　[花市后街 · 塔法](https://gistpylab.github.io/goostar-island/#plan/tafa)　·　[花市后街原版](https://gistpylab.github.io/goostar-island/#plan/market)　·　[等鲸眨眼](https://gistpylab.github.io/goostar-island/#plan/whale)　·　[双瀑天门](https://gistpylab.github.io/goostar-island/#plan)　·　[梅隐雪泉乡](https://gistpylab.github.io/goostar-island/#plan/plum)　·　[六芒萤雪谷](https://gistpylab.github.io/goostar-island/#plan/crystal)　·　[抱抱熊拼布镇](https://gistpylab.github.io/goostar-island/#plan/bear)　·　[弦月灯港](https://gistpylab.github.io/goostar-island/#plan/moon)

## 双瀑天门 · 照秋行

[平视穿门](https://gistpylab.github.io/goostar-island/#plan/autumn/1/eye) · [照秋十五景](https://gistpylab.github.io/goostar-island/#plan/autumn/album) · [全岛布置](https://gistpylab.github.io/goostar-island/#plan/autumn) · [从车站找起点](https://gistpylab.github.io/goostar-island/#plan/autumn/1/start) · [原版双瀑天门](https://gistpylab.github.io/goostar-island/#plan)

- 按塔法底图保留海岸、车站和中心设施。西南车站出口 B 沿三格宽的石路往北，走 8 格到两潭之间，走满 22 格到照秋池。上西阶进松林茶径，上东阶到枫桥水市。平视可拖动进度或自动往返，弧面只模拟远景遮挡。
- 15 处景观和 9 条游线共用可编辑的地形。西北用金色花带勾出梯田，东侧 10 户分居三层。55 格菜园分置四块田，家门、田口与灶台围成 42 格的短环路。秋色树冠和石面花纹为配色示意，可换成阔叶树配暖色花、普通浅色铺地。
- 用 `node tests/autumn.test.cjs` 检查步行连通、桥坡、机位、负荷和存档隔离。默认分区最高 7,400，16 × 16 分区的 256 种整格偏移中最高 8,975 / 10,000。模型含农田、花木和家具。负荷、树距、落水边界与桥坡吸附须以游戏内放置结果为准。

## 花市后街 · 两条沿坡游线

[沐雪长街全岛图](https://gistpylab.github.io/goostar-island/#plan/ridge) · [六段山街和 36 院](https://gistpylab.github.io/goostar-island/#plan/ridge/album) · [开扇谷 · 水脉花街](https://gistpylab.github.io/goostar-island/#plan/river/30/3d) · [双袖潭平视](https://gistpylab.github.io/goostar-island/#plan/river/30/eye)

- 山街版沿潮埠花坡、隔溪两街、花扇岭、雪顶邻里、一湾三席和南岸散场串起 36 院。先点相册横幅看整段街，再从院内的「连街 3D」切换到「单院看」。院界共 5,785 格。云朵邮局保留原来的平院，其余 35 院各有至少两层可从车站步行到达的空地。增加 15 段石阶和 28 段简木斜坡。按预设顺序，36 段院间路线合计从 1,288 格缩短到 1,048 格，不含停留点间绕行。
- 水脉花街保留西北 31 × 31 格的开扇谷。西溪串起白花口、染溪台、双袖潭、白鹭汀，东泉从果园落向茶湾。由南街上层望向贝壳剧场，绕木场桥到松果弯。地图的「七段游线」可选路口，定位后点平视。
- 两套方案分别有 77 格和 89 格菜园，存档与原方案分开。山街版两档预设负荷峰值均为 8,275，平移 16 × 16 格分区的全部 256 种偏移后最高 9,450。水脉花街两档分别为 6,775 和 6,950，偏移后最高分别为 8,550 和 9,000。估算包含相邻庭院，手动增补物件后需复查。实际负荷、坡口吸附和桥头留地以游戏内为准。
- 在仓库根目录运行 `node tests/ridge.test.cjs` 和 `node tests/river.test.cjs` 可复查地形、步行连通性、机位、分区负荷与存档隔离。

## 花市后街 · 沐雪季 36 景

[36 景全院相册](https://gistpylab.github.io/goostar-island/#plan/stroll/album) · [主题庭院交互布置](https://gistpylab.github.io/goostar-island/#plan/stroll) · [主题庭院 77 格](https://gistpylab.github.io/goostar-island/#plan/stroll77) · [云朵邮局全院](https://gistpylab.github.io/goostar-island/#plan/stroll/s23/yard) · [进院平视](https://gistpylab.github.io/goostar-island/#plan/stroll/s23/eye) · [原大庭院](https://gistpylab.github.io/goostar-island/#plan/parade) · [原大庭院 77 格](https://gistpylab.github.io/goostar-island/#plan/parade77) · [原紧凑版](https://gistpylab.github.io/goostar-island/#plan/pocket) · [原紧凑版 77 格](https://gistpylab.github.io/goostar-island/#plan/pocket77)

- 36 座庭院在塔法底图上独立划界，共 5,785 格。各占 110 至 286 格，面积包含院内房屋、地形和通道。第 23 景为 16 × 12 格，从红邮筒沿三朵云走到家门，两侧分设喝茶、荡秋千与写信的位置。
- 点击地图景号或「36 景相册」选择庭院。相册展示 89 格农田版的预设全院图。点图片查看设计说明，点「全院 3D」查看包含本地编辑的立体模型，左右拖动或调整俯角和远近。切到「进院平视」可看周围街景、横移和调高镜头。站回 P 点可回到地面机位。
- A 是地标，P 是拍照站位。两个停留点可独立定位。35 座主题庭院点「看院内走法」可显示 P → ① → ② 的分段路线。第 11 景借用院外一格坡脚转身。用「找起点」从地标分段量格，或查看去下一景的走法。摆件清单支持逐件定位、收起和恢复。全院模型只显示中心落在院界内的物件。屋顶、云朵铺地、雪花和绿篱造型为示意，实际样式与星球曲率以游戏为准。
- 规划沿用林间花市的底图，局部调坡、移房和分流。主题庭院有 1,404 件可切换的花木和摆设。23 号保留原来的 50 件，其余 35 院单独安排入口、摆放方向和铺地。默认 89 格农田，另有 77 格留行版。「分区负荷」扫描 256 种区界偏移，跨区家具按整件计，89 格和 77 格主题庭院默认区界最高分别为 8,275 和 8,175，扫描后峰值均为 9,500 / 10,000。点「复核区界」可查峰值构成及相邻院子落在同个分区的范围。估算含原有建筑和作物。门面、摊位图案与铺地为预览示意，另摆装饰时请补计，按游戏橙线核对。
- 紧凑版保留原有 209 件摆设和本机存档。原大庭院在 #plan/parade 下保留 1,204 件摆设和原来的本机存档。三套方案均可从同一景号互切，六个版本独立保存。单景链接可用 `#plan/stroll/s01` 到 `#plan/stroll/s36`，后缀 `/yard` 为全院，`/eye` 为平视，`/3d` 为全岛透视，`/start` 为找起点。紧凑版使用 `#plan/pocket`，无全院模式。链接不含本地编辑。
- 在仓库根目录运行 `node tests/gardens.test.cjs` 和 `node tests/stroll.test.cjs`，检查院界、路线、房门、机位、停留点、院内路线、视角、负荷和版本隔离。

## 花市后街 · 半山花埠

[交互布置](https://gistpylab.github.io/goostar-island/#plan/hillside)　·　[六处平视对照](https://gistpylab.github.io/goostar-island/#plan/hillside/5/walk)　·　[花阶透视](https://gistpylab.github.io/goostar-island/#plan/hillside/5/3d)　·　[从平台找正阶](https://gistpylab.github.io/goostar-island/#plan/hillside/5/start)

- 从友邻中心平台南沿外第一格起，南 2、西 19、北 6 格到正阶脚。沿正阶上切花台，西折两格，再上 05 号院。街口到门前共 29 格。灶前、田口和家门前仍有 42 格平路环线。
- 16 处分区各有平视。首页点「平视走花阶」或工具栏点「沿街走」查看六个重点位置、旧版对照、剖面和挖填图。打开实时 3D 后能沿花阶移动，点「在图上布置」返回选中街区。对照图展示预设，编辑器的 3D 透视和平视会同步本地修改。
- [89 格](https://gistpylab.github.io/goostar-island/#plan/hillside/3/build) 与 [77 格](https://gistpylab.github.io/goostar-island/#plan/hillside77/3/build) 分开保存。后者在日用田和同种田各留一行。半山花埠按跨区物件整件计入各区，明细可查分摊值。满种预设西区 9350、东区 9725，留行版西区 8150、东区 8525。分区线偏移试算以原预设为准，建造时仍需核对实机橙线。
- 施工工程量对照塔法初始图。漫游中的挖填图对照百花溪预设，二者相差 1563 格。新增 9 段坡各预留 2 × 6 格，原 4 桥、6 坡沿用旧图示意位置。请先试桥端、上下坡净空与水口吸附。[坡道尺寸参考](https://askpetitplanet.com/zh-hans/guides/planetmaker-terraforming)
- 编辑器与对照视图共用 `hillside/data.js`。旧图和分界测试数据在 `hillside/reference.js`。预览使用本地 Three.js 0.179.1，许可见 `hillside/three.min.js` 文件头。图片、脚本均由同站点提供，用静态 HTTP 服务预览。执行 `node tests/hillside.test.cjs` 检查全图通行、坡道、负荷与存档隔离。

## 星球攻略

[杂交花图鉴](https://gistpylab.github.io/goostar-island/#guide/flowers)　·　[百花溪六畦育种圃](https://gistpylab.github.io/goostar-island/#plan/bloom/17)

- 通过首页花卡或顶部「攻略」查询 13 个花种的 48 个目标花色。星漫风铃草可用两种组合，共 49 条配方。按目标、亲本或星系搜索，结合品质和未收集筛选。勾选记录保存在当前浏览器的 `goostar.flowers.v1`，与造岛存档分开。
- 选中配方即可从基础花逐步查看亲本和摆法。两株起步、四角围种和百花溪一畦都是摆放示例。图中的空格用于出苗，不保证次日一定出目标花。育种圃入口打开原有规划，不会自动在地图种花。
- 四张配方长图和花朵图标收在 `assets/flowers`。图册原稿整理于 2026-12-18，配方及图标来源为[星布谷地 BWIKI](https://wiki.biligame.com/xbgd/杂交)，摆法参考[花卉图鉴](https://www.taptap.cn/moment/881670720705269402)。2026-12-21 复核配方和品质。
- `flowers.js` 维护配方、顺序和图标索引，`guides.js` 与 `guides.css` 负责浏览和交互。运行 `node tests/flowers.test.cjs` 检查亲本、花种数量、多步配方、收集去重和相邻格。

## 菜园分区与负荷

[百花溪菜园](https://gistpylab.github.io/goostar-island/#plan/bloom/3/build)　·　[塔法原貌菜园](https://gistpylab.github.io/goostar-island/#plan/tafa/3/build)　·　[百花溪透视检查](https://gistpylab.github.io/goostar-island/#plan/bloom/3/3d/build)

- [四树田园](https://gistpylab.github.io/goostar-island/#plan/bloom/3/3d/build) 按实机截图估算六块田，共 89 格。西区两块 2 × 2、日用 6 × 4、香草 6 × 2 共 44 格，作物估算 8800 点。东区同种 6 × 4、轮作 7 × 3 共 45 格，作物估算 9000 点。先核对游戏橙线，再铺中间细田埂。田南留出横向通道，四棵树按一、二、一分组。
- 从平台南沿中点向南 2 格到晒谷场，向东 12 格到灶前，再向东 9 格到田口。选择任意田块可查看第一株与田口的距离。切换「放大田块」和「庭院全景」可对照西侧留种圃、分拣院与花廊。新旧版本分别保留施工、负荷补记、摆设、标记和找起点进度。
- [原版 55 格](https://gistpylab.github.io/goostar-island/#plan/bloom55/3/3d/build) 的田口是灶前横路和自宅南北路的交点。由此往西 6 格、北 3 格是同种田左上角，往右排 6 列、往下共 3 行。西区 18 格作物占 3600 点。东区日用 24 格、混种 9 格、试种 4 格在原位，作物合计 7400 点。
- 旧图把 24、9 和 18 格放在同一区，51 格需 10200 点，连试种角一起共 11000 点。百花溪原版和塔法原貌加载旧预设时，若四畦仍在原位置、目标可用且负荷允许，页面会把 18 格同种田调整到西侧。打开页面不会写回原存档。可撤销，撤销后下次打开会保留旧田位。自定义田位和有冲突的西侧位置不会自动调整。
- 「施工 → 菜园」默认查看当前分区。点地图只查格子。要试放，先选择田块并点「移动田块」，再指定新位置。试放结果单独显示，地图上的分区负荷保持当前值。确认后才会更新图纸，按「取消试放」可返回查看。
### 四树田园区域负荷

在「施工 → 菜园」点开分区下的负荷明细，可逐项核对预设花木、家具、建筑、自摆物件和补记。展开「周边负荷」查看相邻三个区域。估算按塔法模板和图上占地计算，未读取游戏存档。以游戏橙线、实际家具款式、朝向和摆放后的读数为准。

| 分区 | 作物 | 花木 | 家具 | 建筑分摊 | 合计 | 剩余 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 西区 | 8800 | 225 | 300 | 0 | 9325 | 675 |
| 东区 | 9000 | 0 | 0 | 207.14 | 9207.14 | 792.86 |

- 调整前西区为 10325 点。将分拣桌及桌上的杯子、长凳、收纳箱挪到西侧，花树南移，两盏灯分别西移和北移，共转出 1000 点。89 格田和田南四棵树不变。分拣院估算 3375 点，田南西侧 1516.67 点、东侧 2400 点，每侧均含两棵 300 点的塔法花树。
- 西区三株花共 225 点、街巷铁艺路灯 100 点、烹饪台按预留范围 3/6 分摊 200 点。若烹饪台整个落在西区则为 9525 点。东区格连商店落入 14/49 格，分摊 725 × 14/49 点。
- 单区按 16 × 16 格估算，上限 10000 点。作物按种满每格 200 点，花畦只算种植行，每株或每个花丛标记 75 点。树按树干落格，路面图案只作铺装。跨区按图示占地比例分摊，区域合计显示至小数点后两位。树种及家具款式为参考，手动图标每个按一件参考物品计费。花树按塔法或禾夏花树估算，木料堆参考麦草垛。
- 旧版四树田园保留存档。预设家具能安全迁移时按新版重排，可撤销。若新位置与已有施工或摆设冲突，会提示保留旧摆法。补记绑定区域，旧补记可能重复，需按实机核对。切换图层只改变显示。
- 资料参考 [区域负荷与植物](https://petitcatalog.com/guides/area-load)、[谷地工坊跨区分摊说明](https://petitmaker.com.cn/zh/changelog/)、[路灯](https://petitcatalog.com/furniture/laneway-streetlamp-1831)、[烹饪台](https://petitcatalog.com/furniture/cooking-counter-10261)、[长凳](https://petitcatalog.com/furniture/park-bench-1142)、[桌子](https://petitcatalog.com/furniture/refined-mahogany-long-table-1276)、[杯子](https://petitcatalog.com/furniture/pink-and-white-ceramic-cup-1155) 及下方社区模板。

## 花市后街 · 百花溪

[全岛 15 区](https://gistpylab.github.io/goostar-island/#plan/bloom)　·　[俯瞰北台地](https://gistpylab.github.io/goostar-island/#plan/bloom/17/3d)　·　[西岸手作院起点](https://gistpylab.github.io/goostar-island/#plan/bloom/20/start)　·　[东池观瀑](https://gistpylab.github.io/goostar-island/#plan/bloom/27/eye)　·　[地形对照](https://gistpylab.github.io/goostar-island/#plan/bloom/build)

- 这是塔法整岛改造方案。保留原海岸、车站和友邻广场，重整两条溪流、北部台地与南侧低地。首页仍可进入塔法原貌、花市后街原版和其余六套方案。各版本的施工、摆设、标记和找起点进度独立保存。
- 第一期先建广场东南的四树田园、灶台和家门环路，向西接花摊，向南接留种园。第二期从车站迎宾市集上坡，沿西岸做手作院和采木林。第三期上北台地，布置渔湖、六畦育种圃、采果园，再从东侧下到茶歇湾、花色展园和野餐坡。最后布置南滩雪人场。
- 图层面板可选 15 个分区，点图上地名可放大。每区都有一个左右移动的平视机位。打开动线图可切换收菜、北台地、西岸、东池、南街和花市六条路线。导出俯视布置图时可切换地名。
- 「施工 → 对照」按颜色显示格位改动，点击格子检查原高、目标高度和水陆类型。预设相对社区模板有 7,901 格变化。削低 14,161 格层，垫高 1,531 格层，填水 408 格，挖水 620 格。这些是净差，一格可能同时改变高度与水陆。实际施工顺序、切角修直和临时填挖的操作量另计。「还原此格」恢复百花溪的设计值。
- 底图来源与下方塔法说明相同。房屋、桌椅、箱子、花木和铺装作为布局参考，未读取个人存档。交流用图不预测植物生长、杂交结果、鱼类刷新或家具功能。路网按整格校验，桥坡与完整边界需在游戏内复核。
- 运行 `node tests/terrace.test.cjs` 检查路网与入口、相机横移、桥坡、水岸高差、地形差值、复原和保存隔离。

## 花市后街 · 塔法

[交互布置](https://gistpylab.github.io/goostar-island/#plan/tafa)　·　[定位晒谷场](https://gistpylab.github.io/goostar-island/#plan/tafa/1/start)　·　[检查花市桥](https://gistpylab.github.io/goostar-island/#plan/tafa/6/build)　·　[花街透视](https://gistpylab.github.io/goostar-island/#plan/tafa/5/3d)　·　[平视](https://gistpylab.github.io/goostar-island/#plan/tafa/5/eye)

- 先在平台南沿正中找外侧第一格平地。偶数宽取偏东一格，当作 A 点。车站上岸处是备用地标 B。A 向南 2 格到晒谷场，再向东 12 格到灶前、9 格到田口。家门、田口、灶前和回巷构成 42 格矩形环路。
- 原河道上保留 5 格水的花市桥与下游 3 格水的归田板桥。两处斜坡均上升一层。点「施工」查看冲突、自动寻找桥坡位置或更换户型与朝向。地图上的彩框用于预览，点确认才会写入。点选已有设施后可移动或移除。
- 「施工 → 菜园」可单移同种田、主田或整园。主田以日用田西北角定位，含田埂复核 15 × 13 格。单移同种田只检查 6 × 3 格及各区负荷。工程量按当前图和初始模板的净差统计，垫高与削低按格层计，挖水与填水按格计。橙框表示改动。图层里的「水系高地」可单独看地形。
- 施工记录、物件、标记和定位进度分别保存在当前浏览器。塔法与禾夏的存储互相独立。禾夏为同一布局的对照，切换后查看标红位置。原版和其他六套方案仍在原路径，保留原图与旧版工具。
- 地形来自社区初始模板，未读取玩家存档。网格包含外围海岸。预设收菜路线按路口中心测量，建筑移位后要自行复量。家园与商店等按社区参考占地，友邻用 5 × 6、6 × 6 两种示例建筑包。高度图简化切角。净跨、坡面和重叠按整格初筛，仍需在游戏中试放。菜园分区规则见上方说明。
- 地形与物件数据参考 [PetitMaker](https://github.com/Stry233/PetitMaker/tree/b334d02681a93476af30f55582883b2c6470b141) 的塔法、禾夏模板、物件目录与规则。Copyright 2026 PetitMaker contributors · [FSL-1.1-ALv2](https://github.com/Stry233/PetitMaker/blob/b334d02681a93476af30f55582883b2c6470b141/LICENSE)。本项目的 `terrain.js` 保存转换后的地形。另见 [建造指南](https://gamewith.ai/petitplanet/zh-hans/articles/planet-building-guide) 和 [搬家与建筑包](https://gamewith.ai/petitplanet/zh-hans/articles/house-location-and-moving)。
- 运行 `node tests/terrace.test.cjs` 可检查预设、坡道、双排桥位、菜园移动、工程量与存储隔离。

## 看图和布置

- 首页点岛屿或主题卡片直接打开对应的交互地图。顶部可以切换九套布局，另有禾夏对照视图，地图左上角可以选分区。「全部布局」返回首页。
- 双瀑天门有 13 个分区，点旗帜可从西南入口出发。「九景图鉴」可切换氛围图、模型视角和地图定位。[下载双瀑图册](assets/guide.pdf)
- 花市后街从首页直接进入 144 × 128 格交互图。点「动线图」可切换全岛、回家做饭、带客逛市、串门访邻、花市后圃、原湖岸对比与街景，右上角回到对应分区。[3D 透视](https://gistpylab.github.io/goostar-island/#plan/market/3d)　·　[找晒谷场](https://gistpylab.github.io/goostar-island/#plan/market/1/start)　·　[全岛图](assets/market/plan.webp)
- 等鲸眨眼沿用双瀑天门的 A、B 点和 144 × 128 格尺寸，包含全岛与 17 处定位。[3D 透视](https://gistpylab.github.io/goostar-island/#plan/whale/3d)　·　[找候船亭](https://gistpylab.github.io/goostar-island/#plan/whale/2/start)　·　[全岛布局与机位图](assets/whale/plan.webp)
- 梅隐雪泉乡、六芒萤雪谷、抱抱熊拼布镇、弦月灯港各有 6 个分区。点「看图」可切换局部渲染、主景鸟瞰、整岛布局和施工格图。从图鉴进入交互布置会定位到主景或全岛。[下载沐雪季图册](snow/plans/snow-guide.pdf)
- 「图层」提供四个施工阶段，也可单独开关道路、种植、房屋、树木、花木灯椅和坐标网格。水系高地为底图。
- 拖动平移，滚轮或双指缩放。聚焦地图后可用方向键逐格移动，按住 Shift 每次移动 5 格，用 + 和 - 键缩放。
- 「摆放」中选择摆设后点地图添加。使用「移除摆设」点选新增物件即可移除。可撤销本次进入该图后的最近 60 步摆放操作。键盘可用 Enter 放置、Esc 退出摆放。
- 「标记」可为选中格添加文字，在同一格保存可改名。点文字可回到相应位置。各图分别在当前浏览器保存摆设和标记。重置视图会保留它们，清理站点数据会一并移除。
- 「导出布置图」按可见图层导出整岛 PNG，包含摆设和标记清单。

## 在游戏里找第一格

[按地标定位双瀑天门](https://gistpylab.github.io/goostar-island/#plan/1/start)　·　[从平台定位熊脸广场](https://gistpylab.github.io/goostar-island/#plan/bear/1/start)

- 打开任意分区，点「找起点」。花市后街全岛和第 1 分区默认定位到晒谷场，其他方案默认定位到主景 A，其他分区用图中分区定位格。已手动选格时以选中格为准。点地图可改落点。
- 双瀑天门图中，从 C 楼门槛南沿向南数第 4 格为 B。从 B 向西数 55 格，再向南 25 格到 A。四座禾夏岛可对准友邻中心平台南北边的外侧第一格，或车站栈桥上岸的第一格陆地。用「看地标」核对位置。
- 等鲸眨眼可按「入口 A、中机位、隔板、鲸眼」逐步定位。没有 A 点时，从 B 向西 41 格也能定位中机位。从 A 向东 14 格、向北 25 格定位中机位。已建双瀑时，可切换为先北后东。中机位往北 8 格放隔板，隔板往北 24 格种树。左右机位各偏 4 格，花箱各偏 3 格。机位虚线与灯椅图层一起切换。视线是平面几何推演，树冠和家具的遮挡需要在游戏里试拍。
- 花市后街的四个定位按钮按施工顺序排列。从广场 B 向南 12 格到晒谷场，向东 12 格到灶台路口，再向东 12 格到田口，向北 12 格到自宅。每段分两组，每组 6 格。
- 地标算第 0 格，花市后街每 6 格、其余布局每 5 格做一次记号，转向后重新计数。可切换先东西或先南北。地图点线量水平格距，跨水、台地时仍按投影格数计算。3D 旋转后方位仍以地图北向为准。
- 游戏地形和图纸不同时，打开「从」右边的下拉框，选已有标记或「自定地标」，在图上点选已建好的对应格。也可用「从此格接着量」把当前落点设为新地标，再点下一个落点。
- 每次点击已数或后退，当前浏览器会按布局保存最近一条计数进度。重新进入可点「接着上次」。在「找起点」里导出的图片会包含定位线。定位功能只使用规划格，不读取角色坐标。
- 全岛或分区链接末尾加 `/start` 可直接打开工具，透视时加在 `/3d` 后。链接只指定布局、分区和视角。自选地标、落点和进度不随链接传递。

## 3D 透视

[百花溪全岛](https://gistpylab.github.io/goostar-island/#plan/bloom/3d)　·　[三间花摊](https://gistpylab.github.io/goostar-island/#plan/bloom/5/3d)　·　[检查花市桥](https://gistpylab.github.io/goostar-island/#plan/bloom/6/3d/build)

- 下方镜头菜单默认选「标准」。广角突出街道纵深，长焦适合看远处房屋的排列。低俯角下视野会自动收窄，避免取景越过地平线。重置会恢复标准镜头和默认角度。
- 滚轮和双指缩放会围绕指针或手势下方的地表调整相机。施工框和定位线按同一镜头投影。地形高差和格距仍按图纸计算。
- 运行 `node tests/projection.test.cjs` 检查全景取景、三档镜头、透视选格、定位线、缩放平移与遮挡。

[双瀑天门全岛透视](https://gistpylab.github.io/goostar-island/#plan/3d)　·　[双瀑入口](https://gistpylab.github.io/goostar-island/#plan/1/3d)　·　[梅隐雪泉乡的东北雪峰](https://gistpylab.github.io/goostar-island/#plan/plum/6/3d)

- 各地图共用「3D 透视」和「2D 俯视」切换键，两种视角共用图层、物件和标记。透视时可以切换分区或星球。
- 拖动地图平移，双指或滚轮缩放。点下方左右箭头每次旋转 30°，点击罗盘让北方朝上。用滑杆在 22° 至 68° 之间调节俯角。电脑还可按住鼠标右键拖动调整视角。
- 选格以地表为准。点击「高度」可隐藏遮挡物并分层着色，放大查看台地层数。「导出透视图」保存当前取景范围和标记。需要整岛施工图时切回俯视导出。
- 透视图采用近大远小的投影，台阶高度为方便辨认做了夸张处理。双瀑天门的溪流和两级瀑布根据相邻台地示意水位，测量仍保留未标高状态。树木、房屋、桥等采用简化模型，部分铺装和装饰保留原图层。请以俯视格图核对占地。
- 优先用 WebGL 绘制。浏览器无法开启 WebGL 时会自动使用 Canvas，保留透视、平视与选格，简化光影并限制分辨率。较慢的设备上转动镜头可能不够流畅。

## 在候船亭看鲸鱼眨眼

[打开平视预览](https://gistpylab.github.io/goostar-island/#plan/whale/2/3d/eye)

- 在「等鲸眨眼」或[花市后街](https://gistpylab.github.io/goostar-island/#plan/market/19/3d/eye)的俯视图或 3D 透视图点「平视」。拖动画面、拉动滑杆、按键盘左右键或点三个机位移动。按住 Shift 配合方向键每次移动一格。点「自动往返」可以连续观察，点暂停停在当前画面。
- 镜头沿候船亭东西移动，各侧最远 4 格，保持水平并始终对准隔板。隔板在机位线以北 8 格，树在 32 格外。移动到左右两端时，连接镜头与树干的直线经过相应花箱的中心。
- 镜头默认高度为 1.45 格，可在 1.05 至 2.35 格之间调节。试着停在中机位，点「移开隔板」看树的位置，再放回隔板、抬高镜头检查树冠。点高度旁的重置按钮恢复默认值。
- 平视展示完整的规划模型，暂停显示格网、高度着色和定位线。可临时隐藏自己添加的摆设。保存画面会导出纯场景 PNG。关闭或按 Esc 可返回布置，预览动作不修改地图。游戏中的树形、家具尺寸和相机参数需要实测。
- `pier.js` 负责镜头、拖动和往返控制。`oblique.js` 与 `software.js` 使用相同的模型和镜头，分别负责 WebGL 和 Canvas 的透视投影与深度测试。远山和天空只用于平视背景。

## 读地形与测高差

- 悬停或点格，地图左下角显示地形、层数和坐标。「高度」按图纸区分不同高度和水域，塔法版支持 0 至 8 层，放大后在台地上叠加数字。建筑和桥梁处显示下方地形。
- 「测距」默认从 A 点开始，可改选 B 或「自选」。自选时先点起点，再点终点。高差取终点层数减起点层数。沙滩、海域等未标高的格子不参与计算。
- 双瀑天门按原地形底图的图例逐格识别。以天门为 A，向东、向北为正。广场 B 在 A 以东 55 格、以北 25 格。水面和瀑布没有标高。
- 沐雪季原有四岛使用禾夏图纸的地形记录。左上角为 (0, 0)，向右、向下递增。A 在主景，B 在友邻中心的 1 层平台。水面层数不代表水深。

图纸用于规划，AI 概念渲染用于参考氛围。实物占地、可放位置和高差以游戏为准。网站不读取游戏存档，也不与游戏同步。

## 项目结构

纯静态 HTML、CSS、JavaScript。图片、图标和 PDF 均在仓库内。通过静态服务器可预览完整的本地存储和导出功能。

源码在 `main` 分支，GitHub Pages 从 `gh-pages` 分支的根目录发布。更新时先在 `main` 验证页面，再将同一提交快进到 `gh-pages`，无需额外构建。请保留 assets 目录结构和 .nojekyll。站内路径为相对路径，支持部署至项目子目录。

- `#home` 为首页，`#plan` 和 `#plan/1` 至 `#plan/13` 保留双瀑天门的旧链接。沐雪季用 `#plan/market`、`#plan/whale`、`#plan/plum`、`#plan/crystal`、`#plan/bear`、`#plan/moon`，可再接分区号，如 `#plan/plum/6`。原 `snow/` 回到首页，带主题的旧链接打开对应交互地图。
- `app.js` 的 plans 定义布局和分区，scenes 定义九景图鉴。双瀑天门的本地保存键名保持不变，其他布局加各自主题后缀。
- `assets/island` 的 7 张图层为 144 × 128 格，每格 18 像素，四周各留 8 格。`assets/maps` 下每套 6 张图层为 169 × 140 格，每格 18 像素，网格由浏览器绘制。
- `locator.js` 负责分段计数和定位线绘制，使用俯视与透视共用的投影函数。
- `relief.js` 按行存储原有五套图的地形游程。每段首字符为类型，余下数字为格数。更新地形时请同步更新图层和数据。
- `snow/art` 存放沐雪季概念图，`snow/plans` 存放规划、格图、图册和原始 JSON 图纸。
- 在全图或分区链接末尾加 `/3d` 会直接打开透视图。数据来自 `relief.js` 与 `anchors.js`。后者记录简化模型的位置，双瀑天门依据各图层的图标中心定位，沐雪季原四岛使用各方案图纸的物件坐标。等鲸眨眼单独使用 `whale.js`。`projection.js` 负责透视镜头、取景与射线选格，`oblique.js` 负责 WebGL 网格、投影和阴影。

### 等鲸眨眼数据

`whale.js` 从概念布局生成规划格，俯视图层、施工格图、地形读数和透视模型共用数据。陆地层级为设计值。水面高度仅用于模型显示。等鲸眨眼的图纸单独下载，原四岛图册内容保持不变。

### 花市后街数据

`market.js` 定义新湖岸、分区、台地、住宅和作物位。它与 `whale.js` 共享格网、图层绘制与机位，分别保存标记、摆设和定位进度。55 个菜园作物位不含花圃和田埂。北坡、房屋和家具均为规划示意，以游戏实测为准。`assets/market/routes.html` 在站内弹窗中显示动线，`street.webp` 为概念渲染，`plan.webp` 为全岛规划图。
