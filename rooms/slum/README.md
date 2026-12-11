# 贫民窟房间图

房间编号与尺寸见 Cesium `Docs/WorldMap/cesium-world-map.html`：1 屏 = 384×216，S1 = 2.5×2.5 屏。
S1 车厢街区就是 `../../cyberpunk-8k-railcar-district.png`，不重新生成。

## 当前采用（v6，banana3 8K，已复制到 Cesium `Docs/WorldMap/rooms/slum/`）

| 房间 | 文件 | 分辨率 | 底图 | 提示词（`prompts/`，按顺序拼接） |
|---|---|---|---|---|
| S2 排水暗渠 | `S2-drain-culvert.jpg` | 12244×5248 | S1 按 21:9 裁切，主角放大 2 倍 | `_repaint-new` + `S2-drain-culvert` + `_pixel-rules`；再以结果为底图跑 `S2-drain-culvert-path-edit`（去掉防爆门、终端、时停装置柜，走道连成一条） |
| S3 地铁废站 | `S3-metro-station.jpg` | 9984×6656 | S1 按 3:2 裁切，主角放大 2 倍 | `_repaint-new` + `S3-metro-station` + `_pixel-rules` |
| S4 棚屋叠楼 | `S4-shanty-rooftops.jpg` | 12244×5248 | `rejected/v6/S4-shanty-rooftops-pro-4k.png` | `_rerender` + `S4-shanty-rooftops` + `_pixel-rules` |
| S5 废料场 | `S5-scrapyard.jpg` | 12244×5248 | `rejected/v5/S5-scrapyard.png`，主角放大 2 倍 | `_rerender` + `S5-scrapyard` + `_pixel-rules` |
| S6 高架桥墩 | `S6-viaduct-pier.jpg` | 10880×6120 | `rejected/v6/S6-viaduct-pier-pro-4k.png` | `S6-viaduct-pier-8k-pass`（完整提示词） |

- **模型**：Vertex AI `gemini-nano-banana-3`（banana3），`imageSize: 8K`。
  - 注意不要和 `gemini-3-pro-image`（Nano Banana Pro）搞混，后者最大只到 4K。v1–v5 用的都是这个模型。
- **参考图**：每次调用传两张图，第一张是底图，第二张是 S1 风格参考（缩到 5440 宽）。
- **主角**：以 S1 原图里的主角为准放大 2 倍，这是游戏里的真实大小。
- **敌人**：所有房间都不画敌人，以后单独做精灵。
- **时停装置**：位置仍在 S2，不画进背景，以后单独做。

S2–S5 的房间提示词末尾都加了一句「去掉主角周围的浅色方框」，因为底图里放大主角时带进了一块背景。
`S4-shanty-rooftops.txt` 原本有一句「去掉狙击手和狗」：第一轮 4K 用过，第二轮 8K 前删了，因为底图里已经没有它们。

## 废弃归档 `rejected/`

每个版本目录里放当时的图、房间提示词和风格文件。

- **v1**（S2/S3/S5/S6）：只用 S1 作参考，`_style.txt` 为 v1。
  - S2：主角和老鼠偏大，右侧有台阶。（S2 v1 生成时风格文件还没有 SCALE 段。）
  - S3：有英文站牌，顶层露天看到城市，主角偏大。
  - S5：地面有斜坡。
  - S6：顶部桥面有透视弯曲，无人机之间画了真实链条。
- **v2**（S3）：俯视地面，像素变粗，主角过大，仍有 ARRIVAL / TICKET 文字。
- **v3**（S3）：成了“娃娃屋剖面”，能看到天花板和侧墙斜角，底层地面和地洞是俯视画法，售票亭上写着 TICKET。风格文件与 v2 相同，未单独存。
- **v4**（S3 候选 b）：站台地面俯视，粗描边卡通风格；同批的候选 a 被采用。

## 实验 `rejected/experiments/`

为了让房间大小比例和 S1 一致（以 S1 主角身高为尺子）做的两次尝试，都没有采用。引导画布和缩略预览等中间文件已删除。

- **segmented**（S3、S4）：按 S1 的镜头距离分帧生成再拼接。S4 拼成 6400×1080（4 帧），S3 拼成 3200×2160（2×3 帧）。比例对了，但接缝明显：帧之间色调漂移，S4 第 4 帧整体缩小；S3 上下两行没对齐，列车左右两半不是同一节车厢，底层又出现俯视地面，还出现了可读英文。`frames/` 是每帧原图，`prompts/` 是每帧提示词，风格块是 `_seg-style.txt`。
- **single-shot**（S3、S4）：一张图画整个房间，画布里按正确尺寸放了主角剪影当尺子。模型没有照这个尺寸画，又把主角画大：S4 大了约 5 倍，S3 大了约 2.3 倍，每张只画出约 1 屏的内容。画面质量是几次里最好的。

结论：模型画一张图时，习惯性地只画约 1 屏（640×360）的内容，相当于游戏里约 1.7 屏。

## 废弃归档（续）

- **v3-map-sizes**：v1–v4 里曾被采用的那一套（S2 v2、S3 v4a、S4 v1、S5 v2、S6 v2），以及当时的裁切版和 `_style.txt`。
  - 这一套是按 v3 地图尺寸生成的，主角太大，只画出规划房间 9%–17% 的面积。
- **v5**：`gemini-3-pro-image` 4K 生成，按 v5 尺寸，把 S1 按房间比例裁切后当底图改画。
  - 比例大体对上了：主角为预期的 1.03–1.6 倍。
  - 问题：像素偏软；画了敌人；S2、S3 的主角被重画成别的样子，S3 还出现了文字。`-b` 是 S2、S3 的重跑版。
  - `_repaint-style.txt` 是当时的风格块。
- **v6**：v6 的中间产物。
  - `S4-…-pro-4k.png`、`S6-…-pro-4k.png`：用错模型（`gemini-3-pro-image`）跑的第一轮，已去敌人、主角放大 2 倍。S6 主角身后有贴图带进来的浅色方框。这两张是最终 S4、S6 的底图。
  - `S2-drain-culvert-with-device.jpg`：S2 改成一条路之前的 8K 版本。
