import {cards,indexFeatures,loop} from './waterfront.js?v=193'
import {station,indexStation,places,indexDistrict,promenades} from './shuinan.js?v=193'
import {shop,shopMap} from "./giant-liv.js?v=182"
// East to the right, along Dongda Road towards the top. Local model metres.
export const points=[
 {name:'巨大集團全球總部',short:'巨大集團總部',kind:'企業總部',icon:'tower',x:18,z:21,y:78,r:216,a:1.93,e:.273,copy:'從東大路仰望，銀白外牆逐層退縮。沿著弧形裙樓繞行，可以看見斜切的屋冠與深藍窗帶。'},
 {name:'自行車文化探索館',kind:'文化地標',icon:'bike',x:24,z:108,y:22,r:120,a:1.08,e:.31,copy:'總部南側的白色展館，以互動展覽介紹自行車文化。從空中俯瞰，弧形屋頂圍出一道細長天窗。'},
 {name:'台積電十五 B 廠',short:'台積電 15B',kind:'半導體',icon:'chip',x:-213,z:167,y:50,r:505,a:2.26,e:.48,copy:'跨過新科路，五期廠房的黃綠格柵映入眼簾。沿立面向北看，弧形辦公棟與後排廠房相互交疊。'},
 {name:'台積電十五 A 廠',short:'台積電 15A',kind:'半導體',icon:'chip',x:308,z:-305,y:46,r:555,a:-.86,e:.47,copy:'從中科路口望向科雅六路，兩座淺灰廠房前後錯開。轉動視角，看看辦公棟如何沿街角轉彎。'},
 {name:'友達光電台中廠',short:'友達光電',kind:'光電產業',icon:'screen',x:318,z:209,y:34,r:589,a:-2.36,e:.6,copy:'東大路另一側是友達光電。這片街廓以簡化量體呈現，從空中可以比較面板廠與總部的建築尺度。'}
,
 {name:'台灣康寧台中廠',short:'台灣康寧',kind:'顯示玻璃',icon:'factory',x:901,z:991,y:40,r:315,a:1.62,e:.074,copy:'科園路 1 號。從山下往西看，東側大門外有三支旗桿。圓柱托起長雨棚，左側是玻璃梯塔，右上方有 CORNING 字樣。'},
 {"name":"米平方商場","short":"米平方","icon":"shop","kind":"商場","brand":"商場","address":"國安一路 168 號","info":"https://minarc.com.tw/project/米平方商場/","inside":false,"x":621.128,"z":1884.9257,"y":7,"a":-0.3817,"e":0.5668,"r":42.8369,"copy":"國安一路 168 號。紅色 M²、水景和樓梯位於兩翼之間，沿開放走廊可繞至玻璃樓梯塔。"},
 {name:'國聚之赫',kind:'住宅建築',icon:'tower',x:1022,z:2496,y:55,r:104,a:.288,e:-.088,copy:'福順路 566、568 號。兩道白框沿著折面玻璃上升，銅橘色直條在不同樓層交錯。西側是 B 棟雙跨白框。繞到福林路可見 A 棟前陽台及下方轉角店面。北側窗位依標準層圖推估。'},
 {name:'國聚之悅',kind:'住宅建築',icon:'tower',x:1111,z:2314,y:51,r:101,a:1.57,e:-.089,copy:'福科路 526 巷 1、3 號。福順路方向可看見分段錯層的白色陽台、灰褐色柱牆和退縮的二樓露台。轉到巷側可看入口雨棚。'},
 {name:'家樂福西屯店',short:'家樂福',kind:'量販商場',icon:'shop',x:1175,z:2634,y:26,r:137,a:.36,e:.265,copy:'臺灣大道四段 1086 號，重現家樂福時期的街景。左側鋼架下是肯德基，右側退縮的入口上方依序可見宜得利、NOVA 和雙語店招。'},
 {name:'臺中榮民總醫院',short:'臺中榮總',kind:'醫療院區',icon:'hospital',x:131,z:2994,y:36,r:209,a:.84,e:.28,copy:'臺灣大道四段 1650 號。從主入口看門診大樓的弧形轉角，再升高視角，沿著空橋看向後方醫療大樓。'},
{"name": "西屯國安好宅", "short": "國安好宅", "kind": "社會住宅", "icon": "tower", "x": 844, "z": 1900, "y": 54, "r": 43, "a": -0.14, "e": 0.17, "copy": "一期三棟沿中庭展開，街角有深灰端牆與綠色外梯。國安二路側的二、三期以施工量體示意。"}, {"name": "太子雲世紀", "short": "雲世紀", "kind": "住宅建築", "icon": "tower", "x": 476, "z": 1962, "y": 86, "r": 165, "a": 1.52, "e": 0.63, "copy": "從玉門路看弧形雨棚與轉角深色玻璃。往上可見四座較高的塔樓，西側另有兩排內凹的住宅量體。"}, {"name": "福科國中", "short": "福科國中", "kind": "校園", "icon": "school", "x": 960, "z": 2169, "y": 23, "r": 222, "a": 0.1, "e": 1.204, "copy": "福林路 333 號。西側為跑道，北側三面籃球場銜接力行館。從中庭可看見慎思樓、專科教室、弘道樓與斜向的行政樓。"}, {"name": "東海大學附中小學部", "short": "東海附小", "kind": "校園", "icon": "tower", "x": 499, "z": 3139, "y": 23, "r": 277, "a": 1.5, "e": 1.13, "copy": "由北側外操場走進教室圍合的內操場，沿兩側草坡往南，經過遊戲區、教學行政大樓與活動中心。"}, {"name": "東海大學附中國中部", "short": "東海附中", "kind": "校園", "icon": "tower", "x": 342, "z": 3135, "y": 23, "r": 290, "a": 1.31, "e": 1.07, "copy": "國中部與高中部共用校園。沿著 L 形國中部教學樓看向圖書館、綜合大樓與南邊的籃球場。"}, {"name": "水堀頭公園", "short": "水堀頭公園", "kind": "運動綠地", "icon": "bike", "x": 1288, "z": 172, "y": 15, "r": 343, "a": 1.3, "e": 0.91, "copy": "北段有球場、池塘及棒球場。沿中科自行車道穿過林蔭綠帶，可一路往南探索。"}, {"name": "中科路 × 東大路", "short": "中科路口", "kind": "車流模擬", "icon": "map", "x": 75, "z": -40, "y": 10, "r": 123, "a": 0.32, "e": 1.04, "copy": "東大路南北直行，中科路從東側接入。分時放行直行及轉彎車流，秒數為模擬，非現場即時號誌。"}, {"name": "國安二路 × 玉門路", "short": "國安二路口", "kind": "車流模擬", "icon": "map", "x": 575, "z": 1768, "y": 10, "r": 96, "a": 0.16, "e": 0.85, "copy": "向南沿玉門路可到國安一路和米平方。觀察兩個路口的等候、起步與轉彎，號誌秒數由模擬車流與通過距離估算。"}, {"name": "全聯福利中心 西屯福科店", "short": "全聯西屯福科", "kind": "生活採買", "icon": "shop", "x": 1007, "z": 2358, "y": 10, "r": 61, "a": 0.215, "e": 0.123, "copy": "福科路 562、570 號一帶。沿福科路看雙棟低屋頂、藍色門楣和轉角立招，再繞到後側停車場。招牌與立面配色為推估。"}, {"name": "臺中市西屯區國安國民小學", "short": "國安國小", "kind": "校園", "icon": "school", "x": 202, "z": 1792, "y": 20, "r": 224, "a": -0.08, "e": 1.17, "copy": "國祥街 1 號。教學樓環繞中庭，兩座藍色球場位在司令台後方。面向東大路的綠色跑道旁有長排看台。"}, {"name": "國安二號公園", "short": "國安二號公園", "kind": "街區公園", "icon": "grove", "x": 642, "z": 2015, "y": 9, "r": 44, "a": 0.026, "e": 0.54, "copy": "西屯路三段旁的街角公園。沿林蔭步道入園，穿過樹叢，可在弧形步道旁的長椅休息。步道與座椅位置為示意。"}, {"name": "麗喆雙語中小學", "short": "麗喆雙語中小學", "kind": "校園", "icon": "school", "x": 714, "z": 1436, "y": 22, "r": 371, "a": 0.54, "e": 1.16, "copy": "國安二路 242 巷 199 號。東南側教學樓沿基地展開，往西北依序能看到活動空間、紅色跑道、草坪和樹林。"}, {"name": "中部科學園區管理局", "short": "中科管理局", "kind": "公共建築", "icon": "tower", "x": 687, "z": -206, "y": 66, "r": 193, "a": 1.122, "e": 0.246, "copy": "國家科學及技術委員會中部科學園區管理局位於中科路 2 號。高低雙塔由水平基座串聯，東側廣場臨水，沿草坡可望向路口的紅色環形雕塑。"},{"name": "東海大學", "short": "東海大學", "kind": "校門與校園", "icon": "school", "x": 36, "z": 3186, "y": 8, "r": 43, "a": -2.83, "e": 0.125, "copy": "從臺灣大道看校名石牆和白塔，沿約農路入校。可切換至東海別墅側門、力行路第二校門或校園全景。"}, {"name": "東海大學牧場", "short": "東海牧場", "kind": "農牧教學", "icon": "grove", "x": 731, "z": 3330, "y": 10, "r": 163, "a": 0.42, "e": 0.84, "copy": "力行路南側的牛舍群、屋脊、採食欄與牧草地。往東南可見放牧區，沿路往西可到乳品小棧。動物位置為情境示意。"}, {"name": "東海大學馬場", "short": "東海馬場", "kind": "馬術與湖畔", "icon": "grove", "x": 673, "z": 3231, "y": 7, "r": 103, "a": 0.22, "e": 0.63, "copy": "力行路北側的馬術練習場，旁邊是馬房和東海湖。練習欄、障礙與馬匹配置為情境示意。"}, {"name": "路思義教堂", "short": "路思義教堂", "kind": "東海校園", "icon": "school", "x": -40, "z": 3622, "y": 22, "r": 50, "a": 1.02, "e": 0.21, "copy": "四片金黃色曲面圍出教堂主體，屋脊中央留縫。沿文理大道可前往鐘塔與第一教學區。"}, {"name": "西屯路三段", "short": "西屯路三段", "kind": "雙向車流", "icon": "map", "x": 552, "z": 2029, "y": 8, "r": 128, "a": 0.82, "e": 0.65, "copy": "沿西屯路三段從東大路經玉門路、福林路往福順路方向行駛。點號誌可暫停車流，時制與壅塞為模擬。"}, {"name": "國安二路", "short": "國安二路", "kind": "雙向車流", "icon": "map", "x": 575, "z": 1768, "y": 9, "r": 132, "a": 2.5, "e": 0.64, "copy": "沿國安二路穿過學校、住宅和商業街廓。經玉門路可轉往米平方與西屯路三段。住宅樓層及商店立面為推估。"},
{"name":"國安一路街廓","short":"國安一路","kind":"玉門路至福林路","icon":"map","x":815.11,"z":1983.31,"y":26,"r":525,"a":-0.3418,"e":0.62,"copy":"沿國安一路由玉門路往福林路，依序是總太如來、總太觀闊、新杜拜、世紀凱悅、藍海帝國、領袖特區、新貴特區和天瀚。"},{"name":"總太如來","short":"總太如來","kind":"國安一路 · 住宅","icon":"tower","x":606.73,"z":1946.93,"y":34,"r":148,"a":2.9382,"e":0.66,"copy":"玉門路口兩棟住宅，地上 23 層。深灰石材基座上方是淺色外牆，中央有內凹陽台，兩側窗下有短遮簷。"},{"name":"富宇新杜拜","short":"新杜拜","kind":"國安一路 · 住宅","icon":"tower","x":725.48,"z":1975.15,"y":37,"r":174,"a":2.9382,"e":0.66,"copy":"四棟 24 層住宅分列內庭兩側，國安一路沿街基座有雙層陽台、石材柱燈，中央入口以弧形雨棚收邊。"},{"name":"世紀凱悅","short":"世紀凱悅","kind":"國安一路 · 住宅","icon":"tower","x":801.09,"z":1982.88,"y":35,"r":169,"a":2.9382,"e":0.66,"copy":"地上 22 層，共四棟。南側立面可見兩邊外挑的小陽台、中央格柵和頂部框架。"},{"name":"藍海帝國","short":"藍海帝國","kind":"國安一路 · 住宅","icon":"tower","x":875.72,"z":1980.45,"y":25,"r":161,"a":2.9382,"e":0.66,"copy":"國安一路 55 號一帶的四棟 15 層住宅。灰色石材基座、淺色直向框架與深色窗帶形成對比。"},{"name":"富宇天瀚","short":"天瀚","kind":"國安一路 · 住宅","icon":"tower","x":1042.34,"z":2002.51,"y":37,"r":151,"a":2.9382,"e":0.66,"copy":"福林路轉角的 25 層住宅。立面以高聳淺色柱列、成組內凹陽台及分段橫梁為特徵。"},{"name":"西屯路三段街屋","short":"西屯路街屋","kind":"沿街商業","icon":"shop","x":814.5,"z":2038.53,"y":12,"r":106,"a":0.4882,"e":0.28,"copy":"沿西屯路三段北側，橘紅面磚與米色分戶柱之間設有短窗台。屋頂有露台欄杆和局部棚架，店招依街景示意。"},{"name":"玉門路370巷停車場","short":"玉門路停車場","kind":"公共設施","icon":"map","x":763.41,"z":2105.68,"y":3,"r":246,"a":-0.2218,"e":0.93,"copy":"福科國中西側的兩片停車區。棚架、車格、車輛數與空地配置依航照概略重建。"},{"name":"福順路與玉門路內街","short":"福順路","kind":"福科路 · 西屯","icon":"tower","x":780.26,"z":2503.72,"y":6,"a":0.2888,"e":0.76,"r":163,"copy":"福科路 655 巷、玉門路支巷及福順路旁的透天住宅。台灣大道四段 1200 巷旁保留竹林。內巷立面及棟距為推估。"},{"name":"總太觀闊","short":"總太觀闊","kind":"國安一路 · 住宅","icon":"tower","x":668.82,"z":1949.26,"y":24,"r":126,"a":2.9,"e":0.62,"copy":"國安一路 149 號一帶，三棟 15 層住宅。臨街面以橘色磚牆、橫向遮簷及兩側分段的淺色窗框為主。"},{"name":"富宇領袖特區","short":"領袖特區","kind":"國安一路 · 住宅","icon":"tower","x":945.38,"z":1977.52,"y":24,"r":126,"a":2.9,"e":0.62,"copy":"國安一路 51 號一帶的四棟 15 層住宅。中央直框收起兩列陽台，兩旁為對稱的開窗。"},{"name":"富宇新貴特區","short":"新貴特區","kind":"國安一路 · 住宅","icon":"tower","x":992.13,"z":1982.3,"y":24,"r":126,"a":2.9,"e":0.62,"copy":"國安一路 25 號一帶，四棟 15 層住宅以粉褐磚牆、淺色凸窗與中間的鐵欄陽台為特徵。"},{"name":"永福教會與家健聯合診所","short":"永福教會","kind":"福科路 · 西屯","icon":"tower","x":704.18,"z":2419.67,"y":10,"a":-0.2712,"e":0.58,"r":85,"copy":"福科路 718 號的紅磚教會有拱形門廊與階梯。往東走到 702 號，可看到八層樓的家健聯合診所和米色連續陽台。"},{"name":"福科路北側格柵住宅","short":"福科路北側","kind":"福科路 · 西屯","icon":"tower","x":825.07,"z":2392.01,"y":5,"a":-0.2412,"e":0.52,"r":91,"copy":"從 658 巷往 620 巷看，木色格柵與玻璃陽台交錯排列。屋簷外挑，門前有石牆，後巷設車庫。"},{"name":"福科路南側店屋","short":"福科路南側","kind":"福科路 · 西屯","icon":"shop","x":689.67,"z":2471.81,"y":5,"a":4.0088,"e":0.49,"r":89,"copy":"玉門路口往東有連棟店屋、突出窗台與騎樓，續往福科路 655 巷可見玻璃陽台住宅。招牌依不同年份的街景示意。"},{"name":"福科路與福林路口","short":"福科路東段","kind":"福科路 · 西屯","icon":"shop","x":946.62,"z":2386.7,"y":3,"a":-0.8912,"e":0.46,"r":65,"copy":"從福科路 620 巷往全聯方向，低樓商店和住宅交錯。南側的正官庄、退縮的餐廳與路口白色店面分別建模。"},{"name":"福林公園","short":"福林公園","kind":"公園綠地","icon":"grove","x":1217.01,"z":2486.77,"y":1.15,"a":0.4882,"e":0.97,"r":46,"copy":"福林路以東，福順路 462 巷與 488 巷之間。磚面步道連接兩側入口與林下座椅，中央保留磨石滑梯和綠色鋪面。"},{"name":"福科路 658 巷與 620 巷","short":"福科路內巷","kind":"福科路 · 西屯","icon":"tower","x":791.62,"z":2330.61,"y":5,"a":0.7388,"e":0.68,"r":181,"copy":"依巷道走向分開處理屋頂、車庫、後棟和採光間距。門牌與住宅類型參考 591，未見的立面及樓高為推估。"},{"name":"水堀頭坑林帶","short":"水堀頭坑","kind":"公園綠地","icon":"grove","x":762.34,"z":2273.44,"y":1,"a":0.8482,"e":0.65,"r":173,"copy":"福科國中校地與福科路後巷之間有一道狹長的林帶。溪溝位置參照地圖和空照，植栽與斷面為示意。"},{"name":"寶輝國際莊園","short":"國際莊園","kind":"福科路 · 西屯","icon":"tower","x":1915.11,"z":2540.36,"y":36,"a":2.29889,"e":-0.03026253220752815,"r":66.098,"copy":"從福科路看三棟住宅的錯位配置。377 巷口有深色格柵，西側寬階梯通往上層平台。庭院、各棟樓高分配與未見立面為推估。"},{"name":"寶輝世紀莊園","short":"世紀莊園","kind":"福科路 · 西屯","icon":"tower","x":1987.25,"z":2551.54,"y":42,"a":-2.76515,"e":-0.07423385411651666,"r":67.417,"copy":"福科路 377 巷東側的雙棟住宅，轉角格柵接到玻璃護欄外梯。可沿福安路繞到福順路。庭院與塔樓細部依公開影像推估。"},{"name":"寶輝 VILLAGE・THE TOWER 與 THE PLAZA","short":"寶輝 VILLAGE","kind":"寶輝商圈 · 規劃","icon":"shop","x":1790.83,"z":2454.31,"y":40,"a":-1.36235,"e":-0.268934515175689,"r":105.38,"copy":"福科路、永福路口。雙塔與五層商場依公開規劃圖呈現完工外觀。街景拍攝時仍在施工，現場可能不同。"},{"name":"福科路與永福路口","short":"永福路口","kind":"福科路 · 西屯","icon":"shop","x":1738.8,"z":2476.6,"y":12,"a":-2.34483,"e":0.20998,"r":52.773,"copy":"路口四角可見平面停車場、排骨飯店、住宅騎樓與規劃中的商場。車流與號誌採模擬配時。"},{"name":"福科路與福安路人行天橋","short":"福安路天橋","kind":"福科路 · 西屯","icon":"map","x":2033.13,"z":2523.23,"y":5,"a":-2.0382,"e":0.25164,"r":40.162,"copy":"沿福科路往東看轉折天橋，階梯分別銜接南北兩側人行道。橋面高度、斜撐與附近店屋為目視推估。"},{"name":"J-Mall 美食商場","short":"J-Mall","icon":"shop","kind":"商場","brand":"商場","address":"臺灣大道四段 1038 號","info":"https://j-mall.tw/restaurent/","inside":false,"x":1299.2584,"z":2697.055,"y":5.1,"a":0.1737,"e":0.1841,"r":70.4799,"copy":"臺灣大道四段 1038 號。沿臺灣大道走到福康路，可由外梯登上二樓。車道從麥當勞後方進入。"},{"name":"星巴克 米平方門市","short":"米平方星巴克","icon":"shop","kind":"星巴克","brand":"星巴克","address":"國安一路 168 號","info":"","inside":false,"x":592.8002,"z":1893.3243,"y":3.6,"a":-0.7735,"e":0.0133,"r":15.0013,"copy":"國安一路 168 號。商場西翼，沿國安一路轉向玉門路。"},{"name":"星巴克 福康門市","short":"福康星巴克","icon":"shop","kind":"星巴克","brand":"星巴克","address":"福康路 1、3 號","info":"","inside":false,"x":1359.3616,"z":2713.0741,"y":5,"a":0.6054,"e":0.0,"r":26.8701,"copy":"福康路 1、3 號。福康路與臺灣大道口，鄰近 J-Mall 東側樓梯。"},{"name":"星巴克 西屯福科門市","short":"福科星巴克","icon":"shop","kind":"星巴克","brand":"星巴克","address":"福科路 385 號","info":"https://paohuei-village.com.tw/en/news/starbucks-arrived-ph-village.html","inside":false,"x":1940.9062,"z":2524.1185,"y":4,"a":2.2024,"e":-0.0129,"r":15.5576,"copy":"福科路 385 號。寶輝國際莊園一樓轉角，兩面採光與上方綠植。"},{"name":"麥當勞 台中中港六","short":"台中中港六麥當勞","icon":"shop","kind":"麥當勞","brand":"麥當勞","address":"臺灣大道四段 1058 號","info":"","inside":false,"x":1238.9542,"z":2680.1862,"y":4.3,"a":-0.6204,"e":0.1322,"r":28.0594,"copy":"臺灣大道四段 1058 號。雙層窗帶、金色拱門與轉角招牌。建築尺寸和取餐區依街廓推估。"},{"name":"麥當勞 台中西屯","short":"台中西屯麥當勞","icon":"shop","kind":"麥當勞","brand":"麥當勞","address":"西屯路三段 150 之 2 號","info":"","inside":false,"x":1900.5834,"z":2180.3798,"y":4.3,"a":-0.9067,"e":0.1676,"r":22.1828,"copy":"西屯路三段 150 之 2 號。雙層窗帶、金色拱門與轉角招牌。建築尺寸和取餐區依街廓推估。"},{"name":"麥當勞 中港二","short":"中港二麥當勞","icon":"shop","kind":"麥當勞","brand":"麥當勞","address":"臺灣大道四段 620 號","info":"","inside":false,"x":2156.6364,"z":2869.0421,"y":4.3,"a":-0.2119,"e":0.1327,"r":27.9612,"copy":"臺灣大道四段 620 號。雙層窗帶、金色拱門與轉角招牌。建築尺寸和取餐區依街廓推估。"},{"name":"7-ELEVEN 永福路門市","short":"7-ELEVEN 永福路","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"永福路136號1樓","info":"","inside":false,"x":1771.5523,"z":2349.7447,"y":2.44,"a":-2.0625,"e":0.0845,"r":9.0099,"copy":"永福路136號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 玉門門市","short":"7-ELEVEN 玉門","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"西屯路三段166之92號1樓","info":"","inside":false,"x":569.2829,"z":2019.2139,"y":2.44,"a":0.0909,"e":0.0872,"r":8.729,"copy":"西屯路三段166之92號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 宇順門市","short":"7-ELEVEN 宇順","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福安路51號","info":"","inside":false,"x":2006.7029,"z":2702.9582,"y":2.44,"a":-2.0276,"e":0.0845,"r":9.0099,"copy":"福安路51號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 俊國門市","short":"7-ELEVEN 俊國","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"永福路40巷5號7號1樓","info":"","inside":false,"x":1729.5443,"z":2595.7954,"y":2.44,"a":-2.0276,"e":0.0845,"r":9.0099,"copy":"永福路40巷5號7號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 科安門市","short":"7-ELEVEN 科安","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"國安一路105號107號109號一樓","info":"","inside":false,"x":818.1829,"z":1956.2596,"y":2.44,"a":2.7197,"e":0.0845,"r":9.0099,"copy":"國安一路105號107號109號一樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 浤安門市","short":"7-ELEVEN 浤安","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"國安一路102號","info":"","inside":false,"x":796.8209,"z":1917.459,"y":2.44,"a":-0.4393,"e":0.0845,"r":9.0099,"copy":"國安一路102號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 國安國宅門市","short":"7-ELEVEN 國安國宅","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"國安一路208巷1號","info":"","inside":false,"x":411.9231,"z":1871.468,"y":2.44,"a":-0.3695,"e":0.0845,"r":9.0099,"copy":"國安一路208巷1號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 港安門市","short":"7-ELEVEN 港安","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"西屯路三段179之9號","info":"","inside":false,"x":1089.0649,"z":2093.4723,"y":2.44,"a":2.7546,"e":0.0845,"r":9.0099,"copy":"西屯路三段179之9號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 港強門市","short":"7-ELEVEN 港強","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福科路295號一樓","info":"","inside":false,"x":2193.2046,"z":2563.5443,"y":2.44,"a":2.6848,"e":0.0845,"r":9.0099,"copy":"福科路295號一樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 瑞盟門市","short":"7-ELEVEN 瑞盟","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福雅路143-1號","info":"","inside":false,"x":1548.4698,"z":2207.0257,"y":2.44,"a":1.2362,"e":0.0845,"r":9.0099,"copy":"福雅路143-1號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 瑞聯門市","short":"7-ELEVEN 瑞聯","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福科路890號1樓","info":"","inside":false,"x":330.0561,"z":2491.2641,"y":2.44,"a":-0.1077,"e":0.0845,"r":9.0099,"copy":"福科路890號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 裕元門市","short":"7-ELEVEN 裕元","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"安和路168號","info":"","inside":false,"x":2287.5336,"z":2702.8975,"y":2.44,"a":-1.9578,"e":0.0845,"r":9.0099,"copy":"安和路168號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 福林門市","short":"7-ELEVEN 福林","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福林路31巷150號","info":"","inside":false,"x":920.9791,"z":2596.6991,"y":2.44,"a":-0.4044,"e":0.0845,"r":9.0099,"copy":"福林路31巷150號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 福科門市","short":"7-ELEVEN 福科","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福林路409號","info":"","inside":false,"x":1074.8171,"z":1889.2343,"y":2.44,"a":0.9744,"e":0.0845,"r":9.0099,"copy":"福林路409號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 福茂門市","short":"7-ELEVEN 福茂","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"西屯路三段148-30號","info":"","inside":false,"x":1997.8279,"z":2204.8865,"y":2.44,"a":-0.4743,"e":0.0845,"r":9.0099,"copy":"西屯路三段148-30號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 福康門市","short":"7-ELEVEN 福康","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福林里福康路33號","info":"","inside":false,"x":1373.6376,"z":2606.9442,"y":2.44,"a":1.3409,"e":0.0845,"r":9.0099,"copy":"福林里福康路33號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 福雅門市","short":"7-ELEVEN 福雅","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福雅路338號","info":"","inside":false,"x":1757.0562,"z":1299.7564,"y":2.44,"a":2.5975,"e":0.0845,"r":9.0099,"copy":"福雅路338號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 聯順門市","short":"7-ELEVEN 聯順","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福聯里福順路898號900號","info":"","inside":false,"x":453.033,"z":2630.1871,"y":2.44,"a":-0.1426,"e":0.0845,"r":9.0099,"copy":"福聯里福順路898號900號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中新福樂店","short":"全家 新福樂","icon":"shop","kind":"全家","brand":"全家","address":"永福路122號1樓","info":"","inside":false,"x":1764.541,"z":2394.8209,"y":2.44,"a":-2.0101,"e":0.0845,"r":9.0099,"copy":"永福路122號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中福鄰店","short":"全家 福鄰","icon":"shop","kind":"全家","brand":"全家","address":"永安里西屯路三段166之25號1樓","info":"","inside":false,"x":1036.7867,"z":2063.737,"y":2.44,"a":-0.4393,"e":0.0845,"r":9.0099,"copy":"永安里西屯路三段166之25號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中福科店","short":"全家 福科","icon":"shop","kind":"全家","brand":"全家","address":"西屯路三段159之80號","info":"","inside":false,"x":1206.138,"z":2104.6872,"y":2.44,"a":2.7197,"e":0.0845,"r":9.0099,"copy":"西屯路三段159之80號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中國安一店","short":"全家 國安一","icon":"shop","kind":"全家","brand":"全家","address":"國安一路169號","info":"","inside":false,"x":594.1787,"z":1925.2994,"y":2.44,"a":2.7197,"e":0.0845,"r":9.0099,"copy":"國安一路169號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中福華店","short":"全家 福華","icon":"shop","kind":"全家","brand":"全家","address":"福安路57號","info":"","inside":false,"x":1999.1485,"z":2773.3569,"y":2.44,"a":2.5975,"e":0.0845,"r":9.0099,"copy":"福安路57號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中福康店","short":"全家 福康","icon":"shop","kind":"全家","brand":"全家","address":"福康路71號1樓","info":"","inside":false,"x":1360.9026,"z":2561.6932,"y":2.44,"a":-0.4568,"e":0.0845,"r":9.0099,"copy":"福康路71號1樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中福雅店","short":"全家 福雅","icon":"shop","kind":"全家","brand":"全家","address":"福雅路693號一樓","info":"","inside":false,"x":1820.1943,"z":-43.8427,"y":2.44,"a":0.5729,"e":0.0845,"r":9.0099,"copy":"福雅路693號一樓。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中新福瑞店","short":"全家 新福瑞","icon":"shop","kind":"全家","brand":"全家","address":"福瑞街92號","info":"","inside":false,"x":228.1264,"z":2519.1698,"y":2.44,"a":-1.696,"e":0.0845,"r":9.0099,"copy":"福瑞街92號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中新福聯店","short":"全家 新福聯","icon":"shop","kind":"全家","brand":"全家","address":"福聯街23號","info":"","inside":false,"x":428.939,"z":2718.8004,"y":2.44,"a":1.4631,"e":0.0845,"r":9.0099,"copy":"福聯街23號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"全家 台中國聚店","short":"全家 國聚","icon":"shop","kind":"全家","brand":"全家","address":"福科路 520 號","info":"","inside":false,"x":891.3742,"z":2389.7607,"y":2.44,"a":-0.1077,"e":0.0845,"r":9.0099,"copy":"福科路 520 號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"7-ELEVEN 友達光電門市","short":"7-ELEVEN 友達光電","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"林厝里中科路1號1樓","info":"","inside":true,"x":876.0144,"z":140.1949,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"林厝里中科路1號1樓。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 友達宿舍門市","short":"7-ELEVEN 友達宿舍","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"科雅路2號","info":"","inside":true,"x":865.5138,"z":503.6645,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科雅路2號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 奇積門市","short":"7-ELEVEN 奇積","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"新科路1號","info":"","inside":true,"x":74.1975,"z":390.2645,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"新科路1號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 康寶門市","short":"7-ELEVEN 康寶","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"科園路1號(1樓)","info":"","inside":true,"x":633.2928,"z":746.5607,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科園路1號(1樓)。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 新中榮門市","short":"7-ELEVEN 新中榮","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"台灣大道四段1650號","info":"","inside":true,"x":105.7925,"z":3013.428,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"台灣大道四段1650號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 鑫友達門市","short":"7-ELEVEN 鑫友達","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"中科路1號","info":"","inside":true,"x":440.5331,"z":84.524,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"中科路1號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 鑫港醫門市","short":"7-ELEVEN 鑫港醫","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"台灣大道四段1650號1樓","info":"","inside":true,"x":42.1043,"z":2872.8795,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"台灣大道四段1650號1樓。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"全家 台中澄清店","short":"全家 澄清","icon":"shop","kind":"館內示意","brand":"全家","address":"福林里臺灣大道4段966號1樓","info":"","inside":true,"x":1426.4772,"z":2701.5446,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"福林里臺灣大道4段966號1樓。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"星巴克 中榮門市","short":"星巴克 中榮","icon":"shop","kind":"館內示意","brand":"星巴克","address":"臺灣大道四段 1650 號","info":"","inside":true,"x":202.0,"z":2915.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"臺灣大道四段 1650 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"星巴克 台積電 15 門市","short":"星巴克 台積電 15 ","icon":"shop","kind":"館內示意","brand":"星巴克","address":"科雅六路 1 號","info":"","inside":true,"x":312.0,"z":-301.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科雅六路 1 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"星巴克 台積電 15B 門市","short":"星巴克 台積電 15B ","icon":"shop","kind":"館內示意","brand":"星巴克","address":"新科路 1 號","info":"","inside":true,"x":-177.0,"z":188.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"新科路 1 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 佳積門市","short":"7-ELEVEN 佳積","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"科雅六路 1 號","info":"","inside":true,"x":270.0,"z":-396.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科雅六路 1 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 科邦門市","short":"7-ELEVEN 科邦","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"科雅一路 8 號","info":"","inside":true,"x":624.0,"z":-357.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科雅一路 8 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 新積門市","short":"7-ELEVEN 新積","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"科雅西路 5 號","info":"","inside":true,"x":463.0,"z":-666.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"科雅西路 5 號。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 校友會館門市","short":"7-ELEVEN 校友會館","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"東海大學校友會館","info":"","inside":true,"x":-397.0,"z":3530.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"東海大學校友會館。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 東儷門市","short":"7-ELEVEN 東儷","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"東海大學女宿區","info":"","inside":true,"x":188.0,"z":3715.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"東海大學女宿區。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 管院門市","short":"7-ELEVEN 管院","icon":"shop","kind":"館內示意","brand":"7-ELEVEN","address":"東海大學管理學院","info":"","inside":true,"x":928.0,"z":2937.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"東海大學管理學院。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"全家 東海大學店","short":"全家 東海大學","icon":"shop","kind":"館內示意","brand":"全家","address":"東海大學男宿區","info":"","inside":true,"x":-14.0,"z":3293.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"東海大學男宿區。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"全家 東海大學二店","short":"全家 東海大學二","icon":"shop","kind":"館內示意","brand":"全家","address":"東海大學新建宿舍","info":"","inside":true,"x":1087.0,"z":3291.0,"y":2.44,"a":-0.3172,"e":0.0845,"r":9.0099,"copy":"東海大學新建宿舍。館內門市採獨立示意模型，位置以所在院區或建物標示，不提供內部動線。"},{"name":"7-ELEVEN 科雅門市","short":"7-ELEVEN 科雅","icon":"shop","kind":"7-ELEVEN","brand":"7-ELEVEN","address":"福雅路 571-1 號","info":"","inside":false,"x":1799.2826,"z":510.0652,"y":2.44,"a":1.0267,"e":0.0845,"r":9.0099,"copy":"福雅路 571-1 號。依門市地址與附近建築配置。臨街面、店寬和招牌採近似造型。"},{"name":"澄清醫院中港院區","short":"澄清醫院中港院區","icon":"map","kind":"醫院","brand":"醫院","address":"臺灣大道四段 966 號","info":"","inside":false,"x":1416.3825,"z":2700.952,"y":30,"a":-0.4563,"e":-0.0901,"r":77.8075,"copy":"臺灣大道四段 966 號。中港大樓斜向臺灣大道與福康路口。藍灰色帷幕上方是橫排院名，入口雨棚前為落客車道。建築外觀依公開資料近似重建。"},{"name":"福科路・福安橋","short":"福科路・福安橋","icon":"map","kind":"道路","brand":"道路","address":"福科路至黎明路三段","info":"","inside":false,"x":2640.0,"z":2561.0,"y":3,"a":0.7797,"e":0.3801,"r":134.7776,"copy":"福科路至黎明路三段。東向經筏子溪、福安橋與福墩橋，至黎明路三段轉往水湳。"},{"name":"月牙灣・文商段","short":"月牙灣・文商段","icon":"map","kind":"水湳","brand":"水湳","address":"中央公園東側・經貿五路","info":"","inside":false,"x":4990.0,"z":815.0,"y":43,"a":-0.5983,"e":0.1616,"r":354.3713,"copy":"中央公園東側・經貿五路。當代一邸、豐邑 PARK ONE、親家中央公園、亞昕 THE ARC、泰御 SKY ISLAND 與當代首馥。一邸與首馥依預售圖推估，另四案為未核實背景量體。"},{"name":"臺中國際會展中心","short":"國際會展中心","icon":"map","kind":"水湳","brand":"水湳","address":"中科路 2211 號","info":"","inside":false,"x":4431.0,"z":483.0,"y":11,"a":1.3221,"e":0.3604,"r":399.8837,"copy":"中科路 2211 號。雙曲起伏的網格屋頂、玻璃大廳與簷下環形雨棚。"},{"name":"臺中綠美圖","short":"綠美圖","icon":"map","kind":"水湳","brand":"水湳","address":"中科路與中央公園北側","info":"","inside":false,"x":4730.0,"z":503.0,"y":13,"a":-0.6656,"e":0.2113,"r":157.3372,"copy":"中科路與中央公園北側。八個展館與圖書館量體，局部架高，以金屬網、連橋與半戶外廊道串聯。"},{"name":"臺中流行影音中心","short":"流行影音中心","icon":"map","kind":"水湳","brand":"水湳","address":"經貿路一段與經貿一路","info":"","inside":false,"x":5405.0,"z":1593.0,"y":13,"a":-0.551,"e":0.2844,"r":192.4474,"copy":"經貿路一段與經貿一路。中臺灣電影中心，金色塔樓、膠捲形曲面牆、屋頂階梯與戶外銀幕。"},{"name":"科湳愛琴橋","short":"科湳愛琴橋","icon":"map","kind":"道路","brand":"道路","address":"中科路跨台 74 線","info":"","inside":false,"x":4315.0,"z":51.0,"y":34,"a":-0.986,"e":0.1918,"r":267.5575,"copy":"中科路跨台 74 線。中科陸橋東段。白色主塔以四支箱形構件與成對斜索支撐橋面。跨距與道路剖面為估計。"},{"name":"中科路・廣福陸橋","short":"中科路・廣福陸橋","icon":"map","kind":"道路","brand":"道路","address":"中科路跨國道一號","info":"","inside":false,"x":3860.0,"z":-116.0,"y":10,"a":-2.1714,"e":0.2925,"r":253.1758,"copy":"中科路跨國道一號。中科陸橋西段。由西向東接科湳愛琴橋，舊版示意，分開高架與兩側地面道路，橋墩和引道未逐項核實。"},{"name":"水湳中央公園","short":"水湳中央公園","icon":"map","kind":"水湳","brand":"水湳","address":"中科路與經貿路一段之間","info":"","inside":false,"x":4793.0,"z":1122.0,"y":4,"a":-0.7738,"e":0.3376,"r":323.0201,"copy":"中科路與經貿路一段之間。沿中央公園步道及水體向北看綠美圖，往南連接影音中心。公園植栽與步道採簡化配置。"}
]
points.push(shop,station,...places,...cards)
points[114].copy='水湳經貿園區・流行影音中心。金色塔樓與膠捲形牆面下，體驗規劃中的影廳概念空間。室內為創作示意。'
points[117].copy='水湳經貿園區・南北綠廊。沿林蔭步道、滯洪池和體驗區走進南側遊客中心。十二感官裝置的位置、造型及步道僅為示意，尚未核實。'
points[112].copy='水湳經貿園區・中科路 2211 號。大樹之門以波浪狀網格屋頂串起展覽棟與會議棟。可走進前廳、展場和會議室示意。'
points[113].copy='水湳經貿園區・中央公園北側。八座銀白量體之間串起美術館與圖書館。走進共用大廳，沿坡道上行或到書架間閱讀。'
export const footprints=[
[[14,0,29,44],[1,13,28,30],[14,43,28,34],[9,62,26,20]],
[[3,83,43,51]],
[[-319,76,198,214],[-584,-51,211,211],[-584,181,211,212],[-298,308,114,62],[-541,415,128,64],[-543,-140,142,64]],
[[198,-360,181,207],[278,-600,185,209],[178,-542,70,140],[392,-309,43,118]],
[[196,12,231,87],[176,130,75,217],[277,184,148,135],[263,376,199,210],[485,206,211,391]]
]
// Precompile the cartographic layers once, shared by the map and locator.
let layers=[],buildingGrid=new Map()
const cell=(x,z)=>Math.floor(x/80)+160*Math.floor(z/80)
export async function loadDistrict(){
 const response=await fetch('./streets17.json')
 if(!response.ok)throw new Error('District data unavailable')
 const {roads,lots,green,landmarks}=await response.json()
 shopMap(lots,landmarks)
 indexStation(lots,landmarks)
 indexDistrict(lots,landmarks)
 indexFeatures(landmarks,lots)
 // 中港大樓與雨棚分別提供飛行淨空。
 landmarks[109]=[[[[1394.62,2681.81],[1424.78,2723.7],[1435.29,2725.3],[1442.81,2677.52],[1396.4,2670.41]],75],[[[1387.5858,2694.0324],[1410.9576,2726.494],[1421.3859,2718.9858],[1398.0141,2686.5242]],6.7]]
 const group=(color,width=0,id=-1)=>{
  const path=new Path2D()
  layers.push({path,color,width,id})
  return path
 }
 function line(path,poly,close=true){
  path.moveTo(...poly[0])
  for(let j=1;j<poly.length;j++)path.lineTo(...poly[j])
  if(close)path.closePath()
 }
 function index(poly,h,id){
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
  for(let [x,z] of poly){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}
  for(let x=a-4;x<c+84;x+=80)for(let z=b-4;z<d+84;z+=80){
   let k=cell(x,z)
   if(!buildingGrid.has(k))buildingGrid.set(k,[])
   buildingGrid.get(k).push({poly,h,id})
  }
 }
 for(let [poly,color] of green)line(group(color),poly)
 for(const p of promenades)line(group('#f3e5c3',4.8),p,false)
 for(let pass of [0,1,2]){
  const paths=new Map()
  for(let [poly,w,name] of roads){
   if(pass===2&&(!name||w<10))continue
   if(!paths.has(w))paths.set(w,group(['#cdd5cf','#fff','#f8dc95'][pass],[w+1.5,w,w*.30][pass]))
   line(paths.get(w),poly,false)
  }
 }
 line(group('#278b7a',4.3),loop,false)
 const blocks=group('#cdd7dc')
 for(let [poly,h] of lots){line(blocks,poly);index(poly,h,-1)}
 for(let [id,list] of Object.entries(landmarks)){
  let path=group(({YouBike:'#de8a22',水湳:'#c6b09b',醫院:'#dd9da3',道路:'#dbc588',星巴克:'#42816a',全家:'#3688bd','7-ELEVEN':'#e88743',麥當勞:'#d75346',商場:'#d6ae74'})[points[id]?.brand]||([46,48].includes(+id)?'#89b974':'#aabfd1'),0,+id)
  for(let [poly,h] of list){line(path,poly);index(poly,h,+id)}
 }
}
function inside(poly,x,z){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function locate(x,z){
 for(let i=109;i<points.length;i++)if(Math.hypot(x-points[i].x,z-points[i].z)<2)return i
 for(let b of buildingGrid.get(cell(x,z))||[])if(b.id>=55&&inside(b.poly,x,z))return b.id
 for(let i=55;i<points.length;i++)if(Math.hypot(x-points[i].x,z-points[i].z)<2.9)return i
 for(let [i,x0,z0] of [[24,-616,3452],[24,978,2727],[24,36,3186],[28,552,2029],[29,575,1768]])if(Math.hypot(x-x0,z-z0)<12)return i
 for(let b of buildingGrid.get(cell(x,z))||[])if(b.id>=0&&inside(b.poly,x,z))return b.id
 // The entrance plazas and courtyards also belong to their complexes.
 for(const [i,x0,z0,w,d] of [[13,968,2114,25,16],[13,1049,2149,10,12],[20,202,1799,23,18],[20,298,1811,11,17],[22,658,1390,24,47],[23,753,-198,21,21]]){
  if(Math.abs(x-x0)<w&&Math.abs(z-z0)<d)return i
 }
 for(let i of [6,7,8,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53]){
  const p=points[i]
  if(Math.abs(x-p.x)<(i===8?22:12)&&Math.abs(z-p.z)<(i===8?16:15))return i
 }
 return -1
}
export function clearance(x,z){
 let height=3
 for(let b of buildingGrid.get(cell(x,z))||[]){
  if(inside(b.poly,x,z)||inside(b.poly,x+2,z)||inside(b.poly,x-2,z)||inside(b.poly,x,z+2)||inside(b.poly,x,z-2))
   height=Math.max(height,b.h+5)
 }
 return height
}
function district(ctx,id,mini,s){
 ctx.save()
 ctx.lineJoin='round';ctx.lineCap='round'
 for(let layer of layers){
  const {path,color,width}=layer
  if(width){
   if(mini&&width<8)continue
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)
  }else{
   ctx.fillStyle=layer.id===id?'#80b5ff':color;ctx.fill(path)
   if(layer.id>=0&&!mini){ctx.lineWidth=Math.min(2,1.3/s);ctx.strokeStyle=layer.id===id?'#2664dd':'#839bb2';ctx.stroke(path)}
  }
 }
 ctx.restore()
}
const streetNames=[
 [2777,2553,'福科路',-.07],[3830,-113,'廣福陸橋',-.04],[4305,47,'科湳愛琴橋',.81],[4944,563,'中科路',.56],[5300,1166,'經貿路一段',1.14],[3597,2681,'黎明路三段',1.28],[5060,763,'月牙灣',-.35],[4812,1112,'中央公園',1.2],
 [51,3280,'約農路',-1.46],[420,3408,'力行路',-.14],[-259,3663,'文理大道',-.02],[1640,2160,'西屯路三段',.14],
 [310,1793,'國祥街',-1.455],[256,1740,'國安二路',.045],[777,-236,'科雅路',-1.55],[643,-318,'科雅一路',.059],
 [91,1520,'東大路一段',-1.52],[84,2280,'東大路一段',-1.56],[440,654,'科園路'],[423,1892,'國安一路',.125],[860,1941,'國安一路',.102],[852,2494,'福順路',-.225],[1069,2019,'福林路',1.42],[753,2059,'西屯路三段',.13],
 [740,2433,'福科路',-.215],[750,2565,'福順路',-.215],[1470,2592,'福順路',.155],[469,2886,'臺灣大道四段',-.57],[1430,2771,'臺灣大道四段',.18],
 [1136,2342,'福科路526巷',-1.52],[1074,2225,'福林路',-1.49],[1450,-69,'中科路',-.05],[568,1832,'玉門路',-1.49],[734,1807,'國安二路',.06],[472,3110,'東海南路',-1.55]
]

