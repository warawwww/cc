# 贫民窟房间图（banana3 / gemini-3-pro-image，Vertex AI，4K）

房间编号与尺寸见 Cesium `Docs/WorldMap/cesium-world-map.html`（1 屏 = 640×360）。
S1 车厢街区就是 `../../cyberpunk-8k-railcar-district.png`，不重新生成。

## 当前采用

| 房间 | 文件 | 生成比例 | 房间比例 | 裁切版 | 备注 |
|---|---|---|---|---|---|
| S2 排水暗渠 | `S2-drain-culvert.png` | 21:9 | 4.5×1.5 屏 = 3:1 | `S2-drain-culvert-room.png`（y 250–2362） | v2 |
| S3 地铁废站 | `S3-metro-station.png` | 4:5 | 2.5×3 屏 = 5:6 | `S3-metro-station-room.png`（居中） | v4 候选 a |
| S4 棚屋叠楼 | `S4-shanty-rooftops.png` | 21:9 | 5×1.5 屏 = 10:3 | 无 | v1，用户认可；风格文件为 `rejected/v1/_style.txt` |
| S5 废料场 | `S5-scrapyard.png` | 21:9 | 4.5×1.5 屏 = 3:1 | 无 | v2；可玩内容（顶部落点到下层地面）比 3:1 高，裁切会切掉下层平台 |
| S6 高架桥墩 | `S6-viaduct-pier.png` | 9:16 | 2×6.5 屏 | 无 | v2；Boss 体型超出 2 屏宽，按 4:13 裁会切掉 Boss |

每个房间同名 `.txt` 是房间提示词，生成时前面拼上 `_style.txt`（当前 v2 风格约束）。
v2 起参考图为两张：S1 车厢街区 + S4 棚屋叠楼（各缩到 2560 宽 JPEG）。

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
