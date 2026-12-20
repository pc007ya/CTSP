# 清泉崗與水湳 RC.3 審查紀錄

這個版本只供審查。BikeGame 目前固定的 RC.2 是 `fa172465c8c7b920f883cb6bf99dd47c920614b9`。路線、節點、既有地標 ID、方向、轉接點與公尺單位都沿用 RC.2。RC.3 的資料及模型需整包取用。

## 名稱與位置

| 位置 | 可比對的結構 | 保留的限制 |
|---|---|---|
| 沙鹿中清路六段接中航路一段 | [公明路橋](https://drivetaiwan.thb.gov.tw/tw/cp-3-343-efe6e-1.html)的白色鋼構、弧塔、彎曲橋面及索扇。[2014 年公告](https://www.taichung.gov.tw/948629/post)記載全長 162.8 公尺，供民眾及腳踏車使用。 | 將 RC.2 推行預設值改為未核。未見現場牽行標誌的核實證據。 |
| 中清路四段、潭雅神綠園道 10.2K | [全國運動場館資訊網](https://iplay.sports.gov.tw/BikewayTaiwan/Detail/8)列為中清路自行車專用橋。[市府公告與位置圖](https://www.taichung.gov.tw/1850807/post)可對照黃弧塔、綠欄、索扇及里程牌。[2024 年騎乘紀錄](https://vocus.cc/article/67171fc0fd89780001444ca6)補充色彩與橋面方向。 | [2015 年公告](https://www.taichung.gov.tw/8868/8872/9962/966832)的 75 公尺只指維修面板。已過期的施工公告不表示現在封閉。 |
| 中清路二段、港尾子溪 | [牛埔橋改建](https://www.taichung.gov.tw/2162266/post)將通洪斷面拓至 25 公尺。 | 主線在橋上，兩座高架候選的主線均在橋下。 |
| 中清路三段 | 大雅橋[南向](https://www.openstreetmap.org/way/393003481)及[北向](https://www.openstreetmap.org/way/393003486)位置。 | 未找到可交叉核對橋型與正面的照片。只保留位置標記，路面、欄杆與高差為道路圖示。 |
| 中清路四段 408 號 | [浤淶門市 206927](https://www.uniopen.com/map/search?storeId=206927)與[門市清單](https://www.7-11.com.tw/form/paninistore.pdf#page=8)。 | 無可核實的正面相片，店面不建模。 |

地標主角的俗稱仍待確認。模型的塔高、塔位、梁深、欄杆、索距、材質及透視角度依照片估計。兩座上層橋與任一地面路徑均無共用節點。新增橋面折線沿 [OSM 104369367](https://www.openstreetmap.org/way/104369367)，以主線的平面交點定位。另一個交點在外圈，投影里程各為 11,252.15 及 17,948.60 公尺。模型只供觀察，沒有增設捷徑或自動轉上橋的動作。

## 自行車資料

[道路交通安全規則](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=K0040013)第 124、124-1 條要求遵守標誌、標線及號誌，無指示時應依慢車行駛規定，不得侵入快車道或未開放的人行道騎乘。見[警政署說明](https://www.npa.gov.tw/ch/app/faq/view?id=2144&module=faq&serno=A1078870)及[自行車交通安全教材第 16 頁](https://www.tcdares.gov.tw/redirect_files.php?file_name=8P5oYJXjWCQnaBxQVsBFiJQ0wsWGEqualWGPlusmAVPDjX8HHDWGPlus2WGPlusjk&id=115371#page=16)。牽行只適用於准許行人通行的適當路段。

以 RC.2 圖資的道路來源 ID 對照 111 條 OSM way，將所用折點逐一對應到同一版本中的 870 個 node，檢查自行車、車輛、一般通行、單向例外、人行道、障礙及標誌等欄位。兩條來源線標示右側人行道分離，23 個節點有號誌資訊。這些標籤均不能證明腳踏車通行權。逐段記錄列在 [bicycle.json](shared/taichung-airport-v1/bicycle.json)，47 段維持 unknown。0 段獲證實整段禁行、0 段獲證實整段須推行，並不表示沿途沒有禁令。未量測坡度或核實即時施工、實際路肩和標誌，不能作現地導航。

## 驗證方式

1. 執行 `node shared/taichung-airport-v1/verify.mjs` 與 `node airport.test.mjs`，檢查雜湊、路線、跨越交點、上層和相機碰撞。
2. 在分支根目錄啟動 `python3 -m http.server 8000`。有 Playwright 的環境可另執行 `node airport.ui.test.cjs`，預設使用 localhost 的 8000 埠。可用 CTSP_TEST_ROOT 指定其他本機連接埠，並用 CTSP_CHROMIUM 指定可執行檔。
3. 從巨大地標卡進入，切換全圖、主線與外圈，分別開啟兩座橋與「橋下道路」。在「查看規則」查閱現行路段的資料狀態。由「水湳」返回既有地圖，再反向切回並檢查中科入口。
