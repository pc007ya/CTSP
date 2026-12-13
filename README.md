# CTSP
Central Taiwan Science Park MAP

[中科漫遊 · 開啟互動地圖](https://pc007ya.github.io/CTSP/)

以東大路和中科路一帶為主的臺中園區建築導覽。涵蓋巨大集團全球總部、自行車文化探索館、台積電十五 A 與十五 B、友達光電及延伸區的六個地標。園區配置為局部示意，友達、植栽、車流與天際線採簡化呈現。模型使用局部座標，未經測量校核。

## 操作

- 2D 地圖可拖曳、雙指縮放、點選建築與地標。
- 3D 探索用左鍵旋轉，右鍵或雙指平移，滾輪縮放。選取建物可換景，開始導覽會依序環繞十一站。取景框可回到全區。
- 自由飛行用 WASD 或方向鍵移動，Q、E 升降，Shift 加速，拖曳轉向，Esc 退出。觸控裝置使用搖桿與升降按鈕。

## 專案

純靜態網站，使用瀏覽器原生 ES 模組、WebGL 與 Canvas。執行 `python3 -m http.server 8000` 後開啟 http://localhost:8000/ 。無須金鑰、建置步驟或外部圖磚。無 WebGL 2 時自動切換到 Canvas 軟體光柵化，沿用相同的建物網格與飛行控制。軟體模式為維持速度而簡化光影及車流。若模型載入失敗則保留 2D 地圖。

- `atlas.js` 包含地標說明、平面輪廓及圖面座標。
- `scene.js` 解碼 Blender 建築幾何並描繪場景。模型 +X 對應網頁 −Z，模型 −Y 對應網頁 +X，高程在網頁 +Y。
- `park.bin` 以 gzip 封裝材質、樹位、量化頂點、三角形和面材質。每批頂點及索引採 32 位元差分與位元組平面排列。由同專案的 Blender 外觀場景匯出。
- `three.js` 為 Three.js r160，MIT 授權見 THREE-LICENSE.txt。

## 參考

[中科管理局](https://www.ctsp.gov.tw/) · [巨大總部建築圖面](https://www.archdaily.com/939889/giant-group-global-headquarters-jj-pan-and-partners) · [自行車文化探索館](https://cyclingmuseum.com.tw/) · [台積電廠區](https://www.tsmc.com/chinese/aboutTSMC/TSMC_Fabs) · [圖資參照 © OpenStreetMap contributors，ODbL](https://www.openstreetmap.org/copyright)


## 西屯延伸區

[2D 全圖](https://pc007ya.github.io/CTSP/?mode=map) · [康寧](https://pc007ya.github.io/CTSP/?place=corning) · [米平方](https://pc007ya.github.io/CTSP/?place=msquare) · [國聚之赫](https://pc007ya.github.io/CTSP/?place=he) · [國聚之悅](https://pc007ya.github.io/CTSP/?place=yue) · [家樂福](https://pc007ya.github.io/CTSP/?place=carrefour) · [臺中榮總](https://pc007ya.github.io/CTSP/?place=hospital)

沿東大路由中科路往臺灣大道延伸，納入福順路沿線、福科路、國安一路與榮總。範圍依街廓與地標裁切。家樂福西屯店保留舊招牌。地標模型呈現外觀，部分樓高、立面細節、顏色和棟距由公開影像推估，非工程測量或即時街景。部分空白街區有推估補景。各站網址可直接分享。

- `streets.json` 為西屯路網、綠地、建物平面和估計高度的衍生資料，依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。座標原點基準為經緯度 120.61245、24.21016 對應圖面 (75, −44)，東向與北向公尺位移分別投影至 (0.95394, −0.30) 與 (−0.30, −0.95394)。
- `south.bin` 與 Blender 延伸版使用同一份幾何。圖層 25 至 30 依列表順序為六個地標，100 起為道路，300 起為地景，500 起為周邊簡模。
- 外觀參考包含 [國聚建設](https://www.guo-ju.com.tw/achievement)、[康寧廠房](https://www.behance.net/gallery/245294943/Corning-Taiwan-Taichung-Plant-) 與 [米平方商場](https://minarc.com.tw/project/米平方商場/)、[臺中榮總](https://www.vghtc.gov.tw/)。