export function drawMap(ctx,w,h,cx,cz,s,id,mini=false,cam=null){
 ctx.save();ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h)
 ctx.fillStyle='#e3eddc';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h/2);ctx.scale(s,s);ctx.translate(-cx,-cz)
 const rect=(x,z,b,d,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,z,b,d,r);ctx.fill()}
 const path=(p,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(p))}
 rect(-606,-153,494,658,'#eff0ee',20);rect(163,-621,322,506,'#efefeb',12);rect(169,-10,533,632,'#efefeb',12)
 rect(-2,-7,51,157,'#f6f3ed',5)
 rect(-57,-733,105,667,'#c3e1bf',10)
 rect(94,-750,65,1370,'#b6dbb4',8);rect(-102,41,47,252,'#bfdfb8',5)
 rect(49,-17,7,161,'#9acedf')
 if(!mini){
  let seed=36
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const grove=(x,z,b,h,n)=>{for(let i=0;i<n;i++){
   const xx=x+b*rng(),zz=z+h*rng(),r=3+5*rng()
   if(Math.abs(xx-cx)*s>w/2+14||Math.abs(zz-cz)*s>ctx.canvas.height/2+14)continue
   rect(xx,zz,r*2,r*2,rng()>.5?'#b2d4ac':'#c2e0bf',r)
  }}
  grove(100,-810,45,745,420);grove(100,-9,45,627,420);grove(-102,48,30,230,85);grove(-350,-750,315,530,315);grove(-630,-700,240,460,152)
 }
 let roads=[['M75 -1740 V-630',27],['M693 -45 H766',22],['M-630 -162 H-276 C-149 -150 -178 -12 -115 -12 Q-50 -12 -50 36 V257 Q-50 299 -7 299 H75',14],['M526 -1600 V-44 M75 -638 H526',20],['M707 -44 V653 M-88 299 V1600 M-630 538 H-88',16]]
 for(let [d,t] of roads)path(d,'#c6d2cc',t+2)
 for(let [d,t] of roads)path(d,'#fff',t)
 path(roads[0][0],'#f8dc95',5);path(roads[1][0],'#f8dc95',4)
 footprints.forEach((areas,j)=>{
  const selected=j===id
  for(let [x,z,b,d] of areas){
   rect(x+2,z+3,b,d,'#afbdc6',4)
   rect(x,z,b,d,selected?'#91b9fc':'#c5d0db',4)
   rect(x+1.6,z+1.6,b-3.2,d-3.2,selected?'#b5d4ff':'#d9e1e8',3)
   if(b>130)for(let k=0;k<4;k++)rect(x+10+k*b*.235,z+9,b*.174,d-18,selected?'#a4c7ff':'#cdd8e2',2)
  }
 })
 path('M-182 67 V42 C-182 -12 -264 30 -264 -35 V-50 Q-264 -77 -293 -77 H-312',id===2?'#86b3fa':'#c0cfdb',24)
 path('M319 -143 H416 Q449 -143 449 -176 V-291',id===3?'#86b3fa':'#c0cfdb',21)
 district(ctx,id,mini,s)
 if(!mini){
  // Campus overlays retain the same orientation and scale as the 3D tracks.
  for(const [x,z,a,r,l,c] of [[895.5,2130.1,.053,26.54,28,'#d48366'],[134.2,1787,.099,21.31,59,'#619980'],[713,1424,.218,23.57,52.83,'#ce715e']]){
   ctx.save();ctx.translate(x,z);ctx.rotate(a)
   for(let i=0;i<=4;i++){const u=r-i*1.45;rect(-u,-u-l/2,u*2,u*2+l,i===4?'#97c87a':c,u)
    if(i&&s>.92){ctx.strokeStyle='#ffffffa0';ctx.lineWidth=.35;ctx.stroke()}}
   ctx.restore()
  }
  for(const [x,z,a,n,c,gap] of [[967.3,2113.7,.048,3,'#77ac94',16.03],[200.24,1799,.109,2,'#639fc5',18.9]]){
   ctx.save();ctx.translate(x,z);ctx.rotate(a)
   for(let j=0;j<n;j++){
    let u=(j-(n-1)/2)*gap
    rect(u-7.5,-14,15,28,c);ctx.strokeStyle='#fff';ctx.lineWidth=.32;ctx.stroke()
    rect(u-7.5,-.19,15,.38,'#ffffff');ctx.beginPath();ctx.arc(u,0,1.8,0,Math.PI*2);ctx.stroke()
   }ctx.restore()
  }
  if(s>1.25){
   for(const l of [[1022,2117,'力行館'],[966,2159,'慎思樓'],[1007,2193,'行政樓',-1.049],[973,2219,'弘道樓',-.314],[896,2203,'生態池'],[895,2130,'操場'],[135,1787,'跑道'],[202,1799,'球場'],[268,1802,'教學樓',-1.46],[713,1423,'田徑場'],[771,1508,'教學樓',.217],[700,-251,'北棟'],[679,-179,'南棟'],[771,-83,'紅環']])label(...l)
  }
  function label(x,z,str,a=0){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(1/s,1/s);ctx.font='600 13px Arial, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='white';ctx.strokeText(str,0,4);ctx.fillStyle='#667581';ctx.fillText(str,0,4);ctx.restore()}
  if(s>.32)for(let q of streetNames)label(...q)
  if(s>.32)for(let z=-660;z<=720;z+=Math.max(160,330/s))label(75,z,'東 大 路',-Math.PI/2)
  if(s>.32){label(320,-44,'中 科 路');label(-50,180,'新 科 路',-Math.PI/2);label(526,-388,'科 雅 六 路',-Math.PI/2)}
 }else{
  points.forEach((p,j)=>{ctx.beginPath();ctx.arc(p.x,p.z,(j===id?4:2.3)/s,0,7);ctx.fillStyle=j===id?'#1345d5':'#718bb0';ctx.fill()})
  ctx.translate(cam.x,cam.z);ctx.rotate(-cam.a);ctx.scale(1/s,1/s)
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,36,-2.15,-1);ctx.closePath();ctx.fillStyle='#2563ef45';ctx.fill()
  path('M0 -9 L7 7 L0 4 L-7 7Z','#fff',3);ctx.fillStyle='#1958ed';ctx.fill(new Path2D('M0 -9 L7 7 L0 4 L-7 7Z'))
 }
 ctx.restore()
}
