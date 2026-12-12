# 黑市 / 城市 / 研究所 样图（banana3 8K）

每个区一间代表房间，用来定风格。房间编号见 Cesium `Docs/WorldMap/cesium-world-map.html`。贫民窟的图在 `../slum/`。

| 房间 | 文件 | 分辨率 | 提示词（`prompts/`，按顺序拼接） |
|---|---|---|---|
| M1 霓虹集市 | `M1-neon-bazaar.jpg` | 12244×5248 | `_base-rules` + `M1-neon-bazaar`，再用 `M1-neon-bazaar-edit` 改一次 |
| C2 霓虹大道 | `C2-neon-boulevard.jpg` | 12244×5248 | `_base-rules` + `C2-neon-boulevard`，再用 `C2-neon-boulevard-edit` 改一次 |
| R2 培养槽中庭 | `R2-culture-atrium.jpg` | 8192×8192 | `_base-rules` + `R2-culture-atrium` |

## 做法

- **模型**：Vertex AI `gemini-nano-banana-3`，`imageSize: 8K`。
- **底图**：`layout/base-*.png`，手工画的纯色布局草图，按艺术像素定位（宽图 960×411，R2 540×540）。不用 S1 当底图，否则砖墙、锈迹和污渍会被带进来。
- **参考图**：第二张图只用来参考像素大小和分层，M1、R2 用 `rejected/v1` 那一轮的 C2，C2 用那一轮的 R2（都是贴主角之前的原图，缩小一半）。
- **比例**：以主角为准，主角 = S1 的 2 倍 = 48 艺术像素高。门约 1.6 倍主角高，柜台到胸口，栏杆到腰，楼层高度大于 2 倍主角。
- **修改轮**：M1 的输入图先手工压暗天空，并把两条巷子重新画成色块，再交给模型；C2 直接用上一版。
- 不画敌人和其他人物，不出现可读文字。

## 废弃 `rejected/`

- **v1**：用染色后的 S1 当底图。画面脏旧破败；建筑是 S1 的比例，主角和门一样高。图里的主角是后贴的。
- **v2**：M1、C2 修改前的版本。M1 天空发灰、霓虹对比弱、巷子被画成实心柱子；C2 的地标塔只是一道光柱。
