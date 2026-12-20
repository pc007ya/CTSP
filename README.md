# CTSP
Central Taiwan Science Park MAP

## 清泉崗公開道路審查版

RC.3 保留 RC.2 的道路與節點。點「查看規則」顯示逐段未核狀態及法規適用範圍。選「公明路橋」或「潭雅神・中清自行車陸橋」比對橋型，按「橋下道路」回到相應路段。後者橫跨中清路四段，另有中清路二段跨溪的牛埔橋。公明路橋的舊版牽行欄位已改為未核，2014 年啟用資料記載可供行人及腳踏車使用。兩座高架橋都沒有接入騎乘線。

[查看 RC.3 來源、路權與驗收方式](AIRPORT-REVIEW-RC3.md)

在本分支執行 `python3 -m http.server 8000`，開啟 `http://localhost:8000/?place=giant&mode=map`，按「清泉崗」進入。也可由水湳地圖進入。使用路線切換、進度條、拖曳與地標選單，W／S 前後移動。按「水湳」回原導覽。此版沒有部署到下方正式站。

幹線約 19.35 km，外圈約 22.46 km，兩者在中航路一段與和睦路三段共用一個節點。外圈只使用公開道路圖資，未核實自行車權限、實地坡度及通車狀況，不能作導航。公明路橋為獨立人行上層，漫遊線走下方。牛埔橋沿中清路跨溪。各橋依位置及橋型列為候選。歷史航廈、門市與橋梁均為參考照片推估，浤淶門市與大雅橋保留定位標記。周邊街廓、樹木、車道及高度為示意。

CTSP 和 BikeGame 共用 [taichung-airport-v1](shared/taichung-airport-v1/README.md)。固定相同 Git commit 後執行 `node shared/taichung-airport-v1/verify.mjs` 和 `node airport.test.mjs`。路網 © OpenStreetMap contributors，依 [ODbL](https://www.openstreetmap.org/copyright) 使用。

## 中科既有版本

[中科漫遊 · 開啟互動地圖](https://pc007ya.github.io/CTSP/)

以東大路和中科路一帶為主的臺中園區建築導覽。涵蓋巨大集團全球總部、自行車文化探索館、台積電十五 A 與十五 B、友達光電及西屯街區的學校、住宅與公園。園區配置為局部示意，友達、植栽、車流與天際線採簡化呈現。模型使用局部座標，未經測量校核。

## V19.3 水湳外觀審查

本分支 `shuinan-v193` 由凍結版 `shuinan-v192`（1256ad599a6f8f264d6b49951bb9afdf958737d1）另存，供比對用。尚未合併或部署，頁首連結仍為已發布版。各場館沿用虛擬導覽室內，住宅以預售透視比較，轉運中心以設計透視比較。未取得竣工尺寸。本輪的參照來源與連結見下方凍結紀錄。

啟動靜態伺服器後進入[水湳地圖](http://127.0.0.1:8080/?place=shuinan&mode=map&pins=0)，搜尋「旗艦」，選取門市並開啟室內，按 W 或觸控前進穿過門口。3D 外觀與可步行室內分開載入。門廊與扶手參考黃明威原設計圖集，西向百葉另比對 2021 年照片。外觀雙扇門暫估合寬 2.29 m、退縮 0.88 m，扶手採約 36 mm 圓管，未證實現況門位、坡道開放及無障礙動線。

### 投影檢查

下表在參照圖與兩版模型上選取可辨識的轉折或輪廓。各列座標由全幅左上角起算，單位為像素。來源與模型有鏡頭和透視差異。數值為人工讀點或頂點投影的近似值，不能反推出實際棟距或施工尺寸。破折號代表沒有可辨識的對應點。比對圖使用相同裁切框，兩版以相同局部鏡位渲染，支援從畫面追查差異。

| 對象 | 全幅 | 標記 | 來源 x,y | V19.2 x,y | V19.3 x,y |
|---|---|---|---|---|---|
| YiDi | 490×734 | 左主峰 | 220,59 | 212,113 | 223,57 |
| YiDi | 490×734 | 右峰 | 300,91 | 313,120 | 299,90 |
| YiDi | 490×734 | 左側輪廓 | 151,340 | 171,340 | 152,340 |
| YiDi | 490×734 | 右側輪廓 | 377,340 | 352,340 | 370,340 |
| ShouFu | 680×510 | 左外峰 | 239,76 | 264,94 | 243,77 |
| ShouFu | 680×510 | 左內峰 | 301,90 | 319,90 | 305,93 |
| ShouFu | 680×510 | 右內峰 | 371,90 | 353,90 | 368,93 |
| ShouFu | 680×510 | 右外峰 | 434,76 | 408,95 | 430,79 |
| Expo | 923×615 | 左翼尖 | 96,358 | 106,370 | 107,369 |
| Expo | 923×615 | 前折角 | 255,408 | 231,408 | 255,406 |
| Expo | 923×615 | 前緣波峰 | 478,346 | 480,369 | 486,353 |
| Expo | 923×615 | 右翼尖 | 793,345 | 788,340 | 788,340 |
| Expo-Entrance | 780×439 | 左端 | 30,215 | 30,213 | 31,215 |
| Expo-Entrance | 780×439 | 主折角 | 397,156 | 349,165 | 396,157 |
| Expo-Entrance | 780×439 | 次波峰 | 594,196 | 568,208 | 574,199 |
| Expo-Entrance | 780×439 | 右端 | 719,266 | 714,266 | 715,264 |
| Transit | 640×360 | 左低角 | 100,127 | 97,128 | 96,126 |
| Transit | 640×360 | 前峰 | 297,116 | 300,109 | 300,118 |
| Transit | 640×360 | 右低角 | 530,128 | 530,128 | 527,126 |
| Transit | 640×360 | 後峰 | 297,94 | — | 320,110 |
| Transit-Grid | 765×430 | 長簷端 | 95,121 | 94,108 | 94,117 |
| Transit-Grid | 765×430 | 三角頂 | 560,70 | 563,78 | 563,74 |
| Transit-Grid | 765×430 | 左下角 | 406,192 | 322,174 | 393,190 |
| Transit-Grid | 765×430 | 右下角 | 663,182 | — | 653,179 |
| Henan-Entry | 400×600 | 左筒燈 | 202,404 | 181,391 | 210,399 |
| Henan-Entry | 400×600 | 右筒燈 | 249,382 | 216,381 | 255,388 |
| Henan-Entry | 400×600 | 近扶手轉折 | 256,518 | 195,515 | 259,515 |
| Henan-Entry | 400×600 | 扶手端 | 190,550 | 74,561 | 188,554 |
| Henan-Corner | 600×400 | 圓角最高點 | 248,16 | 231,16 | 231,16 |
| Henan-Corner | 600×400 | 右上角 | 474,112 | 458,86 | 458,86 |
| Henan-Corner | 600×400 | 簷口左端 | 162,334 | 161,318 | 161,318 |
| Henan-Corner | 600×400 | 右下轉折 | 480,326 | 468,317 | 468,317 |
| Henan-West | 620×414 | 上側百葉起點 | 268,109 | 234,124 | 265,118 |
| Henan-West | 620×414 | 上側百葉終點 | 419,138 | 393,150 | 421,148 |
| Henan-West | 620×414 | 下側百葉起點 | 311,164 | 275,161 | 315,164 |
| Henan-West | 620×414 | 下側百葉終點 | 454,179 | 430,181 | 449,184 |

- 一邸雙峰高差依序為 32、7、33 px。首馥於 y = 250 的可見塔間空隙約 23、10、20 px。前者右側仍窄，後者棟距投影仍偏小。
- 會展屋面以 16 道剖面控制。鳥瞰前緣高差約 62、39、53 px，曲率仍不足。入口主折角已接近，次峰仍偏左約 20 px。
- 轉運中心端牆採底部 9 格與 4 道內橫桿。左下角偏左約 13 px，右側折返面長度、後峰及出口開口未合。
- 綠美圖改成兩段外梯和中段平台。影音中心調整三排陽台、扶手及門洞。咖啡廳調整坡地、木平台、柱腳。遊客中心僅能核對上部館名和色標。飛行美樂地兩塔中心距約 164、267、202 px，梯子移到背面屬推估。科湳愛琴橋仍有塔頂和橋面誤差。
- 棧台由底圖 (4734,1063) 移至 (4716,1043)，使平台落在水域內。比對以平台為中心，池別和岸線未核實。自行車道僅比對不同路段的鋪面、邊線及植穴。未取得月牙灣、廣福陸橋、十二感官設施、道路與堤岸的可靠逐處剖面，仍列為未核，不能作現地導航或施工依據。

<details><summary>17 組私下審查圖的鏡位及裁切框</summary>

鏡位陣列依次為地標 ID、渲染寬高、局部 x/y/z、水平與俯仰角（弧度）、垂直視角（度）、垂直偏移、可選的軌道半徑。由 `envelope.js` 的 frames 表轉為世界座標，使用 `scene.js` 渲染。畫面先等比例對應參照全幅，再按左、上、寬、高裁切。`survey-views.js` 另處理操作介面的直向視窗。來源相片未打包進網站。

```json
{
  "YiDi": {"camera":[123,820,1228,83.81,2.95,87.82,0.794,-0.035,65.03,0.419],"frame":[490,734],"crop":[135,27,265,195]},
  "ShouFu": {"camera":[124,1024,768,0.096,3.43,122.37,-0.00773,-0.00584,68.573,0.38146],"frame":[680,510],"crop":[186,51,302,155]},
  "Expo": {"camera":[112,1000,667,-424.5,118.4,514.4,-0.674,0.129,28.1,0.085],"frame":[923,615],"crop":[70,286,751,216]},
  "Expo-Entrance": {"camera":[112,968,544,-293.55,4.096,153.54,-0.94111,-0.08854,36.00875,0.07714,170],"frame":[780,439],"crop":[18,121,727,223]},
  "Transit": {"camera":[119,1010,568,134.54,33.89,131.92,0.78372,0.14942,37.885,0.00948],"frame":[640,360],"crop":[50,65,523,174]},
  "Transit-Grid": {"camera":[119,936,526,138.65,9.74,-126.7,2.433,-0.003,23.34,0.02975],"frame":[765,430],"crop":[349,39,365,208]},
  "Henan-Entry": {"camera":[122,600,900,3.03,1.796,13.68,1.1104,-0.111,42.277,0.18,32],"frame":[400,600],"crop":[48,335,349,259]},
  "Henan-Corner": {"camera":[122,960,640,-30.3,2.56,47.4,-0.578,-0.141,38.65,0.171],"frame":[600,400],"crop":[139,196,366,200]},
  "Henan-West": {"camera":[122,1080,721,-29,7.15,98,-0.308,-0.042,22.57,0.107],"frame":[620,414],"crop":[134,70,361,170]},
  "Museum": {"camera":[113,1000,668,-277,112,133,-1.095,0.301,18.26,-0.048],"frame":[680,454],"crop":[80,203,128,80]},
  "Cinema": {"camera":[114,926,620,104.5,2.352,42.67,1.12635,-0.27111,57.858,-0.06925,81],"frame":[500,335],"crop":[89,76,385,201]},
  "Taste": {"camera":[125,920,689,-7.884,11.5,30.787,-0.2634,0.43323,34.766,0.25282],"frame":[520,390],"crop":[24,146,470,173]},
  "Lake": {"camera":[127,906,510,-26,25.58,-13.03,-2.38221,0.72975,43.936,0.03752,31],"frame":[640,360],"crop":[87,92,313,177]},
  "Visitor": {"camera":[120,916,612,7.6,1.65,71,0.248,-0.169,32.4,-0.385,28],"frame":[462,309],"crop":[70,0,330,121]},
  "Harp": {"camera":[115,950,633,52.7,13.73,-1.24,1.56,-0.383,59,0.013,53],"frame":[462,308],"crop":[60,0,322,270]},
  "Flight": {"camera":[126,951,634,-6.61,2.16,-22.58,3.125,-0.075,36.55,-0.058,20],"frame":[462,308],"crop":[46,33,386,204]},
  "Cycle": {"camera":[129,593,1054,0.35,1.68,-43,3.123,0.074,69,0.185,21],"frame":[240,426],"crop":[0,243,240,183]}
}
```
</details>

## V19.2 水湳建築外觀審查（凍結紀錄）

本分支以 `shuinan-v191` 的 174ed245 為基準，供私下檢視。頁首公開地圖指向已發布版本。下方 V19.1 以前的記錄供追溯，舊版截圖已退回，不能沿用為本版的驗收證據。

在本機啟動靜態伺服器後開啟[水湳地圖](http://127.0.0.1:8080/?place=shuinan&mode=map&pins=0)。從地標列表選取建築，切至 3D，使用名稱下方的視角按鈕。河南路門市可從人行道步行進店。各場館另載入可行走的室內場景，無法從空拍鏡頭連續跨入室內。既有場館室內配置沿用示意，不代表竣工配置。

### 外觀依據及未核實之處

- [河南路二段 117 號](http://127.0.0.1:8080/?place=giant-flagship&pins=0)依黃明威建築師[學會文章第 55 至 57 頁](https://www.architw.org.tw/ftp/magazine/mag63/p55-57.pdf)、[建築師圖集](<https://forgemind.net/media/%E9%BB%83%E6%98%8E%E5%A8%81-%E6%8D%B7%E5%AE%89%E7%89%B9%E7%A0%94%E7%99%BC%E4%B8%AD%E5%BF%83%E5%8F%8A%E6%97%97%E8%89%A6%E5%BA%97/>)、[二層平面](https://forgemind.net/media/wp-content/uploads/2021/07/90777C80-026D-32B4-C2D0-4DA7CAC62E4C.jpg)及[剖面](https://forgemind.net/media/wp-content/uploads/2021/07/817909CE-D8F0-6824-F363-E0EF8D9D9E77.jpg)重建六層折面箱體、轉角、退縮 0.5 至 2 公尺的玻璃、南端核心及環繞一二樓的外坡道。坡道長度、坡度、轉角和入口門位皆為圖面估算。另參考[2018 年門市照片](https://tuit.hatenablog.com/entry/2018/05/19/231339)及[2021 年 WC-QHS 攝影](https://commons.wikimedia.org/wiki/File:Giant_Sales_Company_headquarters_20211111.jpg)。不同時期的招牌和門面有差異。未查證目前坡道開放情況。室內右側樓梯是虛擬導覽，不能代替圖面外坡道或用以判定現況。
- [當代一邸](https://www.dajuteam.com.tw/tw/about/dang-dai-yi-di)與[當代首馥](https://www.dajuteam.com.tw/tw/about/dang-dai-shou-fu)分別核對預售平面與透視，首馥另參考[興富發](<https://www.highwealthgroup.com.tw/property/%E7%95%B6%E4%BB%A3%E9%A6%96%E9%A6%A5>)和[591](https://upscale.591.com.tw/135483)。單塔 31 層和兩座各 29 層使用不同樓板、門廳與屋冠。無獨立近照處僅作透視圖裁切比對。完工材質、樓高、塔距、背立面和私宅配置均未實測。
- 綠美圖依底圖八個輪廓重畫高低錯位、架空、連橋、網皮與外梯。核對[市府照片](https://www.taichung.gov.tw/8868/8872/9962/3190138)及下方 V19 的建築資料。會展中心分開展館和會議棟，依[市府入口夜景](https://www.taichung.gov.tw/8868/8872/9962/2890578/)與《建築師》作品頁估計棚架下垂及外挑曲率。兩館網孔、曲率與天窗未達施工圖精度。
- 水湳轉運中心依下方 YSL 作品頁重畫雙峰、三角網屏、候車層和坡道。電影中心依[港洲營造](https://www.kcce.com.tw/work_detail.php?Key=78&On=0)修正雙館、金色挑簷、曲牆和戶外階梯。三角端牆、電影中心側翼及階梯寬度仍需核對。
- [遊客中心活動照片](https://www.taichung.gov.tw/2290804/post)僅能確認部分格柵和字樣。雨棚、入口為推估。味覺區咖啡廳以草坡高差、環路和木條建模，遠處白色斜梯屬綠美圖。飛行美樂地採開口環形平台、繩網與滑筒，未實測遊具位置和安全距離。兩地照片來源列於 V19.1。
- 科湳愛琴橋參考[臺中市西屯區公所](https://www.xitun.taichung.gov.tw/831932/831997/1513668/3434730)、[新建工程處](https://nco.taichung.gov.tw/1535345/post)、[大垣教授橋梁研究](<https://www.iot.ac.jp/building/ohgaki/bridges/%E5%8F%B0%E6%B9%BE%E3%81%AE%E6%A9%8B/>)與[橋面照片](https://news.housefun.com.tw/news/article/189647246324.html)。保留橋面與車流，重建四支箱形構件、橫梁及成對斜索。塔高約 72 公尺。索距和錨具尺度為估計。移除北湖旁及轉運中心附近兩棟缺乏依據的示意建物，五大分區背景量體剩 57 棟。
- 水域及部分道路接近段取自底圖三角網邊界。水岸植被、石帶、木平台、道路緣石、排水口和人行帶為示意，沒有實測水深或道路斷面。興富發建案頁的水景照片僅作局部特徵比較。[市府外緣自行車道照片](https://www.taichung.gov.tw/2021783/post)可見淺色鋪面、白線、圓形植穴。虛擬路線與 YouBike 站架不能當作現場導航或借車資訊。
- 其餘月牙灣四案、廣福陸橋、十二感官設施及街廓為簡化背景，未取得本輪可逐項對準的立面與剖面，未通過外觀驗收。

### 重現與檢查

`survey-views.js` 記錄相對座標、俯角、視角及垂直偏移。參考相片未放入網站、程式或材質。比對採 WebGL 畫面，視角依照片估算，無測量控制點。直向裝置會保留地標資訊卡空間。低階繪圖備援不保證有相同的網皮、材質和移軸效果。

使用 `node shuinan.test.mjs` 檢查地標、平地與地形、相機、坡道連續及環線淨距。另以 `node interiors/walk.test.mjs` 檢查碰撞和導覽點。七處水湳入口共 42 個導覽點，與外觀相似度分開評估。

## V19.1 河南路旗艦店與中央公園（歷史）

在園區地標列表選「水湳」。同名品牌有不同據點，河南路門市請選「捷安特台中旗艦店」，按「從人行道步行進店」。可用 WASD 或手機方向鍵進入玻璃門，沿中央走道到服務台。示意樓梯在入口右側，走上平台後左轉可進入二樓。導覽點可定位至樓梯前，沿階梯步行或切換至下一點。

| 本機入口 | 內容與依據 |
| --- | --- |
| [捷安特台中旗艦店](http://127.0.0.1:8080/?place=giant-flagship&interior=1) | [捷安特據點資料](https://www.giant-bicycles.com/tw/custom-bike)、[官方門市資訊](https://www.giant-bicycles.com/tw/page-19940)。407 臺中市西屯區大河里河南路二段 117 號一、二樓。7 個導覽點。外牆、門位、樓梯、展車、工具和訓練台皆為示意。保留福林路門市和巨大總部的入口。 |
| [潤隆當代一邸](http://127.0.0.1:8080/?place=dangdai-one) | [公開規劃](https://www.dajuteam.com.tw/tw/about/dang-dai-yi-di)的 31 層單塔、連續曲面陽台與屋冠。 |
| [潤隆當代首馥](http://127.0.0.1:8080/?place=dangdai-shoufu) | [建商專案](https://www.highwealthgroup.com.tw/property/%E7%95%B6%E4%BB%A3%E9%A6%96%E9%A6%A5)的 29 層雙塔、轉折陽台與分岔屋冠。兩案以預計完工外觀替換原簡模，樓高、基座及材質為估計，未建私宅室內。 |
| [Funkyland 咖啡廳](http://127.0.0.1:8080/?place=funkyland&interior=1) | [市府介紹](https://www.taichung.gov.tw/8868/8872/9962/3170385)、[味覺體驗區](https://cpark.taichung.gov.tw/main/443)。從草坪走進半戶外木格柵、吧台與座席，4 個導覽點。格局與位置為推估。 |
| [飛行美樂地](http://127.0.0.1:8080/?place=flight-play) | [公園資料](https://cpark.taichung.gov.tw/main/723)與[遊戲場照片](https://orange-dog.com/flymelodypark/)。以飛碟遊具、管狀溜滑梯、繩網與雙軌滑索呈現兒童遊戲場。 |
| [中央公園湖畔](http://127.0.0.1:8080/?place=park-lake)及[北側湖景](http://127.0.0.1:8080/?place=park-north-lake) | 沿用街圖水域，在兩處滯洪水岸加入木平台和座位。水位、植栽和步道皆為示意。 |
| [環園騎行](http://127.0.0.1:8080/?place=park-cycle) | 按「開始騎行」沿約 4.44 公里環線前進，可暫停、跳至下一段或結束。2D 和 3D 共用相同路徑。虛擬車道與跨路接點僅供導覽，現地請依標誌通行。 |
| [遊客中心 YouBike](http://127.0.0.1:8080/?place=yb-500606030) | 按「自行車道與站點」和「YouBike 站點」，可查園區與周邊 25 站。[官方站點資料](https://apis.youbike.com.tw/json/station-yb2.json)於 2026-12-20 擷取，保留站號、名稱、地址、經緯度及登錄車位。站架位置依模型人行道微調，車柱和車數均簡化，借還狀態以 [YouBike](https://www.youbike.com.tw/region/i/stations/list/) 為準。 |

原站點編號 0 至 121 沿用。新增 8 個地標與 25 個車站。執行 `node shuinan.test.mjs` 檢查平地、高程模型、各地標索引、騎行閉環及建物淨距。執行 `node interiors/walk.test.mjs` 檢查桌機與直向導覽點可達性、玻璃門、展示台、樓梯、咖啡廳座椅和櫃台碰撞。執行 `node check9.mjs` 驗證地圖、切換模式及導航。

## V19 水湳經貿園區審查版

從地標列表的「水湳」分類進入「水湳經貿園區」。全區鳥瞰另有經貿、文化商業、創新研發、文教、生態住宅五個分區視角。按「選擇水湳場館」前往個別建築，從地標卡開啟室內。鍵盤 WASD 或方向鍵步行，拖曳改變視線，手機使用畫面方向鍵。導覽箭頭切換展點，「入口」回到起點，「關閉」回到原地標。

本機在根目錄執行 `python3 -m http.server 8080`，開啟 [全園區](http://127.0.0.1:8080/?place=shuinan) 或 [2D 地圖](http://127.0.0.1:8080/?place=shuinan&mode=map)。網址加上 `&terrain=1` 啟用高程，個別場館加上 `&interior=1` 可從園區直達室內。首頁維持原來的中科起點。

| 地標 | 室內導覽點 | 主要內容 |
| --- | ---: | --- |
| [綠美圖](http://127.0.0.1:8080/?place=greenmuseum) | 7 | 八座量體、共用大廳、鏡面水池、可雙向行走的彎坡、平台、展間、開架閱讀區 |
| [水湳轉運中心](http://127.0.0.1:8080/?place=shuinan-transit) | 7 | 折面光電屋頂、東側入口、售票窗、兩段大階梯、二樓與三樓候車區 |
| [臺中國際會展中心](http://127.0.0.1:8080/?place=ticec) | 6 | 前廳、分岔鋼柱、報到處、大跨距展場、會議室 |
| [中央公園](http://127.0.0.1:8080/?place=central) 與 [遊客中心](http://127.0.0.1:8080/?place=park-visitor) | 6 | 滯洪池、木棧道、林蔭步道、服務台、舊機場記憶與機艙體驗 |
| [臺中流行影音中心](http://127.0.0.1:8080/?place=film) | 5 | 保留膠卷形外觀，採用創作的售票廳、單座示範影廳與原創銀幕圖像 |

### 比例、位置與公開資料

- [臺中市政府水湳經貿園區專案報告第 5 頁](<https://www.rdec.taichung.gov.tw/media/479981/1081015-4-%E6%B0%B4%E6%B9%B3%E7%B6%93%E8%B2%BF%E5%9C%92%E5%8D%80%E9%87%8D%E5%A4%A7%E5%BB%BA%E8%A8%AD%E9%87%8D%E6%96%B0%E5%AE%9A%E4%BD%8D%E4%B9%8B%E9%80%B2%E5%BA%A6%E5%8F%8A%E6%9C%AA%E4%BE%86%E9%A1%98%E6%99%AF%E5%B0%88%E6%A1%88%E5%A0%B1%E5%91%8A-%E7%A0%94%E8%80%83%E6%9C%83.pdf#page=5>) 提供分區背景。沿用既有路網、地形、街廓和地標，在底圖空白處加入 59 棟簡化量體作為都市設計示意。五區取景依規劃圖估算，不能用來認定地界、建案或完工現況。未建模私宅內部、機房、管制區與每棟建築的全樓層。
- [中央公園遊客服務與位置圖](https://cpark.taichung.gov.tw/main/312)、[遊客中心資料](https://cpark.taichung.gov.tw/main/509) 與[十二感官體驗介紹](https://cpark.taichung.gov.tw/main/443) 用於核對綠廊方向及遊客中心展覽。木棧道、步道、十二處抽象裝置、植栽與展板採創作配置，未逐點測繪。
- [綠美圖建築介紹](<https://www.twarchitect.org.tw/works/%E8%87%BA%E4%B8%AD%E7%B6%A0%E7%BE%8E%E5%9C%96/>)、[會展中心建築介紹](<https://www.twarchitect.org.tw/works/%E8%87%BA%E4%B8%AD%E5%9C%8B%E9%9A%9B%E6%9C%83%E5%B1%95%E4%B8%AD%E5%BF%83/>)、[會展中心場地資料](<https://www.ticec.com.tw/wSite/sp?BaseDSD=7&CtUnit=&ctNode=451&mp=1&roomId=B-1F-0&xdUrl=%2FwSite%2Fap%2Fcp_VenueSearch.jsp>) 用於配置銀白外殼、透空與坡道、展場屋架等特徵。外觀沿用原模型並補細節。各室內為縮尺獨立場景，樓層銜接和設備依公開資料推估，展品與展位為原創。
- [水湳轉運中心設計資料](<https://www.ysl-architecture.com.tw/portfolio/%E6%B0%B4%E6%B9%B3-%E8%BD%89%E9%81%8B%E4%B8%AD%E5%BF%83/>)、[市府工程資料](https://assess-public.taichung.gov.tw/ImportantWork/Detail/110DG00034) 與[市府營運案說明](https://www.finance.taichung.gov.tw/29537/29758/29890/29899/2631339) 用於核對基地與旅客樓層。模型僅呈現三層公共區域，省略非旅客區域。月台、班車、座位及標牌無即時資訊，不作乘車指引。
- [流行影音中心市府說明](https://www.taichung.gov.tw/8868/8872/9962/3351116) 提到影廳規劃。示範影廳為虛構配置，尚未核實實際裝修。未嵌入來源照片。
- `shuinan.js` 提供地標、街廓與路徑，`shuinan-site.js` 產生戶外幾何，`interiors/shuinan-kit.js` 提供共用元件，各場館由地標卡延後載入。室內格局不作現地導航或無障礙動線認定。
- 測試包含 `node interiors/walk.test.mjs` 的全館展點連通性、上下樓層與障礙物，另有 `node check9.mjs`、`node chengching.test.mjs`、`node terrain.test.mjs`、`node traffic.test.mjs` 和 `node giant-liv.test.mjs`。

## 操作

- 2D 地圖可拖曳、雙指縮放、點選建築與地標。
- 3D 探索用左鍵旋轉，右鍵或雙指平移，滾輪縮放。選取建物可換景，開始導覽會依序瀏覽 155 站。按取景框切到正上方的平行投影，再按一次還原取景。2D 模式下同一按鈕切換全區與原圖。
- 自由飛翔用 WASD 或方向鍵移動，Q、E 升降，Shift 加速，拖曳轉向，Esc 退出。觸控裝置使用搖桿與升降按鈕。

## 專案

純靜態網站，使用瀏覽器原生 ES 模組、WebGL 與 Canvas。執行 `python3 -m http.server 8000` 後開啟 http://localhost:8000/ 。無須金鑰、建置步驟或外部圖磚。無 WebGL 2 時自動切換到 Canvas 軟體光柵化，沿用相同的建物網格與飛行控制。軟體模式為維持速度而簡化光影及車流。若模型載入失敗則保留 2D 地圖。

- `atlas.js` 包含地標說明、平面輪廓及圖面座標。
- `scene.js` 解碼 Blender 建築幾何並描繪場景。模型 +X 對應網頁 −Z，模型 −Y 對應網頁 +X，高程在網頁 +Y。
- `park5.bin` 以 gzip 封裝材質、樹位、量化頂點、三角形和面材質。每批頂點及索引採 32 位元差分與位元組平面排列。由同專案的 Blender 外觀場景匯出。
- `three.js` 為 Three.js r160，MIT 授權見 THREE-LICENSE.txt。

## 參考

[中科管理局](https://www.ctsp.gov.tw/) · [巨大總部建築圖面](https://www.archdaily.com/939889/giant-group-global-headquarters-jj-pan-and-partners) · [自行車文化探索館](https://cyclingmuseum.com.tw/) · [台積電廠區](https://www.tsmc.com/chinese/aboutTSMC/TSMC_Fabs) · [圖資參照 © OpenStreetMap contributors，ODbL](https://www.openstreetmap.org/copyright)


## 西屯延伸區

[2D 全圖](https://pc007ya.github.io/CTSP/?mode=map) · [康寧](https://pc007ya.github.io/CTSP/?place=corning) · [米平方](https://pc007ya.github.io/CTSP/?place=msquare) · [國聚之赫](https://pc007ya.github.io/CTSP/?place=he) · [國聚之悅](https://pc007ya.github.io/CTSP/?place=yue) · [家樂福](https://pc007ya.github.io/CTSP/?place=carrefour) · [臺中榮總](https://pc007ya.github.io/CTSP/?place=hospital)

沿東大路由中科路往臺灣大道延伸，納入福順路沿線、福科路、國安一路與榮總。範圍依街廓與地標裁切。家樂福西屯店保留舊招牌。地標模型呈現外觀，部分樓高、立面細節、顏色和棟距由公開影像推估，非工程測量或即時街景。部分空白街區有推估補景。各站網址可直接分享。

- `streets9.json` 為西屯路網、綠地、建物平面和估計高度的衍生資料，依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。座標原點基準為經緯度 120.61245、24.21016 對應圖面 (75, −44)，東向與北向公尺位移分別投影至 (0.95394, −0.30) 與 (−0.30, −0.95394)。
- `xitun9.bin` 與 Blender 延伸版使用同一份幾何。圖層 25 至 30 依列表順序為六個地標，100 起為道路，300 起為地景，500 起為周邊簡模。
- 外觀參考包含 [國聚建設](https://www.guo-ju.com.tw/achievement)、[康寧廠房](https://www.behance.net/gallery/245294943/Corning-Taiwan-Taichung-Plant-) 與 [米平方商場](https://minarc.com.tw/project/米平方商場/)、[臺中榮總](https://www.vghtc.gov.tw/)。

## 立面校正 V4

[康寧東面入口](https://pc007ya.github.io/CTSP/?place=corning&view=door) · [之赫福順路仰視](https://pc007ya.github.io/CTSP/?place=he&view=street) · [之悅巷側入口](https://pc007ya.github.io/CTSP/?place=yue&view=district)

康寧東向入口已移到廠區山下側。圖面以東大路為軸，依本地座標換算，門扇法向為 (0.95394, −0.30)。正面視角可看銀灰窗帶、藍玻璃梯塔及圓柱雨棚。參考 [康寧台灣](https://www.corning.com/tw/zh_tw/about-us/company-profile/corning-in-taiwan.html) 和 [台中廠外觀攝影](https://www.behance.net/gallery/245294943/Corning-Taiwan-Taichung-Plant-)。

[國聚之赫實景與配置](https://www.dajuteam.com.tw/tw/about/guo-ju-zhi-he) 呈現福順路折面玻璃、白色挑空框架及橘色直條。[國聚之悅實景與街廓圖](https://www.dajuteam.com.tw/tw/about/guo-ju-zhi-yue) 及 [建商實績](https://www.guo-ju.com.tw/achievement) 用於區分 526 巷西側之悅 A、B 棟與東側之幸，以及比對交錯陽台、金屬格柵和入口雨棚。本站使用自行繪製的網格，未附載第三方攝影。

國聚兩案的正立面特寫暫隱正前方的簡模。街道仰視、入口、街景與飛行保留兩側建築。門牌石、植栽、窗材與屋頂細節均為視覺重建。V4 擴充材質數，西屯路網與建物層使用獨立檔名，材質索引改用 16 位元。舊版保留快取相容性。

## V5 平地版

[總部與探索館合景](https://pc007ya.github.io/CTSP/?place=giant&view=street) · [國聚之赫背面](https://pc007ya.github.io/CTSP/?place=he&view=district) · [國聚之悅福順路側](https://pc007ya.github.io/CTSP/?place=yue&view=front) · [國安二路](https://pc007ya.github.io/CTSP/?place=traffic) · [中科路口](https://pc007ya.github.io/CTSP/?place=zhongke)

國聚之赫正面保留，兩側參考[社區斜角外觀及基地圖](https://www.dajuteam.com.tw/tw/about/guo-ju-zhi-he/)與[模型照](https://www.leju.com.tw/community/L3251148771cffa)，北側窗格、陽台深度為推估。國聚之悅福順路方向加入挑出及退縮的陽台、露台花台和女兒牆。總部與探索館南向依使用者提供的照片重繪，未散布原照。

參考[國安好宅](https://www.reiju.com.tw/product/detail/79)、[太子雲世紀](https://www.prince.com.tw/classic-projects/case/taichung-taizi-yun-century-monet.html)、[福科國中配置](https://school.tc.edu.tw/open-message/193650/get-file/6784633fde37cb2db22db23b)、[福科空拍](https://n.sfs.tw/content/index/10434)、[附小配置](https://www.estu.tc.edu.tw/estu-about-dorm)及[水堀頭公園](https://filmtaichung.org.tw/scenesContent/490)。校舍依圖資及照片估算高度、立面與連廊。附中共用設施與附小分開，未含東海大學全部院系。社宅後期施工量體只表達用地範圍。

路線與道路資料 lanes.js、streets9.json © OpenStreetMap contributors，ODbL 1.0。16 條路線使用靠右行駛、獨立進出車道與保護時相。依假設到車量分配綠燈時間，另按穿越距離與速度估算清空時間，上一相位車輛未離開時延長全紅。顯示的是模擬秒數，未取得現場號誌計畫。只模擬指定路線一般小客車，不涉及行人、機車或全區即時交通。於 Node.js 24 執行 `node traffic.test.mjs` 可重跑一小時的 20 Hz 矩形車身分離軸和號誌測試。


## V6 大肚山地形預覽

在[高程模式](https://pc007ya.github.io/CTSP/?terrain=1&place=traffic)點選山形按鈕切換[平地模式](https://pc007ya.github.io/CTSP/?terrain=0&place=traffic)。切換時收起地標浮標，使用分頁暫存還原視角，按圖釘可重新顯示浮標。平地版的網頁和幾何也已單獨存放在 [archive/flat-v5](https://github.com/pc007ya/CTSP/tree/archive/flat-v5)。

來源為 [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) N24 E120 的 1 弧秒地表高程，約 30 公尺，原始資料含建物與植被。使用局部低分位、平滑、主要基地整平及坡度過渡後，內插為 10 公尺渲染網格。沿途高程與路面坡度為近似值，不代表實際測量或道路設計。地形模式使用與平地相同的路線、號誌模擬與建物資料，依高程網格對齊地面並調整車輛俯仰。尚未依地籍、擋土牆、橋梁或屋址逐一校核。

dadu9.bin 為 431 × 521、步距 10 公尺的局部高程網格。起點 (−1300, −1300)，每列先沿 X 遞增，再沿 Z 遞增。以公分為單位，每列由 15000 開始累加小端有號 16 位元差分，gzip 壓縮。執行 `node terrain.test.mjs` 可檢查路線採樣與最大坡度。

Contains modified Copernicus DEM data (2021). © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2021 provided under COPERNICUS by the European Union and ESA, all rights reserved.


## V7 · 福順路與臺灣大道

[國聚之赫西側](?place=he&view=west) · [北側](?place=he&view=district) · [福林路側](?place=he&view=east) · [家樂福西屯店](?place=carrefour) · [入口](?place=carrefour&view=door)

- 保留兩組福順路折面窗、銅橘色直飾條與入口。依 [大橘團隊外觀與戶別](https://www.dajuteam.com.tw/tw/about/guo-ju-zhi-he)、[一二樓與標準層平面](https://0908364505.com/中科國聚之赫社區-介紹/) 和 [樂居模型](https://www.leju.com.tw/community/L3251148771cffa) 重建西側雙跨、北側 B5/B6 與 A2/A3、福林路側 A1/A2 陽台及轉角店面。缺少完整正投影資料，北面與東面窗位、遮板、顏色及屋頂構件是推估。
- 家樂福西屯店採 [2020 街角](https://commons.wikimedia.org/wiki/File:Carrefour_Xitun_Store_20200815.jpg)、[2022 立面](https://commons.wikimedia.org/wiki/File:Carrefour_Xitun_Store_20220219.jpg) 與 [街區照片](https://www.rtube.com.tw/articles/9329) 所示家樂福時期外觀。以幾何重畫招牌與廣告，並非同日實景。停車層、屋頂、後勤面及廣告細部為示意。外部照片僅供比對。
- 平地與高程模式共用 V7 建物。保留 V6 的地形資料與交通模擬。

## V8 · 福科國中與五處地標

福科國中依[校園位置示意圖](https://school.tc.edu.tw/open-message/193650/get-file/6784633fde37cb2db22db23b)與[校園空拍](https://n.sfs.tw/uploads/content/16/161215153696/a74b76436cd62dc0b6a20931896a1a98.jpg)重新配置。國安國小參考[教育局校園圖](https://www.tc.edu.tw/page/d61c396e-63a3-4286-ac38-9874ac4092fe/school-content?id=712)。其餘參考[麗喆雙語中小學](https://www.ritz-academy.org/)、[中科管理局](https://www.ctsp.gov.tw/)、[國安二號公園步道](https://www.tripadvisor.fr/Attraction_Review-g13808534-d20063425-Reviews-Guo_an_No_2_Park-Xitun_Taichung.html)及國土測繪中心正射影像圖進行位置與量體比對，外部圖片不打包。圖資衍生自 © OpenStreetMap contributors，依 [ODbL](https://www.openstreetmap.org/copyright) 提供 streets9.json。

建物為外觀導覽模型。全聯依福科路 562、570 號一帶的雙棟屋頂配置，招牌、門窗、店面分界為示意。部分校舍層高、屋頂、步道、景觀配置和建築顏色推估自不同年份資料。地形以 V6 高程網格為基礎，在六處基地整平並與周圍地形漸變，並非工程測量值。保留原版本於 Git 歷史。

- [福科國中](https://pc007ya.github.io/CTSP/?place=fuke&terrain=1)　全校、行政樓、力行館、操場、中庭、校門

- [全聯福利中心 西屯福科店](https://pc007ya.github.io/CTSP/?place=pxmart&terrain=1)　福科路、轉角、入口、停車場

- [臺中市西屯區國安國民小學](https://pc007ya.github.io/CTSP/?place=guoan-es&terrain=1)　全校、國祥街、雙球場、操場、穿堂、司令台

- [國安二號公園](https://pc007ya.github.io/CTSP/?place=guoan-park2&terrain=1)　全景、公園入口、林下、俯視

- [麗喆雙語中小學](https://pc007ya.github.io/CTSP/?place=ritz&terrain=1)　全校、校門、教學樓、田徑場、草坪、屋頂

- [中部科學園區管理局](https://pc007ya.github.io/CTSP/?place=ctsp-admin&terrain=1)　雙塔、正門、局名牌、全區、綠屋頂、紅環

## V9 · 東海大學、國安二路與西屯路三段

沿線採用 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的道路、圍牆、建築與校地輪廓，streets9.json、lanes.js 依 ODbL 1.0 開放。參考[東海校園圖](https://exam2.thu.edu.tw/EXAM/download_doc_33/115_regulations.pdf)、[馬場介紹](https://www.dcard.tw/f/thu/p/241780886)、[牧場與乳品小棧](https://taiwan17go.com/tunghaidairy/)和國土測繪中心正射影像。實景照片未打包。

地圖為外觀導覽。校園依圖資配置，牆面、校舍高度、教堂曲率、入口細節與動物為近似表現。店面以沿街建物為基準，空缺區依影像街廓補繪推估量體，不保證每一間商店或每棟建築均符合現況。西屯路三段僅涵蓋本圖範圍。
西屯區道路先合併再依高程三角網分割。標線直接分割路面，沿線兩向靠右行駛。24 條模擬路徑與 13 組分相號誌採假設流量，不等於即時車流或路口實際秒數。按號誌暫停，重按恢復。舊版 194eb87 保存於 Git 歷史。

- [東海大學](https://pc007ya.github.io/CTSP/?terrain=1&place=thu)　正門、校名牆、側門、全校、第二校門、約農路

- [東海大學牧場](https://pc007ya.github.io/CTSP/?terrain=1&place=thu-farm)　牛舍群、牛棚、乳品小棧、放牧場、牛群、欄舍

- [東海大學馬場](https://pc007ya.github.io/CTSP/?terrain=1&place=thu-horse)　全景、白欄、馬房、東海湖、障礙、力行路

- [路思義教堂](https://pc007ya.github.io/CTSP/?terrain=1&place=luce)　教堂、草坪、十字架、文理大道、鐘塔、教學區

- [西屯路三段](https://pc007ya.github.io/CTSP/?terrain=1&place=xitun3)　玉門路、街景、福林路、東大路、沿街商店、東段

- [國安二路](https://pc007ya.github.io/CTSP/?terrain=1&place=guoan2)　玉門路、街景、國安國小、福林路、住宅區、國安好宅

執行 `node check9.mjs` 驗證導覽與軟體繪圖，`node terrain.test.mjs` 檢查車道坡度，`node traffic.test.mjs` 以每秒 20 次取樣進行一小時的車體與號誌檢查。

### V9.1 路面接縫
把西屯區道路、校園步道與標線依毫米格線共同切割，合計 147,976 個水平投影三角面，以平面相交面積檢查重疊。新版地景為 xitun91.bin。

## V10 靜態渲染

[康寧街景渲染](https://pc007ya.github.io/CTSP/?terrain=0&place=corning&view=district&mode=render&pins=0)

選好取景後按「渲染」，車流暫停。移動時先顯示預覽，停止約 0.28 秒後開始累積採樣。完成後顯示解析度、採樣次數與從第一個樣本到 PNG 編碼完成的時間，下載的 PNG 不含介面。重新取景會捨棄舊影像。按 3D 回到即時場景。

WebGL 2 使用取景中心陰影、螢幕空間環境遮蔽與多次偏移採樣。小螢幕採樣 6 次，約 165 萬像素上限。一般桌機採樣 12 次，約 415 萬像素上限。無 WebGL 2 時改由軟體繪製單張。運算在瀏覽器內執行，不需後端算圖伺服器。實際耗時與裝置、螢幕和視角有關。

執行 `node check9.mjs` 可驗證地標導覽、四模式切換、投影還原、出圖狀態及浮標切換。

## V11 巨大集團總部與自行車文化探索館

- [低樓層帷幕](https://pc007ya.github.io/CTSP/?place=giant&view=facade&pins=0) · [大廳](https://pc007ya.github.io/CTSP/?place=giant&view=lobby&pins=0)
- [探索館外梯](https://pc007ya.github.io/CTSP/?place=museum&view=stairs&pins=0) · [二樓連廊](https://pc007ya.github.io/CTSP/?place=museum&view=walk&pins=0)

依 [潘冀聯合建築師事務所刊載於 ArchDaily 的巨大總部平面圖和照片](https://www.archdaily.com/939889/giant-group-global-headquarters-jj-pan-and-partners) 重建一至三樓玻璃分格、門廳、鋁板、三段自行車坡道、探索館廣場外梯及連廊。外梯採兩段各 18 階、中間平台及上段扇形展開。頂階和走廊共用邊界。尺寸、色澤、階數與標高為建模估算，未經現場測量。

park11.bin 保留原塔樓和鄰近建物，替換裙樓和探索館兩批模型。dadu11.bin 只針對巨大園區基地整平，採模型基準 180.40 m，避免高程網格扭曲樓板。可切換 terrain=0 與 terrain=1。執行 node check9.mjs 測試各近景及切換模式，node terrain.test.mjs 測試路網坡度。

## V12 國安一路與西屯路三段

[國安一路鳥瞰](https://pc007ya.github.io/CTSP/?v=12&place=guoan1&terrain=0&pins=0) · [紅瓦店街](https://pc007ya.github.io/CTSP/?v=12&place=xitun-shops&view=street&pins=0) · [福順路](https://pc007ya.github.io/CTSP/?v=12&place=fushun&terrain=1&pins=0)

- 主要街廓由國安一路、玉門路、西屯路三段、福林路圍成。西屯路三段以南沿玉門路、福科路向福順路延伸。保留國安二號公園、福科國中、全聯與國聚之赫。
- 本版模型含北側 29 個住宅量體及 58 間沿街店舖，南側兩處停車區、樹林及福科路和福順路附近 189 個推估街屋量體。建模數量並非地籍建物或店家統計。立面、戶界、樓高、店名、屋頂設備及未見的背面為影像推估，未實地測量。車輛沿用既有路網模擬。
- 新增九個導覽地標。網址可指定 place 為 guoan1、rulai、dubai、hyatt、blueocean、tianhan、xitun-shops、yumen-parking 或 fushun。
- 平地與地形共用 xitun12.bin。載入時替換 xitun91.bin 的 12 組舊網格及樹木資料，沿用原色盤前段。地形版依各棟中心取高程，讓高樓窗帶保持水平。streets12.json 同步更新 2D 選取和飛行高度查詢。
- 圖資 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，依 ODbL。位置與屋頂對照 [國土測繪圖資服務雲](https://maps.nlsc.gov.tw/) 正射影像。立面參考 [富宇天瀚](https://www.0424526767.com/article_detail/富宇天瀚)、[富宇新杜拜](https://www.0424526767.com/article_detail/富宇新杜拜)、好房網社區照片 [新杜拜](https://buy.housefun.com.tw/Buy/Building/12703/)、[藍海帝國](https://buy.housefun.com.tw/Buy/Building/12705/)、[領袖特區](https://buy.housefun.com.tw/Buy/Building/12706/)。未將參考照片或航照瓦片打包入站。


## V13 國安一路實景修訂

[從國安一路看住宅](https://pc007ya.github.io/CTSP/?v=13&place=guoan1&view=district&pins=0) · [西屯路三段橘磚街屋](https://pc007ya.github.io/CTSP/?v=13&place=xitun-shops&view=street&pins=0)

選取下列住宅後，按「？」可前往相對應的 591 社區相簿及 Google 地圖或街景。這些連結僅供目視比對，網站與 Blender 檔均不含第三方照片或街景貼圖。

|由玉門路往福林路|模型地上層數|主要外觀|導覽參數|
|---|---:|---|---|
|[總太如來](https://market.591.com.tw/22626/overview)|23|灰石基座、內凹陽台與短遮簷|rulai|
|[總太觀闊](https://market.591.com.tw/38622/overview)|15|橘色磚牆、分段橫簷與側邊格柵|guankuo|
|[新杜拜](https://market.591.com.tw/30757/overview)|24|石材直柱、雙層欄杆和半圓入口雨棚|dubai|
|[世紀凱悅](https://market.591.com.tw/22629/overview)|22|兩側外挑小陽台與頂層框架|hyatt|
|[藍海帝國](https://market.591.com.tw/30759/overview)|15|灰石基座、淺色豎框和深窗洞|blueocean|
|[領袖特區](https://market.591.com.tw/22628/overview)|15|中間兩列陽台和對稱側窗|leader|
|[新貴特區](https://market.591.com.tw/22627/overview)|15|粉褐色磚牆和成對凸窗|noble|
|[天瀚](https://market.591.com.tw/22703/overview)|25|連續量體、直柱和分段橫梁|tianhan|

本版依 591 社區概況、外觀相簿與 2024–2025 年街景修訂，沿用前版地圖輪廓。西屯路三段連棟街屋的臨街面改成橘磚、分戶柱、局部外挑窗台和露台欄杆。內院、未見的立面、各戶裝修、棚架、屋面設備與部分招牌位置是推估，店名不代表即時營業資訊。建築輪廓沿用 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。

前版保留在 Git 版本 df097fd。平地與地形版共用 xitun13.bin、streets13.json。住宅各自依中心取高程。執行 node check9.mjs、node terrain.test.mjs、node traffic.test.mjs 分別測試畫面及地標、道路高程與車流。


## V14 福科路兩側與福林公園

[福科路街廓](https://pc007ya.github.io/CTSP/?v=14&place=fuke-north&view=district&pins=0) · [教會與診所](https://pc007ya.github.io/CTSP/?v=14&place=yongfu&view=street&pins=0) · [南側店屋](https://pc007ya.github.io/CTSP/?v=14&place=fuke-south&view=street&pins=0) · [福林公園](https://pc007ya.github.io/CTSP/?v=14&place=fulin-park&pins=0)

西屯路三段以南的模型沿玉門路、福林路延伸至福順路。保留原有的福科國中、停車場、全聯和國聚之赫。福林公園在福林路東側，與台灣大道四段 1200 巷旁的林地分開呈現。原福順路站更新，另增七站。按問號可從當前站開啟對照資料。

| 地段 | 重建內容與資料範圍 |
|---|---|
| 北側西段 | [永福教會入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1871039,120.6106951&heading=28&pitch=22)的磚牆、拱廊和階梯，以及 [702 號診所](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1870692,120.6110844&heading=33&pitch=20)的石材基座、窗帶及退縮入口。|
| 北側中段及內巷 | [臨街格柵、玻璃欄板](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1869329,120.6126669&heading=345&pitch=12)和車庫。以 591 [620 巷 1 號](https://market.591.com.tw/2779672)、[9 弄 23 號](https://market.591.com.tw/2779291)、[658 巷 39 號](https://market.591.com.tw/2776857)、[23 弄 32 號](https://market.591.com.tw/2778674)核對門牌與住宅型態。|
| 南側及東段 | [玉門路口店屋](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1871039,120.6106951&heading=192&pitch=13)、[豐毅一帶](https://market.591.com.tw/22740)、[福林路口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1867992,120.6141548&heading=174&pitch=6)的騎樓、冷氣機、窗台、遮簷和分段招牌。|
| 公園及溪溝 | [東入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1851552,120.6160152&heading=275&pitch=0)與[西入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1854146,120.6153561&heading=95&pitch=0)之間的磨石滑梯、步道、座椅與樹籬。水堀頭坑及竹林採概略植栽與斷面。|

224 個建物輪廓包含分戶及後棟。此數量用於模型檢查，並非實際戶數。街景與 591 僅作參考，未嵌入相片。部分住宅只有門牌資料。分戶、側背面、樓高、店招、遊具尺寸、內巷與植栽依可見特徵及空照估算，影像拍攝時間不同。車流沿用模擬時制。全區底圖與高程來源見前文。

V13 保留在 b0269ae。V14 載入 streets14.json 和 xitun14.bin。執行 node check9.mjs、node terrain.test.mjs、node traffic.test.mjs 可檢查地標、視角、高程與車流。


## V15 寶輝 VILLAGE 與福科路

[國際莊園](https://pc007ya.github.io/CTSP/?v=15&place=garden&pins=0) · [世紀莊園](https://pc007ya.github.io/CTSP/?v=15&place=park-estate&pins=0) · [雙塔與商場](https://pc007ya.github.io/CTSP/?v=15&place=village&pins=0) · [永福路口](https://pc007ya.github.io/CTSP/?v=15&place=yongfu-cross&pins=0) · [福安路天橋](https://pc007ya.github.io/CTSP/?v=15&place=fuan-bridge&pins=0)

五個地標各有六個鏡位。按問號可打開對應街景。沿線建物、店面與階梯採程序建模，沒有嵌入原始照片。模型用於示意探索。外牆色彩、樓高分配、陽台深度、庭院配置、植栽和橋梁尺寸都含推估，現況可能與拍攝時不同。

| 地段 | 對照資料 |
| --- | --- |
| 福科路 377 巷 | [591 國際莊園](https://market.591.com.tw/5970489/overview)、[591 世紀莊園](https://market.591.com.tw/3516234/overview)、[莊園資料](https://www.taichung-residences.com/tw/about/110)及[街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1832737,120.6220882&heading=225&pitch=28)。模型分為三棟及兩棟住宅主體，另建低樓層與入口。|
| 福科路與永福路 | [寶輝 VILLAGE](https://www.paohuei.com/locationmap.html?uuid=paohueivillage)、[THE TOWER 規劃資料](https://www.taichung-residences.com/tw/about/112)和[路口街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1840287,120.6206421&heading=52&pitch=20)。雙塔及五層商場使用規劃外觀，並非實測竣工模型。|
| 福科路與福安路 | [路口街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1827535,120.6232168&heading=141&pitch=8)。轉折天橋含三段樓梯、平台、護欄與斜撐。周邊店屋依街廓重複配置。|

延伸福科路雙向車流，增加八條直行路徑及四組模擬號誌。福安路端留出過街時相。車速、流量與時制皆為模擬，未重現所有轉向與實際時刻。建築與橋面採固定高程基準，臨地入口與梯腳逐漸貼合地形。

前版保留於 969f4ec。V15 使用 streets15.json、xitun15.bin 及更新的 lanes.js。執行 node check9.mjs、node terrain.test.mjs、node traffic.test.mjs 可檢查地標、操作、高程與車流。


## V16 商場與連鎖門市

在「地標列表」選品牌，或搜尋店名和路名。支援 711、７１１、FamilyMart、Starbucks 和 McDonald's。109 個地標包含兩座商場與 54 個門市點位。

- [米平方](https://pc007ya.github.io/CTSP/?v=16&place=msquare&view=street&pins=0) 可從紅色 M² 走向中庭、樓梯塔與水景，沿國安一路看星巴克。
- [J-Mall](https://pc007ya.github.io/CTSP/?v=16&place=jmall&pins=0) 可切換騎樓、外梯、二樓和車道。二樓停車區與地面道路分開，麥當勞為鄰棟。
- 35 間臨街門市包含 3 間星巴克、19 間 7-ELEVEN、10 間全家、3 間麥當勞。按門牌與街廓近似定位，沿街面寬、招牌、門窗和街道設施採簡化模型。
- 19 間館內門市包含 3 間星巴克、13 間 7-ELEVEN、3 間全家。前三個視角獨立顯示店面示意。選「位置」回到所在建物或園區。位置與室內空間未經測量，不供找路。
- 收錄範圍以這版地圖可定位的門市為準，無法保證涵蓋當日全部營業中分店。

### 資料與圖像參照

- [米平方建築攝影](https://minarc.com.tw/project/米平方商場/) 與 [寶輝國際莊園星巴克](https://paohuei-village.com.tw/en/news/starbucks-arrived-ph-village.html)
- J-Mall [外觀](https://j-mall.tw/about/)、[一樓](https://j-mall.tw/restaurent/1f/)、[二樓](https://j-mall.tw/restaurent/2f/) 與 [交通動線](https://j-mall.tw/traffic/)
- [便利商店名錄](https://github.com/Minato1123/taiwan-cvs-map/tree/3d514e1007371f478360f873fac4332ca710d56f/src/assets/json)、[星巴克](https://www.starbucks.com.tw/stores/storesearch.jspx)、[麥當勞](https://www.mcdonalds.com/tw/zh-tw/restaurant-locator.html)、[7-ELEVEN](https://emap.pcsc.com.tw/) 與 [全家](https://www.family.com.tw/marketing/StoreMap.aspx)
- 路網與建物參照 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，沿用前版相同的局部地形座標。立面由程式建立，未嵌入參考照片。


## V17 澄清醫院與水湳

- 從[澄清醫院](https://pc007ya.github.io/CTSP/?v=17&place=chengching&pins=0)到[福科路](https://pc007ya.github.io/CTSP/?v=17&place=fuke-east&pins=0)，福安橋跨筏子溪，福墩橋至黎明路三段，接往中央公園。福科路未直線延伸穿過公園。
- 北線由[廣福陸橋](https://pc007ya.github.io/CTSP/?v=17&place=guangfu&pins=0)至[科湳愛琴橋](https://pc007ya.github.io/CTSP/?v=17&place=harp&pins=0)，再到[臺中國際會展中心](https://pc007ya.github.io/CTSP/?v=17&place=ticec&pins=0)。橋面以分段坡道銜接中科路。高度與索距為近似。
- [綠美圖](https://pc007ya.github.io/CTSP/?v=17&place=greenmuseum&pins=0)、[月牙灣](https://pc007ya.github.io/CTSP/?v=17&place=crescent&pins=0)、[中央公園](https://pc007ya.github.io/CTSP/?v=17&place=central&pins=0)、[流行影音中心](https://pc007ya.github.io/CTSP/?v=17&place=film&pins=0)可在「水湳」分類切換。月牙灣以文商段六案的規劃樓層建模，平面、立面及完工效果是示意。綠美圖為七組圖資外框拆成八個視覺量體。
- V16 基底為 c1bef5e。新增 shuinan17.bin 以同一材質表擴充舊版，替換 601 號簡模。dadu17.bin 為 911 × 521 格，舊區沿用原高程。東側使用 Copernicus GLO-30 N24 E120，濾除部分地物並插值至 10 公尺網格，非 10 公尺精度測量。
- 路線由 32 增至 36 條，新增福科路東段及高架雙向車流。原 17 組模擬號誌繼續使用，未建立水湳各街口的實際號誌時制。其餘路網與建物為簡化背景，不包含每條車道、每棟房屋或室內。測試請執行 node check9.mjs、node terrain.test.mjs、node traffic.test.mjs。
- 圖資 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[Geofabrik 台灣摘錄](https://download.geofabrik.de/asia/taiwan.html)，資料適用 ODbL。建築參照臺中市政府[科湳愛琴橋](https://www.taichung.gov.tw/1535345/post)、[綠美圖](https://www.taichung.gov.tw/8868/8872/9962/3190138)、[影音中心建築攝影](https://www.kcce.com.tw/work_detail.php?Key=78&On=0)、[澄清醫院資料](https://nursing.nutc.edu.tw/var/file/70/1070/img/169/173194421.pdf)、建商及 591 公開資訊。未嵌入參照照片。

## V18.1 澄清醫院中港院區

[街角](https://pc007ya.github.io/CTSP/?v=182&terrain=1&place=chengching&view=front&pins=0) · [入口](https://pc007ya.github.io/CTSP/?v=182&terrain=1&place=chengching&view=street&pins=0) · [落客區](https://pc007ya.github.io/CTSP/?v=182&terrain=1&place=chengching&view=door&pins=0) · [鳥瞰](https://pc007ya.github.io/CTSP/?v=182&terrain=1&place=chengching&view=district&pins=0)

中港大樓採用 [OpenStreetMap 建築輪廓](https://www.openstreetmap.org/way/336422171)，入口沿[既有車道](https://www.openstreetmap.org/way/336422174)配置。樓層、窗格、院名和雨棚參考[院舍外觀](https://health.ltn.com.tw/article/breakingnews/4367250)近似重建。敬義樓及附近建物維持原街廓簡模。圖資 © OpenStreetMap contributors，依 ODbL 提供。

`chengching181.bin` 依序包含平地與大肚山兩份已定位的網格。載入時移除舊圖層 10900，依地形模式加入其中一份，避免重複套用海拔。二維地圖和自由飛行分別使用主樓及雨棚輪廓。

本機測試可執行 `node chengching.test.mjs 1 390 844`。第一個參數為地形開關（0 或 1），後兩個參數為畫面寬高。測試涵蓋四個視角、2D 點選範圍及飛行淨空。

## GIANT & Liv 捷安特中科店 · V18.2

[店面正面](https://pc007ya.github.io/CTSP/?place=giant-liv) · [步行進店](https://pc007ya.github.io/CTSP/?place=giant-liv&mode=walk) · [2D 位置](https://pc007ya.github.io/CTSP/?place=giant-liv&mode=map)

- 福林路 407 號 A 棟 A2 店鋪在景棠 J TOWN 的福林路側，北鄰 7-ELEVEN。地標索引 118 使用 `giant-liv`，原 `giant` 仍指巨大集團全球總部。地圖使用原本的 OSM 街廓和 Copernicus 地形，商場外框保留供定位與飛行淨空，新加的色塊為門市估計範圍。原模型第 927 層僅移除舊商場前 3,708 面，保留第 7400 層超商與既有醫院模型。
- 點「從人行道步行進店」，用 W、A、S、D 或方向鍵移動，拖曳改變視線。手機使用左側搖桿。按 R 或「轉身」面向背後，從原門口走回人行道。Esc 或「結束步行」回到店面正視。步行限於門市和店前步道。玻璃、開啟的門框、牆柱、貨架和自行車都有阻擋範圍。室內外共用同一份場景及門檻高程。無 WebGL 時以 Canvas 呈現門框，省略玻璃的半透明著色。
- [GIANT 門市表](https://www.giant-bicycles.com/tw/ebike-test-store)與 [J TOWN 商場](https://www.jtown.com.tw/store.php)的定位均指向 24.1907281, 120.6160986。對照[開幕活動影片](https://www.youtube.com/watch?v=b-3K_nrlVwk)、[建築實景](https://www.jtown.com.tw/images/availability-bg.jpg?t=0321)、[臺中市都市設計審議案 11207019 一樓平面](https://urbandesign.taichung.gov.tw/SB/web_script/WSA010800.jsp?PK01=SBA001%2F11207019&PK02=11207019D02_20230825151959.pdf)與[建築輪廓](https://www.openstreetmap.org/way/1155694755)。地上九層、含屋突 40.75 公尺取自設計資料。按現有門牌、定位與鄰舖順序判斷門市在福林路側由北數第二個店面。
- 活動影像只顯示局部。[約 2 分 32 秒](https://www.youtube.com/watch?v=b-3K_nrlVwk&t=152s)可見藍色 GIANT、紫紅色 Liv、斜削柱和室內部分陳列。依照片將招牌配色分界設在約七成處。精確門位、雙扇推拉形式、開口約 2.22 公尺、玻璃分格、室內隔間及陳設為推估，未經測量。幾何和字樣以程式重建，原照片未置入模型。圖資 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生資料依 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
- `giant-liv182.bin` 和原模型共用壓縮網格格式。執行 `node giant-liv.test.mjs` 驗證步行和碰撞，`node check9.mjs` 驗證導覽，`node chengching.test.mjs 1 390 844` 及 `node chengching.test.mjs 0 1100 760` 驗證澄清醫院。

## V18.3 室內漫遊

在巨大集團全球總部、台灣康寧台中廠與台積電十五廠（15A／15B 共用一座**概念展廳**）的原地標卡點「進入室內漫遊」。電腦以 WASD 或方向鍵走動，拖曳視線；手機拖曳視角、用左下方向鍵移動。可依序前往展點，或選「入口」重置。Esc／「園區」回原地標。獨立入口 `./interiors/` 不需先載入室外園區。模型與 Three.js r187 引擎進入後才載入，原室外場景與門市不換引擎、不改圖資。

- **巨大集團**：雙層採光大廳、曲面廊道、接待區與自行車展台。大廳特徵參考[巨大集團公開照片](https://www.giantgroup-cycling.com/temp/images/careers-environment/image02.webp)、[CJ STUDIO](https://shi-chieh-lu.com/index.php/projects/c/157)；概念展示內容參考[自行車文化探索館](https://cyclingmuseum.com.tw/about)。展台配置非現場測繪。
- **康寧**：虛擬接待區、玻璃樣品、光學與應用展台，參考[康寧台中廠公開資料](https://www.corning.com/worldwide/en/about-us/news-events/news-releases/2018/03/corning-and-auo-launch-solar-panel-project-to-generate-green-power.html)及[公開玻璃技術介紹](https://www.corning.com/tw/zh_tw/products/display-glass/our-legacy/fusion-for-the-future.html)，不是實際廠內、線別或操作設定。
- **台積電**：概念接待區、晶圓、半導體展示與環境教育。背景參考[晶圓十五廠](https://pr.tsmc.com/chinese/news/1629)、[科博館展館公開資訊](https://pr.tsmc.com/chinese/news/2751)；不重建實際廠房、設備配置、管制區或員工動線。

## V18.4 室內漫遊審查版

在原園區選擇 `giant`、`corning`、`15a`、`15b`，點地標卡上的「進入室內漫遊」。也可用 `?place=15a&interior=1` 直接開館。退出時留在原地標，重新整理不會再次自動開館。室內引擎與對應館別在開館時才匯入。獨立入口在 `interiors/`，退出回到選館畫面。

- 巨大集團的雙層入口參考 [CJ STUDIO 專案](https://shi-chieh-lu.com/index.php/projects/c/157) 與 [《室內》2021 年 9 月設計報導](https://interiormag-tw.com/upload/2023/05/20230517171249655.pdf) 前三頁的接待台、樓梯與俯瞰照片。階高、樓板曲線、鋪面與照明為目視推估。第 4 站可直接按住前進走上樓。第 5 至 7 站切換到單獨的創作展廊，入口鍵回總部。未模擬通往探索館的實際路徑。
- 康寧台中廠取材自中科管理局刊載的 [2014 年 8 月 20 日參訪紀錄，PDF 第 20 頁](https://www.ctsp.gov.tw/files/40367fba-72f0-4930-8509-34eed8f25b32.pdf#page=20)。文字提及水幕大廳，團照背景可見橘色分格與淺色隔板。水幕外形、位置、尺寸及今日狀態尚無照片可核實。水景與科普展區均為示意，未使用團照人物。可傳入 `buildInterior(T,{water:false})` 一併移除水景、展點與碰撞。系統要求減少動態時，水幕靜止。
- 台積電 15A、15B 共用同一座科普展廳。晶圓、封裝與環境教育展品為放大教具，未重建實際廠房、管制區、設備或保全動線。
- 在專案根目錄執行 `node interiors/walk.test.mjs`，檢查各館兩種取景位置的連通性、上下樓、牆與展具碰撞。園區既有檢查沿用 `node check9.mjs`、`node terrain.test.mjs`、`node traffic.test.mjs`、`node giant-liv.test.mjs` 與上節的澄清醫院測試。
