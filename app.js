import {ground,relief,loadGround,slopeScene} from './terrain.js?v=15'
import {sim} from './traffic.js?v=15'
import {icon} from './icons.js?v=9'
import {points,footprints,drawMap,loadDistrict,locate,clearance} from './atlas.js?v=15'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f,lerpAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const world=$('#world'),plan=$('#plan'),map=plan.getContext('2d'),mini=$('#mini').getContext('2d'),panel=$('#panel'),pad=$('#stick')
const phone=()=>innerWidth<751&&innerHeight>530

const slugs=['giant','museum','15b','15a','auo','corning','msquare','he','yue','carrefour','hospital',"guoan", "cloud", "fuke", "thu-primary", "thu-junior", "park", "zhongke", "traffic","pxmart","guoan-es","guoan-park2","ritz","ctsp-admin","thu", "thu-farm", "thu-horse", "luce", "xitun3", "guoan2","guoan1","rulai","dubai","hyatt","blueocean","tianhan","xitun-shops","yumen-parking","fushun","guankuo","leader","noble","yongfu","fuke-north","fuke-south","fuke-east","fulin-park","fuke-lanes","shuitou","garden","park-estate","village","yongfu-cross","fuan-bridge"]
const query=new URLSearchParams(location.search)
let mode='orbit',selected=Math.max(0,slugs.indexOf(query.get('place'))),showPins=query.get('pins')!=='0',view,ready=false,flight,seenMinimap=0
let path=null,touring=false,elapsed=0,time=0,t0=0,dirty=true,alertId,zoom=1,px=0,pz=0,cam={},keys={},joy=[0,0],touches=new Map(),moved=false
const cameras={"5": [[901, 991, 17, 1.62, 0.074, 315, 0], [909, 993, 10, 1.67, 0.12, 96, 0], [912, 991.5, 5.4, 1.985, -0.075, 31, 54], [891, 979, 22, 1.04, 0.51, 395, 0]], "7": [[1022, 2496, 26, 0.288, -0.088, 104, 44], [1025, 2496, 27, 0.36, -0.582, 46.55, 77], [1022, 2507, 3.28, -0.12, 0.035, 15, 44], [1022, 2486, 26, 3.11, 0.2, 99, 44], [1006, 2487, 26, -0.954, 0.09, 94, 47], [1036, 2488, 26, 1.413, 0.107, 94, 48]], "8": [[1100, 2339, 23, -0.32, -0.29, 44, 70], [1102, 2338, 20, 0.12, -0.48, 34, 81], [1101, 2339, 7, -0.55, -0.13, 24, 51], [1119, 2315, 3.01, 1.54, 0.029, 20.36, 51]], "0": [[20, 22, 33, 1.5, 0.15, 180, 39], [20, 25, 37, 0.015, -0.102, 303, 16.6], [20, 21, 56, 0.9, 0.11, 76, 38], [22, 66, 24, 1.24, 0.58, 239, 41], [30, 35, 8, 1.08991, 0.15298, 52.498, 37.299], [32, 22, 6, 2.0032, -0.06973, 28.705, 34.297]], "1": [[24, 111, 10, 0.01, -0.04, 98, 23], [20, 31, 37, 0.021, -0.099, 314, 16.3], [29, 131, 16, 0.2, 0.02, 35, 26], [22, 108, 11, 1.81, 0.89, 100, 39], [41.5, 87.3, 3.6, -2.50824, 0.57114, 21.088, 42.883], [26, 89, 6, 2.39617, 0.55626, 20.833, 42.185]], "6": [[617, 1883, 10, -0.13, 0.1, 41, 52], [617, 1888, 7, -0.13, -0.14, 24, 58], [617, 1866, 6, 0.05, 0.12, 17, 67], [626, 1871, 8, 0.66, 0.7, 155, 44]], "11": [[839, 1907, 21, -0.14, 0.17, 43, 71], [829, 1918, 12, -0.12, -0.26, 24, 65], [875, 1906, 19, 1.04, 0.13, 81, 50], [844, 1879, 16, -2.65, 0.72, 215, 46]], "12": [[482, 1963, 39, 1.52, 0.63, 165, 49], [524, 1964, 28, 1.47, -0.54, 49, 73], [534, 1965, 5, 1.48, 0.06, 29, 46], [477, 1961, 33, 2.48, 0.62, 232, 45]], "13": [[960, 2169, 5, 0.1, 1.204, 222, 48], [1007, 2192, 9, 1.03, 0.138, 48, 46], [995, 2117, 7, -1.43, 0.087, 38, 48], [897, 2132, 1, 0.34, 0.795, 102, 55], [969, 2180, 7, 0.47, 0.16, 22, 70], [1052, 2148, 2.4, 1.46, 0.045, 31, 47]], "14": [[500, 3131, 3, 1.5, 1.13, 277, 48], [503, 3111, 5, -2.73, 0.08, 18, 65], [505, 3189, 9, 1.96, 0.4, 80, 52], [491, 3039, 1, 1.32, 0.61, 71, 50]], "15": [[343, 3152, 4, 1.31, 1.07, 290, 48], [302, 3172, 7, 1.22, 0.71, 68, 51], [380, 3120, 9, 2.87, 0.41, 109, 48], [290, 3262, 2, -1.55, 0.64, 113, 47]], "16": [[1287, 168, 1, 1.3, 0.91, 343, 47], [1298, 151, 1, 0.53, 0.35, 68, 54], [1284, 263, 1, 0.65, 0.89, 129, 52], [1073, 609, 1, -2.78, 0.82, 442, 49]], "17": [[75, -40, 1, 0.32, 1.04, 123, 45], [85, -40, 2, 1.57, 0.11, 86, 42], [75, -31, 2, 0.002, 0.12, 72, 52], [75, -40, 1, 0, 1.48, 180, 46]], "18": [[575, 1768, 2, 0.16, 0.85, 96, 47], [575, 1768, 3, 1.25, 0.12, 62, 47], [563, 1910, 2, 0.05, 0.84, 86, 47], [571, 1840, 2, 1.54, 1.31, 192, 48]], "9": [[1169, 2675, 12, 0.148, 0.042, 66, 44], [1176, 2673, 11.6, 0.555, -0.189, 56, 50], [1184, 2676, 5, -0.126, -0.097, 24, 47], [1178, 2617, 10, 0.57, 0.66, 173, 49], [1159, 2678, 11, -0.167, 0.02, 43, 42], [1208, 2624, 10, 1.154, 0.356, 105, 51]], "19": [[1007, 2358, 4, 0.215, 0.123, 61, 44], [1018, 2357, 4, 0.61, 0.064, 41, 49], [1021.65, 2363.7, 4, 0.23, 0.01, 21, 49], [1007, 2328, 4, 2.99, 0.93, 114, 48]], "20": [[202, 1792, 4, -0.08, 1.17, 224, 47], [301, 1813, 2.54, 1.51, 0.076, 22, 61], [202, 1798, 2, 0.1, 0.71, 54, 55], [134, 1786, 0.6, 0.15, 0.87, 121, 51], [239, 1805, 6, -1.39, 0.12, 32, 61], [165, 1790, 3, -1.709, 0.06, 30, 52]], "21": [[642, 2015, 2, 0.026, 0.54, 44, 44], [641.7, 2023, 1.62, -0.28, 0.036, 11, 52], [641.75, 2012.32, 1.76, 1.51, 0.037, 6, 72], [642, 2015, 1, -0.1, 1.507, 47, 42]], "22": [[714, 1436, 3, 0.54, 1.16, 371, 48], [733, 1548, 3, -0.55, 0.09, 39, 49], [765, 1526, 9, -0.16, 0.055, 53, 47], [714, 1424, 1, -0.91, 0.7, 120, 49], [655, 1396, 1.5, 2.93, 0.236, 72, 53], [766, 1518, 9, 0.32, 0.76, 142, 46]], "23": [[687, -206, 23, 1.122, 0.246, 193, 45], [702, -201, 6.4, 1.21, 0.06, 50, 48], [686, -86, 2.35, -0.08, 0.052, 26, 45], [686, -191, 7, 0.51, 0.823, 280, 49], [698, -142, 13, 0.38, 0.361, 98, 50], [771, -83, 7, 0.899, 0.022, 34, 47]], "24": [[36, 3186, 3, -2.83, 0.125, 43, 44], [25.4, 3193, 2.7, -2.52, 0.105, 25, 43], [-616, 3452, 2.3, 3.08, 0.13, 20, 49], [170, 3330, 18, 0.12, 1.21, 1125, 55], [982, 2727, 2.8, 3.04, 0.127, 33, 51], [46, 3301, 4, -0.16, 0.08, 39, 57]], "25": [[731, 3330, 3, 0.42, 0.84, 163, 51], [692, 3325, 2.26, -0.18, 0.095, 37, 49], [397, 3420, 3.1, -2.78, 0.112, 24, 52], [1011, 3541, 4, 0.76, 0.51, 172, 51], [684, 3347, 1.28, 1.94, 0.139, 10, 44], [755, 3315, 4, 2.17, 0.38, 47, 46]], "26": [[673, 3231, 1, 0.22, 0.63, 103, 46], [648, 3235, 1.85, -0.61, 0.13, 23, 49], [717, 3232, 2.8, 0.23, 0.15, 34, 46], [665, 3140, 1.5, 0.93, 0.49, 121, 52], [655, 3234, 1.3, 0.53, 0.15, 16, 49], [668, 3259, 2, 1.704, 0.08, 31, 56]], "27": [[-40, 3622, 8, 1.02, 0.21, 50, 49], [-40, 3622, 8, 0.17, 0.11, 52, 47], [-31, 3621, 14, 1.92, 0.044, 28, 50], [-268, 3660, 4, 1.6, 0.28, 128, 53], [-361, 3662, 8, 0.79, 0.39, 45, 55], [-336, 3630, 10, 2.53, 0.98, 346, 52]], "28": [[552, 2029, 3, 0.82, 0.65, 128, 55], [738, 2048, 3.3, -1.679, 0.075, 45, 61], [1071, 2085, 2.5, 2.41, 0.71, 121, 48], [79, 1974, 3, 0.75, 0.62, 120, 48], [1296, 2110, 4.5, 1.407, 0.076, 39, 59], [1672, 2164, 4, -1.714, 0.23, 118, 52]], "29": [[575, 1768, 4, 2.5, 0.64, 132, 51], [690, 1804, 3.1, -1.713, 0.067, 41, 56], [224, 1741, 5, 1.36, 0.32, 94, 51], [1097, 1867, 3, 0.74, 0.62, 117, 50], [430, 1725, 4, -1.87, 0.124, 48, 57], [830, 1805, 6, 2.12, 0.27, 119, 53]],"30":[[812.9,1995.14,26,-0.3418,0.62,525,46],[722.26,1947.68,21,2.2982,-0.39,37,64],[793.2,2040.37,7.75,0.8882,0.09,39,50],[806.85,1985.48,30,2.9282,0.57,505,44],[640.94,1956.46,32,-2.4218,0.41,212,49],[786.18,2246.73,18,-0.2018,1.19,721,54]],"31":[[606.73,1946.93,34,2.9382,0.66,148,51],[592.54,1928.39,19,-2.6618,-0.38,34,63],[610.35,1931.22,4,3.0398,0.03,14,49],[812.9,1995.14,26,-0.3418,0.62,525,46],[608.13,1943.05,21,-0.0018,0.82,103,49],[606.73,1946.93,34,0.0282,0.76,176.12,50]],"32":[[725.48,1975.15,37,2.9382,0.66,174,51],[737.28,1948.21,18,2.4682,-0.36,31,61],[728.33,1947.3,6.44,2.9182,0.04,17,46],[812.9,1995.14,26,-0.3418,0.62,525,46],[725.28,1977.14,8,0.0082,1.52,100,39],[725.48,1975.15,37,0.0282,0.76,207.06,50]],"33":[[801.09,1982.88,35,2.9382,0.66,169,51],[791.89,1954.8,17,-2.4918,-0.36,32,60],[803.83,1956.02,4,3.0398,0.04,14,49],[812.9,1995.14,26,-0.3418,0.62,525,46],[802.08,1982.98,6,-0.0018,1.54,102,41],[805.63,1997.42,31,0.3582,0.29,125,45]],"34":[[878.78,1989.81,26,2.9082,0.77,138,50],[904.41,1965.29,13,2.6382,-0.22,28,57],[883.52,1963.16,4,3.0398,0.05,15,49],[812.9,1995.14,26,-0.3418,0.62,525,46],[901.56,1993.15,7,0.0182,1.54,90,46],[896.79,1990.65,25,0.0282,0.76,191.59,50]],"35":[[1029.71,1998.2,32,1.9482,0.38,154,48],[1056.39,1992.89,16,1.8782,-0.35,34,64],[1056.34,1993.38,4,1.4682,0.05,6,49],[812.9,1995.14,26,-0.3418,0.62,525,46],[1041.35,2002.41,32,1.4182,0.32,111,53],[1042.34,2002.51,37,0.0282,0.76,179.69,50]],"36":[[817.48,2038.83,12,0.4882,0.28,106,51],[793.2,2040.37,7.75,0.8882,0.09,39,50],[686.06,2026.41,4,0.0182,0.05,16,52],[812.9,1995.14,26,-0.3418,0.62,525,46],[609.18,2011.52,11,0.3182,0.38,85,49],[837.07,2043.85,12,-0.8418,0.21,63,47]],"37":[[721.62,2101.41,3,-0.2218,0.93,246,49],[718.74,2100.11,2,-0.2718,0.2,29,49],[765.29,2106.88,3,0.1682,0.54,27,49],[786.18,2246.73,18,-0.2018,1.19,721,54]],"38":[[780.26,2503.72,6,0.2888,0.76,163,49],[750.2,2516.23,6,1.4788,0.42,46,49],[815.38,2505.48,5,0.3288,0.26,27,49],[831.79,2321.76,4,0.3082,0.92,460,50],[902.92,2494.09,2,-0.7912,0.41,88,49],[756.72,2503.6,5,3.4188,0.79,117,49]],"39":[[667.7,1960.2,23,2.9782,0.66,122,50],[671.62,1941.5,21,-2.4918,-0.24,40,61],[669.63,1941.3,4.9,3.0398,0.035,15,53],[806.85,1985.48,30,2.9282,0.57,505,44],[667.7,1960.2,13,0.0182,1.43,92,49],[666.68,1970.15,23,0.1182,0.64,121,49]],"40":[[944.26,1988.46,23,2.9782,0.66,122,50],[937.14,1969.64,15,2.5282,-0.44,26,72],[946.19,1969.56,4.9,3.0398,0.035,15,53],[806.85,1985.48,30,2.9282,0.57,505,44],[944.26,1988.46,13,0.0182,1.43,92,49],[943.24,1998.41,23,0.1182,0.64,121,49]],"41":[[991.02,1993.24,23,2.9782,0.66,122,50],[990.96,1974.14,15,2.4482,-0.495,25,73],[992.95,1974.34,4.9,3.0398,0.035,15,53],[806.85,1985.48,30,2.9282,0.57,505,44],[991.02,1993.24,13,0.0182,1.43,92,49],[990.0,2003.19,23,0.1182,0.64,121,49]],"42":[[704.18,2419.67,10,-0.2712,0.58,85,49],[685.24,2426.75,12,-0.0712,0.16,34,54],[715.41,2424.45,12,0.5388,0.24,35,54],[817.95,2421.11,5,-1.0412,0.41,157,49],[684.32,2432.06,5,0.4588,0.017,14,52],[712.98,2417.8,9,0.2088,1.35,110,49]],"43":[[825.07,2392.01,5,-0.2412,0.52,91,49],[840.42,2396.93,6.48,0.9688,0.13,25,46],[837.7,2398.53,4.22,0.4488,0.07,12,58],[817.95,2421.11,5,-1.0412,0.41,157,49],[826.46,2393.76,5,0.2288,1.45,98,49],[825.4,2369.45,5,2.8288,0.52,66,49]],"44":[[689.67,2471.81,5,4.0088,0.49,89,49],[672.77,2469.25,7.32,3.9188,0.128,27,46],[670.61,2468.69,4.5,3.5888,-0.035,13,59],[817.95,2421.11,5,-1.0412,0.41,157,49],[806.03,2442.04,6,2.7988,0.17,28,49],[745.77,2437.43,7,1.4788,0.46,139,49]],"45":[[946.62,2386.7,3,-0.8912,0.46,65,49],[949.84,2377.84,4.2,-0.3112,0.17,24,55],[891.91,2422.82,3,3.5188,0.02,19,54],[817.95,2421.11,5,-1.0412,0.41,157,49],[1018.11,2396.08,5,3.9088,0.28,41,49],[963.92,2391.21,4,1.6688,0.52,150,49]],"46":[[1217.01,2486.77,1.15,0.4882,0.97,46,50],[1220.99,2487.18,1.72,1.0382,0.145,14,46],[1203.29,2483.36,1.25,1.1182,0.31,12,49],[1128.09,2471.66,5,1.3682,0.86,212,49],[1238.39,2493.98,1.4,1.5182,0.06,13,49],[1215.92,2487.67,1,-0.1018,1.51,58,49]],"47":[[791.62,2330.61,5,0.7388,0.68,181,49],[802.67,2353.82,6,1.5088,0.52,52,49],[810.5,2352.16,5,0.2988,0.18,12,58],[831.79,2321.76,4,0.3082,0.92,460,50],[716.82,2358.72,5,0.6088,0.69,93,49],[894.45,2319.04,4,0.0088,0.82,113,49]],"48":[[762.34,2273.44,1,0.8482,0.65,173,45],[765.53,2271.76,2,1.1182,0.49,48,49],[708.6,2278.0,2,-0.6418,0.7,32,49],[831.79,2321.76,4,0.3082,0.92,460,50],[642.19,2298.36,4,-0.9918,0.5,93,49],[877.61,2257.08,5,-0.7218,0.71,110,49]],"49":[[1915.11,2540.36,36,2.29889,-0.03026253220752815,66.098,77],[1925.62,2524.79,11,2.24086,-0.05429921415562516,36.851,54],[1890.58,2522.39,5,-3.15984,-0.1342999047883572,22.405,54],[1939.54,2591.71,31,0.13622,0.85,179,48],[1918.67,2621.87,28,-0.50378,0.12,115,49],[1953.06,2537.13,18,2.88294,-0.3043,40.05,64]],"50":[[1987.25,2551.54,42,-2.76515,-0.07423385411651666,67.417,83],[1981.12,2532.37,11,-2.52958,-0.05539197515486168,36.125,54],[1963.02,2531.59,4,-2.68982,-0.08203469969196249,15.865,54],[1939.54,2591.71,31,0.13622,0.85,179,48],[1953.06,2537.13,18,2.88294,-0.3043,40.05,64],[1974.08,2636.53,38,0.47502,-0.07338941909042784,68.191,71]],"51":[[1790.83,2454.31,40,-1.36235,-0.268934515175689,105.38,59],[1776.45,2462.2,15,-1.1811,-0.1764610558864623,56.965,54],[1753.87,2457.69,9,-0.82342,-0.193557496429982,31.193,54],[1894.97,2533.19,31,-0.90786,0.57916,350.801,46],[1822.08,2455.1,51,-0.30953,0.20917006587223308,125.212,49],[1953.06,2537.13,18,2.88294,-0.3043,40.05,64]],"52":[[1738.8,2476.6,12,-2.34483,0.20998,52.773,62],[1715.44,2490.18,5,2.20242,-0.06724197485696884,29.766,48],[1749.88,2496.53,7,-2.48434,-0.14399631076046365,27.875,54],[1894.97,2533.19,31,-0.90786,0.57916,350.801,46],[1790.83,2454.31,40,-1.36235,-0.268934515175689,105.38,59],[1772.52,2507.13,19,-2.4332,-0.09014273655523873,55.543,61]],"53":[[2033.13,2523.23,5,-2.0382,0.25164,40.162,48],[2041.04,2524.46,5,-1.93863,-0.11840415607731286,23.703,54],[2013.81,2530.36,3.5,2.07272,-0.07909703240577093,16.453,54],[2033.44,2521.26,5,1.09527,1.2430310580383503,98.229,54],[2009.97,2496.37,7,0.55179,-0.08438173533090448,35.595,54],[1987.25,2551.54,42,-2.76515,-0.07423385411651666,67.417,83]]}
const names={"0": ["東面", "合景", "折板", "全區", "帷幕", "大廳"], "1": ["南側", "總部合景", "點陣標誌", "天窗", "外梯", "連廊"], "7": ["正面", "仰視", "入口", "背面", "西側", "東側"], "6": ["商場正面", "紅色 M²", "中庭", "街區"], "8": ["福順路側", "街道仰視", "二樓露台", "巷側入口"], "11": ["正面", "綠色外梯", "街角", "後期工程"], "12": ["玉門路側", "街道仰視", "門廳", "棟距"], "13": ["全校", "行政樓", "力行館", "操場", "中庭", "校門"], "14": ["全校", "內操場", "行政樓", "外操場"], "15": ["全校", "國中部", "綜合大樓", "球場"], "16": ["公園北段", "池畔", "棒球場", "自行車道"], "17": ["丁字路口", "中科路", "東大路", "俯視"], "18": ["國安二路", "停止線", "國安一路", "雙路口"], "9": ["正面", "街角", "入口", "全區", "鋼架", "東側"], "19": ["福科路", "轉角", "入口", "停車場"], "20": ["全校", "國祥街", "雙球場", "操場", "穿堂", "司令台"], "21": ["全景", "公園入口", "林下", "俯視"], "22": ["全校", "校門", "教學樓", "田徑場", "草坪", "屋頂"], "23": ["雙塔", "正門", "局名牌", "全區", "綠屋頂", "紅環"], "24": ["正門", "校名牆", "側門", "全校", "第二校門", "約農路"], "25": ["牛舍群", "牛棚", "乳品小棧", "放牧場", "牛群", "欄舍"], "26": ["全景", "白欄", "馬房", "東海湖", "障礙", "力行路"], "27": ["教堂", "草坪", "十字架", "文理大道", "鐘塔", "教學區"], "28": ["玉門路", "街景", "福林路", "東大路", "沿街商店", "東段"], "29": ["玉門路", "街景", "國安國小", "福林路", "住宅區", "國安好宅"],"30":["街廓","國安一路","橘磚街屋","北側","玉門路","南側"],"31":["全景","街景","基座","街廓","中庭","南側"],"32":["全景","街景","基座","街廓","中庭","南側"],"33":["全景","街景","基座","街廓","中庭","南側"],"34":["全景","街景","基座","街廓","中庭","南側"],"35":["全景","街景","基座","街廓","福林路","南側"],"36":["店街","騎樓","郵局","全區","公園旁","立面"],"37":["鳥瞰","車道","棚架","周邊"],"38":["全景","內街","車庫","街廓","竹林","北望"],"39":["全景","街景","基座","街廓","俯瞰","南側"],"40":["全景","街景","基座","街廓","俯瞰","南側"],"41":["全景","街景","基座","街廓","俯瞰","南側"],"42":["街廓","教會","診所","福科路","拱門","俯瞰"],"43":["北側","街景","門前","街廓","俯瞰","後巷"],"44":["店屋","街景","騎樓","街廓","透天","西望"],"45":["東段","北側","南側","街廓","轉角","西望"],"46":["全園","滑梯","遊戲區","街廓","東口","俯瞰"],"47":["透天","內巷","車庫","街廓","西側","東側"],"48":["林帶","溪溝","樹蔭","街廓","玉門路","校側"],"49":["北棟","沿街","階梯","庭園","背面","巷口"],"50":["北棟","店面","外梯","庭園","巷口","南棟"],"51":["街角","商場","入口","街廓","雙塔","莊園"],"52":["路口","店招","騎樓","街廓","商場","住宅"],"53":["天橋","橋下","階梯","街廓","街屋","莊園"]}
const presets=['front','street','door','district','west','east']
function shotName(i,k){
 if(k>=4&&i<2)return [['facade','lobby'],['stairs','walk']][i][k-4]
 return presets[k]
}
let shot=Math.max(0,presets.findIndex((v,k)=>shotName(selected,k)===query.get('view')||v===query.get('view')))
if(!cameras[selected]?.[shot])shot=0
function spec(i,k){
 let [x,z,y,a,e,r,fov]=cameras[i][k]
 if(phone() && names[i] && (i!==7||k>=3)){
  if(i===13||i>=19){
   let wide=k===0||k===3
   fov=wide?81:85;r*=wide?1.29:1.24
   if(i>=30){
    // Portrait camera needs more horizontal room for the whole east–west block.
    if(k===3||i===30&&k===0||i===37&&k===0){r*=1.28;fov=90}
    if(k===1||k===2){r/=1.24;fov=78}
   }
   if(i===25&&k===2){r=17.8;fov=94;a=-3.05}
   if(i===24&&k===3){a=1.57;e=1.4;r=1430}
   if(i===21&&k===2){fov=93;r=5}
   if(i===13&&k===4){fov=95;r=18}
   if(i===20&&k===4)r=30
   if(i===23&&k===2)r=38
   if(i===13&&k===5){r=41;z=2150}
   if(i===19&&k===2)r=29
   if(i===20&&k===1){r=18;fov=104;z=1817.5}
   if(i===22&&k===0){r=404;a=.76;fov=90}
   if(i===13&&k===0)r=307
   if(i===20&&k===0)r=312
  }
  else if(i===0||i===1){if(i===1&&k===4){fov=77;r*=1.10;e-=.066}else if(k>=4){fov=(i===0?[66,69]:[71,74])[k-4];r*=i===0?1.07:1.15;e-=.054}else if(k===1){fov=21}else if(i===1&&k===0)fov=61;else fov*=1.8}
  else if(i===7&&k>=4){fov=77;r*=1.045}
  else if(i===9){r*=[1.38,1.25,1.18,1.49,1.26,1.42][k];fov=[89,88,84,85,85,90][k]}
  else if(i===12&&k===0){a=1.45;e=.39;r=127;fov=90}
  else if(i===14||i===15||i===16){if(k===0){a=0;e=1.32;r*=1.08;fov=79}else fov+=24}
  else if(i===6||i===11){fov=k===0?94:fov+23}
  else if(i===8){if(k===3){fov=76}else fov=k===2?76:106}
  else if(k===0||k===3){if(i===18&&k===3)a=0;fov=78;r*=1.31}
  else fov+=22
 }else if(phone()){
  if(k===0){fov=i===5?82:83;r*=i===5?1.58:1.02}
  if(k===1){if(i===5){fov=64;r*=1.29}else fov=107}
  if(k===2){r*=1.13;fov=66}
  if(k===3)r*=1.65
 }
 return {x,z,y,a,e,r,fov:fov||(innerWidth<innerHeight?54:44)}
}
function updateViews(){
 const enabled=!!cameras[selected]&&mode==='orbit'
 $('#shots').hidden=!enabled
 if(!enabled)return
 all('[data-shot]').forEach((el,k)=>{
  el.hidden=k>=cameras[selected].length;el.setAttribute('aria-pressed',k===shot)
  el.textContent=(names[selected]||['正立面',selected===5?'窗帶':'街道仰視','入口','街景'])[k]
 })
 const msg=$('#omitted')
 msg.hidden=shot!==0||selected!==7
 msg.textContent=selected===8?'立面檢視已暫隱對街國聚之幸':'立面檢視已暫隱福順路對街簡模'
}
all('[data-shot]').forEach((el,k)=>el.onclick=()=>{
 if(!cameras[selected]?.[k]||mode!=='orbit')return
 stop();cancelProjection();shot=k;updateViews()
 query.set('place',slugs[selected]);query.set('view',shotName(selected,k))
 history.replaceState(null,'','?'+query)
 o=spec(selected,k)
})
function standard(i){
 if(cameras[i])return spec(i,shot)
 let p=points[i],n=phone()
 return {x:p.x,y:p.y*(i===0?.39:.46),z:p.z+(i===0?10:0),a:p.a,e:n&&i===6?.6:p.e,r:p.r*(n?[1.27,1.27,1.71,1.71,1.71,2,1.10,1.55,1.73,1.95,1.85][i]:1)}
}
let o=standard(selected),overhead=null,mapReturn=null
const home=$('#home'), proof=$('#proof'), png=$('#png')
function syncProjection(){
 home.setAttribute('aria-pressed',!!overhead)
 home.setAttribute('aria-label',overhead?'還原視角':mode==='map'?'全區地圖':'垂直投影')
 home.title=overhead?'還原視角':mode==='map'?'全區地圖':'垂直投影 · 再按還原'
}
function cancelProjection(){
 overhead=null;syncProjection()
}
function state(){return {o:{...o},mode,flight:flight&&{...flight},selected,shot,px,pz,zoom}}
function restore(s){
 o=s.o;mode=s.mode;flight=s.flight;selected=s.selected;shot=s.shot;px=s.px;pz=s.pz;zoom=s.zoom
 query.set('place',slugs[selected]);query.set('view',shotName(selected,shot))
 syncMode();card();modeUI();syncProjection()
}
function syncMode(){
 if(mode==='map'||mode==='render')query.set('mode',mode)
 else query.delete('mode')
 history.replaceState(null,'','?'+query)
}
function pinsVisible(on){
 showPins=on;$('#tags').setAttribute('aria-pressed',on)
 $('#pins').hidden=!on;dirty=true
}
pinsVisible(showPins)

function orbitCam(){
 let {x,y,z,a,e,r,fov}=o
 if(overhead){
  const span=Math.max(6,2*r*Math.tan((fov||(innerWidth<innerHeight?54:44))*Math.PI/360))
  return {x,z,y:Math.max(480,r+250),a:0,e:Math.PI/2,span,facade:0}
 }
 const focus=selected===7&&(mode==='orbit'||mode==='render')&&cameras[selected]&&shot===0&&o.r<420
 if(y+r*Math.sin(e)<1.4)e=Math.asin(clamp((1.4-y)/r,-1,1))
 return {x:x+r*Math.sin(a)*Math.cos(e),z:z+r*Math.cos(a)*Math.cos(e),y:y+r*Math.sin(e),a,fov,facade:focus?selected:0,e:e+(phone()?(cameras[selected]?.066:selected<5?.045:.012):0)}
}
function say(msg){let t=$('#toast');clearTimeout(alertId);t.innerText=msg;t.classList.add('show');alertId=setTimeout(()=>t.classList.remove('show'),2800)}
function bounds(){px=clamp(px,-980,2330);pz=clamp(pz,-780,3890);zoom=clamp(zoom,Math.min(innerWidth/3450,innerHeight/5300),6)}
function resize(){
 let w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio)
 if(mode==='render'){view?.endQuality?.();resetProof()}
 plan.width=w*k;plan.height=h*k;view?.resize(w,h)
 if(ready&&!overhead&&mode==='orbit'&&cameras[selected]&&!path&&!touring){
  const base=spec(selected,shot)
  if(Math.abs(o.r-base.r)<.01&&Math.hypot(o.x-base.x,o.z-base.z)<1&&Math.abs(o.a-base.a)<.001&&Math.abs(o.e-base.e)<.001)o=base
 }
 bounds();dirty=true
}
addEventListener('resize',resize)
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const pins=points.map((p,i)=>{
 let el=document.createElement('button');el.className='pin';el.innerHTML=icon(p.icon)+(p.short||p.name)
 el.onclick=()=>choose(i);$('#pins').append(el);return el
})
function card(){
 updateViews()
 const p=points[selected]
 $('#category').textContent=selected>=24&&selected<=27?'東海大學 · '+p.kind:(selected<6||selected===16||selected===17||selected===23?'臺中園區':'西屯街區')+' · '+p.kind;$('#name').textContent=p.name;$('#description').textContent=p.copy
 $('#num').textContent=String(selected+1).padStart(2,'0')
 pins.forEach((el,i)=>el.classList.toggle('selected',selected===i))
}
function moveTo(dest,seconds=1.32){
 path={from:{...o},dest,sec:seconds,t:0,lift:Math.min(540,Math.hypot(o.x-dest.x,o.z-dest.z)*.27)}
}
function stop(){
 touring=false;path=null;$('#tour').innerHTML=icon('play')+'開始導覽';$('#progress').style.width='0%'
}
function setMode(next){
 if(!ready&&next!=='map'){say('此裝置目前使用 2D 地圖');return}
 if(next===mode)return
 if(mode==='fly'){clearTimeout(alertId);$('#toast').classList.remove('show')}
 if(mode==='render'){view.endQuality?.();resetProof()}
 if(next==='map')mapReturn={...state(),overhead}
 if(mode==='map'&&next==='orbit'&&mapReturn&&mapReturn.mode==='orbit'&&mapReturn.px===px&&mapReturn.pz===pz&&mapReturn.zoom===zoom&&mapReturn.selected===selected){
  const back=mapReturn;mapReturn=null;overhead=back.overhead;restore(back);return
 }
 if(next==='map'||next==='fly'||mode==='map')cancelProjection()
 stop();touches.clear();keys={};resetPad()
 if(next==='map'){
  let p=mode==='fly'?flight:o
  px=p.x;pz=p.z;zoom=Math.min(innerWidth,innerHeight)/(mode==='fly'?650:Math.max(o.r*1.6,selected<5?880:390));bounds()
  Object.assign(mapReturn,{px,pz,zoom})
 }else if(mode==='map'){
  if(Math.hypot(px-points[selected].x,pz-points[selected].z)<2&&zoom>.35)o=standard(selected)
  else{shot=3;o.fov=undefined;o.x=px;o.z=pz;o.r=clamp(Math.min(innerWidth,innerHeight)/zoom*1.07,85,9000);o.e=o.r>950?1.39:.83;o.y=17;o.a=0}
 }else if(mode==='fly'&&next==='render'){
  const r=35
  o={x:flight.x-r*Math.sin(flight.a)*Math.cos(flight.e),y:flight.y-r*Math.sin(flight.e),z:flight.z-r*Math.cos(flight.a)*Math.cos(flight.e),a:flight.a,e:flight.e-(phone()?(cameras[selected]?.066:selected<5?.045:.012):0),r,fov:flight.fov}
  o.y+=ground(flight.x,flight.z)-ground(o.x,o.z)
 }else if(mode==='fly'){
  shot=3;query.delete('view')
  let r=clamp((flight.y-16)/Math.max(.16,Math.sin(flight.e)),55,600)
  o={x:flight.x-r*Math.sin(flight.a)*Math.cos(flight.e),y:16,z:flight.z-r*Math.cos(flight.a)*Math.cos(flight.e),a:flight.a,e:clamp(flight.e,.19,1.31),r}
  o.x=clamp(o.x,-980,2330);o.z=clamp(o.z,-780,3890)
 }
 if(next==='fly'){
  flight=orbitCam()
  flight.facade=0;flight.fov=undefined
  if(cameras[selected]&&shot===0&&(selected===7||selected===8)){
   let p=spec(selected,1)
   flight={x:p.x+p.r*Math.sin(p.a)*Math.cos(p.e),z:p.z+p.r*Math.cos(p.a)*Math.cos(p.e),y:Math.max(2,p.y+p.r*Math.sin(p.e)),a:p.a,e:p.e,fov:p.fov,facade:0}
  }
  if(flight.y>410){flight={...flight,x:o.x,z:o.z,y:320,e:.95};flight.x=clamp(flight.x,-980,2330);flight.z=clamp(flight.z,-780,3890)}
  say(matchMedia('(pointer:coarse)').matches?'左側搖桿移動，右側升降，滑動畫面轉向':'WASD 移動 · Q / E 升降 · 拖曳轉向')
 }
 mode=next;syncProjection();modeUI()
 if(ready)syncMode()
}
function modeUI(){
 updateViews()
 document.body.className=mode
 proof.hidden=mode!=='render'
 world.hidden=mode==='map';plan.hidden=mode!=='map'
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode)})
 $('#hints').innerHTML=mode==='fly'?'W A S D　移動<hr>Q E　升降<hr>拖曳轉向<hr>Shift 加速':icon('mouse')+'滾輪縮放<hr>'+icon('move')+(mode==='map'?'拖曳平移':'拖曳旋轉<hr>右鍵平移')
 dirty=true
}
function choose(i,auto=false){
 cancelProjection();mapReturn=null
 if(!auto)stop()
 shot=0;query.delete('view')
 selected=(i+points.length)%points.length;card()
 if(!auto){query.set('place',slugs[selected]);syncMode()}
 const p=points[selected]
 if(mode==='map'){px=p.x;pz=p.z;zoom=clamp(Math.min(innerWidth,innerHeight)/[245,245,750,750,750,690,182,230,230,288,495,316,314,349,430,469,576,265,390,144,322,82,510,351,405,430,226,180,377,378,575,109,128,135,196,113,306,330,385,105,121,116,126,128,192,180,86,275,355,262,240,181,195,144][selected],.28,6);dirty=true}
 else{if(mode==='fly')setMode('orbit');moveTo(standard(selected),auto?2.7:1.4)}
}
function startTour(){
 if(touring){stop();return}
 if(!ready){say('3D 場景尚未載入');return}
 if(mode!=='orbit')setMode('orbit')
 touring=true;elapsed=0;choose(selected,true)
 $('#tour').innerHTML=icon('pause')+'暫停導覽'
}
$('#tour').onclick=startTour
$('#prev').onclick=()=>choose(selected-1);$('#next').onclick=()=>choose(selected+1)
$('#brand').onclick=()=>{setMode(ready?'orbit':'map');choose(0)}
all('[data-mode]').forEach(el=>el.onclick=()=>setMode(el.dataset.mode))
$('#exit').onclick=()=>setMode('orbit')
$('#expand').onclick=()=>setMode('map')
home.onclick=()=>{
 stop()
 if(overhead){
  const back=overhead
  if(mode==='render'&&back.mode==='orbit')back.mode='render'
  if(mode==='orbit'&&back.mode==='render')back.mode='orbit'
  if(mode==='render'&&back.mode!=='render'){view.endQuality?.();resetProof()}
  overhead=null;restore(back);return
 }
 const back=state()
 if(mode==='map'){
  px=690;pz=1370;zoom=Math.min(innerWidth/3480,Math.max(170,innerHeight-(phone()?390:180))/5200)
  pz+=phone()?30/zoom:0;dirty=true
 }else{
  if(mode==='fly'){
   setMode('orbit');o={x:back.flight.x,z:back.flight.z,y:5,e:Math.PI/2,a:0,r:Math.max(210,back.flight.y*1.5)}
  }
  o={...o,r:Math.max(o.r,110)}
 }
 overhead=back;syncProjection()
}
$('#compass').onclick=()=>{stop();if(mode==='fly')flight.a=0;else if(!overhead)moveTo({...o,a:0},.65)}
$('#tags').onclick=()=>{
 pinsVisible(!showPins);query.set('pins',showPins?'1':'0');syncMode()
}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}
 catch{say('目前瀏覽器不支援全螢幕，可加入主畫面開啟')}
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#places').onclick=()=>{
 $('#modal').innerHTML='<h2>中科與西屯 · 54 站</h2>'+points.map((p,i)=>'<button data-index="'+i+'" class="'+(i===selected?'current':'')+'">'+icon(p.icon)+'<span>'+p.name+'<small>'+p.kind+'</small></span>'+icon('right')+'</button>').join('')
 all('[data-index]').forEach(b=>b.onclick=()=>{panel.close();choose(+b.dataset.index)})
 panel.showModal();panel.scrollTop=0;panel.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
// Direct comparison links, with no remote imagery embedded in the model.
const references={
 30:[0,'24.19055,120.6132'],31:[22626,'24.19186,120.61143',148,25],
 32:[30757,'24.1910051,120.6128875',156,19],33:[22629,'24.19097,120.61359',156,29],
 34:[30759,'台中市西屯區國安一路55號'],35:[22703,'台中市西屯區富宇天瀚'],
 36:[0,'24.1896865,120.6142533',338,15],39:[38622,'24.19153,120.61203',156,23],
 40:[22628,'台中市西屯區國安一路51號'],41:[22627,'24.19044,120.61499',156,20],
 38:[0,'24.1858469,120.6124826',5,0],
 42:[0,'24.1871039,120.6106951',28,22],43:[2779672,'24.1869329,120.6126669',345,12],
 44:[22740,'24.1871039,120.6106951',192,13],45:[0,'24.1868517,120.6135539',345,9],
 46:[0,'24.1851552,120.6160152',275,0],47:[2776857,'24.1874479,120.6125233',188,8],
 48:[0,'24.188258,120.612291'],
 49:[5970489,'24.1832737,120.6220882',225,28],50:[3516234,'24.1830323,120.6226203',143,23],
 51:[0,'24.1840287,120.6206421',52,20],52:[0,'24.1840287,120.6206421',232,7],
 53:[0,'24.1827535,120.6232168',141,8]
}
function comparison(i){
 if(!references[i])return ''
 const [id,pos,heading,pitch]=references[i]
 const map='https://www.google.com/maps/'+(heading?'@?api=1&map_action=pano&viewpoint='+pos+'&heading='+heading+'&pitch='+pitch+'&fov=86':i===30||i===48?'@'+pos+',18z':'search/?api=1&query='+encodeURIComponent(pos))
 const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>'
 const other={49:['24.1820862,120.6212533',54,26,'中棟'],50:['24.1815687,120.6225008',345,31,'福順路'],53:['24.1827535,120.6232168',238,18,'天橋西側'],42:['24.1870692,120.6110844',33,20,'家健診所'],44:['24.1868941,120.611702',165,10,'玻璃陽台'],45:['24.1867992,120.6141548',174,6,'南側店面'],46:['24.1854146,120.6153561',95,0,'西入口']}[i]
 const extra=other?'　·　'+link('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+other[0]+'&heading='+other[1]+'&pitch='+other[2],other[3]):''
 const album=i===51?'　·　'+link('https://www.taichung-residences.com/tw/about/112','雙塔規劃圖'):i===49||i===50?'　·　'+link('https://market.591.com.tw/'+id+'/overview','591 社區資料'):i>=42&&id?'　·　'+link('https://market.591.com.tw/'+id,'591 周邊住宅'):id?'　·　'+link('https://market.591.com.tw/'+id+'/album?type=full','591 社區相簿'):''
 return '<h2>'+points[i].name+'</h2><p>'+link(map,heading?'Google 街景':'Google 地圖')+album+extra+'<br>外牆與入口依公開影像重建，未見立面、招牌及尺寸為推估。</p>'
}
$('#help').onclick=()=>{
 $('#modal').innerHTML=comparison(selected)+'<h2>探索中科與西屯</h2><p>沿東大路從中科出發，經過康寧、國安一路與福順路，經臺中榮總進入東海大學。從地標列表選擇起點，按「開始導覽」依序飛越五十四站。按山形按鈕可切換平地版與大肚山地形版，地形採用 Copernicus GLO-30 推估高程。</p><h3>2D 地圖</h3><p>拖曳平移、兩指或滾輪縮放。點選地標，再按 3D 探索，從同一區域進入立體視圖。</p><h3>3D 探索</h3><p>拖曳旋轉，右鍵或雙指平移。點建築或標籤拉近。福科國中、國安國小、麗喆與中科管理局各有六個視角。國聚之赫正面檢視會暫隱對街建物，按「仰視」可恢復。按取景框切換垂直投影，再按一次還原視角。切換高程會收起浮標，可按圖釘重新顯示。2D 地圖中按取景框可查看全區，按左上標誌回到總部。</p><h3>渲染</h3><p>保留目前取景並暫停車流，靜止後自動細化。完成後可下載不含介面的 PNG。按 3D 回到即時場景。</p><h3>自由飛翔</h3><p>拖曳轉向，WASD 或方向鍵移動，E 上升、Q 下降，Shift 加速，Esc 退出。觸控裝置可用左側搖桿及右側升降鈕。</p><p>本頁呈現中科臺中園區與西屯部分街廓。周邊量體包含推估補景。建築依公開圖面和照片估算，友達、遠景與車流均為示意。圖面以東大路為軸，僅供虛擬導覽。<br><a href="https://www.ctsp.gov.tw/" target="_blank" rel="noopener">中科管理局</a>　·　<a href="https://cyclingmuseum.com.tw/" target="_blank" rel="noopener">自行車文化探索館</a>　·　<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">地圖來源</a></p>'
 panel.showModal();panel.scrollTop=0;panel.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
$('#close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left||e.target===panel&&e.clientX>panel.getBoundingClientRect().right)panel.close()}
function zoomBy(f,x=innerWidth/2,y=innerHeight/2){
 stop()
 if(mode==='map'){
  let was=zoom;zoom*=f;bounds();px+=(x-innerWidth/2)*(1/was-1/zoom);pz+=(y-innerHeight/2)*(1/was-1/zoom);bounds();dirty=true
 }else if(mode==='orbit'||mode==='render'){
  o.r=clamp(o.r/f,cameras[selected]?3:26,11900)
  if(o.e<0&&o.y+o.r*Math.sin(o.e)<1.5)o.e=Math.asin(clamp((1.5-o.y)/o.r,-1,1))
 }
 else flyMove(0,Math.log(f)*99,0)
}
$('#plus').onclick=()=>zoomBy(1.35);$('#minus').onclick=()=>zoomBy(1/1.35)
function pan(dx,dy){
 if(mode==='map'){px-=dx/zoom;pz-=dy/zoom;bounds();dirty=true}
 else if(mode==='orbit'||mode==='render'){
  let f=overhead?orbitCam().span/innerHeight:o.r/innerHeight*.9,angle=overhead?0:o.a
  o.x=clamp(o.x-f*(dx*Math.cos(angle)+dy*Math.sin(angle)),-980,2330)
  o.z=clamp(o.z-f*(dy*Math.cos(angle)-dx*Math.sin(angle)),-780,3890)
 }else flyMove(-dx*.3,dy*.3,0)
}
const viewport=$('#viewport')
viewport.oncontextmenu=e=>e.preventDefault()
viewport.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*(e.deltaMode? .04:.0014),-.55,.55)),e.clientX,e.clientY)}
viewport.onpointerdown=e=>{
 if(e.target.closest('button'))return
 viewport.setPointerCapture(e.pointerId)
 if(!touches.size)moved=false
 if(touches.size)moved=true
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,pan:e.button!==0||e.shiftKey})
}
viewport.onpointermove=e=>{
 let p=touches.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 if(!moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<4)return
 moved=true;stop()
 if(touches.size>1){
  let q=[...touches.values()].find(a=>a!==p),r=Math.hypot(q.x-p.x,q.y-p.y)
  if(r>4)zoomBy(clamp(Math.hypot(q.x-e.clientX,q.y-e.clientY)/r,.67,1.5),(p.x+q.x)/2,(p.y+q.y)/2)
  pan(dx/2,dy/2)
 }else if(mode==='map'||overhead||p.pan)pan(dx,dy)
 else{
  let r=mode==='fly'?flight:o
  r.a-=dx*.005
  r.e=clamp(r.e+dy*.004,mode!=='fly'?-1.25:-1.48,1.49)
 }
 p.x=e.clientX;p.y=e.clientY
}
viewport.onpointerup=e=>{
 if(!touches.has(e.pointerId))return
 touches.delete(e.pointerId)
 if(moved||e.button!==0)return
 let i
 if(mode==='map'){
  let x=px+(e.clientX-innerWidth/2)/zoom,z=pz+(e.clientY-innerHeight/2)/zoom
  i=locate(x,z);if(i<0)i=footprints.findIndex(list=>list.some(([a,b,w,h])=>x>=a&&x<=a+w&&z>=b&&z<=b+h))
 }else if(mode==='orbit')i=view?.pick(e.clientX,e.clientY)
 if(i>=0)choose(i)
}
viewport.onpointercancel=e=>touches.delete(e.pointerId)
function resetPad(){joy=[0,0];pad.firstElementChild.style.transform=''}
function steer(e){
 let b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 let d=Math.max(34,Math.hypot(x,y));joy=[x/d,-y/d];pad.firstElementChild.style.transform='translate('+joy[0]*34+'px,'+(-joy[1]*34)+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onlostpointercapture=resetPad
all('[data-key]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=1};b.onlostpointercapture=()=>keys[b.dataset.key]=0})
addEventListener('keydown',e=>{
 if(panel.open)return
 if(e.code==='Escape'){if(overhead)home.onclick();else if(mode==='fly'||mode==='render')setMode('orbit');stop()}
 if(mode==='fly'){keys[e.code]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}
 else if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code))zoomBy(['Minus','NumpadSubtract'].includes(e.code)?.81:1.23)
 else if(e.code==='ArrowRight'||e.code==='ArrowLeft')choose(selected+(e.code==='ArrowRight'?1:-1))
})
addEventListener('keyup',e=>keys[e.code]=0)
addEventListener('blur',()=>{keys={};touches.clear();resetPad()})
function flyMove(side,front,up){
 let f=flight,s=Math.sin(f.a),c=Math.cos(f.a)
 f.x=clamp(f.x+c*side-s*front*Math.cos(f.e),-950,2470)
 f.z=clamp(f.z-s*side-c*front*Math.cos(f.e),-990,3880)
 let low=clearance(f.x,f.z)
 footprints.forEach((rects,j)=>rects.forEach(([x,z,w,d],i)=>{if(f.x>x-4&&f.x<x+w+4&&f.z>z-4&&f.z<z+d+4)low=Math.max(low,j===0&&i>1?20:points[j].y+5)}))
 f.y=clamp(f.y+up-front*Math.sin(f.e),low,650)
}
function labels(){
 const w=innerWidth,h=innerHeight,isMap=mode==='map',used=[]
 const cardBox=$('#card').getBoundingClientRect()
 for(let i of [selected,...points.map((_,i)=>i).filter(i=>i!==selected)]){
  let el=pins[i],p=points[i]
  let pt=isMap?[w/2+(p.x-px)*zoom,h/2+(p.z-pz)*zoom]:view?.project(p.x,p.y+ground(p.x,p.z),p.z)
  if(!showPins||!pt||(!isMap&&mode==='orbit'&&cameras[selected]&&(shot===2||shot===1||shot===0&&i!==selected))||(!isMap&&i!==selected&&cam.y<640&&Math.hypot(cam.x-p.x,cam.z-p.z)>(cam.y<120?480:1050))||mode==='fly'&&Math.hypot(cam.x-p.x,cam.z-p.z)<35){el.hidden=true;continue}
  let [x,y]=pt,stem=isMap?17:i===selected?30:20
  let a=phone()?60:78
  let ok=x>a&&x<w-a&&y>stem+(phone()?145:78)&&y<h-15
  if(mode!=='fly'&&x-a<cardBox.right&&y>cardBox.top-6)ok=false
  if(!phone()&&!isMap&&x>w-275&&y>h-165)ok=false
  if(ok){
   if(isMap&&i===1&&Math.abs(87*zoom)<65){el.classList.add("below");y+=74}
   else el.classList.remove("below")
   while(used.some(([u,v])=>Math.abs(u-x)<a*2&&Math.abs(v-y+stem)<46)&&stem<130)stem+=52
   ok=stem<130&&y-stem>(phone()?150:76)
  }
  el.hidden=!ok
  if(ok){used.push([x,y-stem]);el.style.left=x+'px';el.style.top=(y-stem)+'px';el.style.setProperty('--stem',stem+'px')}
 }
}
const ms=.074
let mx=0,mz=0
$('#mini').onclick=e=>{
 let r=e.target.getBoundingClientRect(),x=mx+((e.clientX-r.left)/r.width-.5)*200/ms,z=mz+((e.clientY-r.top)/r.height-.5)*124/ms
 cancelProjection();if(mode==='fly')setMode('orbit')
 let index=points.findIndex(p=>Math.hypot(x-p.x,z-p.z)<67)
 if(index>=0)choose(index)
 else{stop();moveTo({...o,x:clamp(x,-980,2330),z:clamp(z,-780,3890),e:.75,r:455})}
}
let paused=false,seconds=0
const signal=$('#signal')
signal.onclick=()=>{paused=!paused;signal.setAttribute('aria-pressed',paused)}
const terrain=$('#terrain')
terrain.setAttribute('aria-pressed',relief)
terrain.onclick=()=>{
 pinsVisible(false)
 const u=new URL(location.href)
 u.searchParams.set('terrain',relief?'0':'1')
 u.searchParams.set('place',slugs[selected]);u.searchParams.set('v','15')
 u.searchParams.set('pins','0')
 try{
  const key='ctsp:'+Date.now()
  sessionStorage.setItem(key,JSON.stringify({pose:state(),overhead}))
  u.searchParams.set('resume',key)
 }catch{}
 location.assign(u)
}
function resume(){
 const key=query.get('resume')
 if(!key||!/^ctsp:\d+$/.test(key))return false
 query.delete('resume')
 try{
  const data=JSON.parse(sessionStorage.getItem(key))
  sessionStorage.removeItem(key)
  if(data?.pose?.selected!==selected)return false
  overhead=data.overhead;restore(data.pose);return true
 }catch{return false}
}
function absolutePose(c){
 if(!relief)return c
 const target=mode==='fly'?ground(c.x,c.z):ground(o.x,o.z)
 return {...c,y:Math.max(c.y+target,ground(c.x,c.z)+1.55)}
}
// Rendering is progressive only while stationary. Each new pose drops the old samples.
let job=null
function resetProof(){
 job=null;png.disabled=true
 $('#bar').style.width='0%'
 $('#quality').textContent='精細渲染'
 $('#measure').textContent='調整視角，停下後自動細化'
}
function refine(pose){
 const id=JSON.stringify([pose,innerWidth,innerHeight,devicePixelRatio])
 if(job?.id!==id){
  resetProof()
  view.endQuality?.()
  job={id,start:performance.now(),samples:0}
  view.render(pose,time,o.r>900)
  return
 }
 if(job.done||path||touches.size||performance.now()-job.start<280||document.hidden)return
 const target=view.samples||1
 try{
  if(!job.samples){job.begin=performance.now();view.beginQuality?.(pose,o)}
  view.render(pose,time,o.r>900,++job.samples)
  $('#quality').textContent='細化中　'+job.samples+' / '+target
  $('#measure').textContent=world.width+' × '+world.height+'　車流暫停'
  $('#bar').style.width=(100*job.samples/target)+'%'
  if(job.samples===target){
   job.done=true
   const result=job
   world.toBlob(blob=>{
    if(result!==job)return
    if(!blob){$('#quality').textContent='請調整視角後重試';return}
    job.blob=blob;png.disabled=false
    $('#quality').textContent=(view.samples?'渲染完成':'軟體出圖')+' · '+((performance.now()-job.begin)/1000).toFixed(1)+' 秒'
    $('#measure').textContent=world.width+' × '+world.height+'　'+(view.samples?target+' 次採樣':'相容模式')
   },'image/png')
  }
 }catch(error){
  job.done=true;view.endQuality?.()
  $('#quality').textContent='渲染中斷'
  $('#measure').textContent='請切回 3D，或縮小視窗再試'
  console.error(error)
 }
}
png.onclick=()=>{
 if(!job?.blob)return
 const a=document.createElement('a')
 a.download='CTSP_'+slugs[selected]+(relief?'_山地':'_平地')+(overhead?'_俯視':'')+'.png'
 a.href=URL.createObjectURL(job.blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}

function animate(now){
 let dt=clamp((now-t0)/1000,0,.15);t0=now
 if(panel.open||document.hidden)dt=0
 time+=dt
 if(!paused&&mode!=='render')seconds+=dt
 sim.advance(seconds)
 let node=selected===28?[3,-1,4,8,-1,-1][shot]:selected===29?[1,-1,-1,5,-1,-1][shot]:selected===17?0:selected===18?(shot===2?2:1):selected===6||selected===12?2:-1
 signal.hidden=node<0||mode!=='orbit'
 if(!signal.hidden){
  let [state,left]=sim.light(node,0)
  signal.dataset.state=state
  const txt=['東大路','國安二路','國安一路','西屯路','西屯路','國安二路','','','西屯路'][node]+'  '+['綠燈','黃燈','紅燈'][state]+' '+left+' 秒  ·  模擬 '+(paused?'▶':'Ⅱ')
  if(signal.textContent!==txt)signal.textContent=txt
 }
 if(relief){
  const pos=mode==='map'?{x:px,z:pz}:mode==='fly'?flight:o
  const h=Math.round(ground(pos.x,pos.z))
  const label=(mode==='fly'?'地面 ':mode==='map'?'圖心 ':'焦點 ')+'約 '+h+' m'
  terrain.setAttribute('aria-label',label+'，切回平地版')
 }
 if(mode==='map'){
  if(dirty||zoom>.6&&now-seenMinimap>80&&!paused){
   seenMinimap=now;drawMap(map,innerWidth,innerHeight,px,pz,zoom,selected)
   if(zoom>.6){
    map.save();map.setTransform(plan.width/innerWidth,0,0,plan.height/innerHeight,0,0)
    for(let c of sim.positions()){
     const x=(c.x-px)*zoom+innerWidth/2,z=(c.z-pz)*zoom+innerHeight/2
     if(x<0||x>innerWidth||z<0||z>innerHeight)continue
     map.save();map.translate(x,z);map.rotate(-c.a);map.fillStyle=c.brake?'#be513d':'#315c86';map.fillRect(-.95*zoom,-2.25*zoom,1.9*zoom,4.5*zoom);map.restore()
    }
    map.restore()
   }
   const metres=[10,20,50,100,200,500,1000].find(m=>m*zoom>=54)||1000
   $('#scale').style.width=metres*zoom+'px';$('#scale').textContent=metres+' m'
   labels();dirty=false
  }
 }else if(view){
  if(touring){
   elapsed+=dt;$('#progress').style.width=elapsed/12*100+'%'
   if(elapsed>12){elapsed=0;choose(selected+1,true)}
   else if(!path){
    if(selected===8){o.a-=dt*.017;o.e+=dt*.031}
    else if(selected===7){o.a-=dt*.044;o.e+=dt*.036}
    else if(selected===6){o.a-=dt*.041;o.e+=dt*.032}
    else if(selected===11){o.a+=dt*.012;o.e+=dt*.029}
    else if(selected===19){o.a+=dt*.025;o.e+=dt*.027}
    else if(selected>=5){o.a+=dt*.067;o.e=Math.min(1.42,o.e+dt*.027)}
    else o.a+=dt*.112
   }
  }
  if(path){
   let p=path,t=Math.min(1,(p.t+=dt)/p.sec),q=t*t*(3-2*t)
   for(let k of ['x','y','z','r','e'])o[k]=mix(p.from[k],p.dest[k],q)
   const normal=innerWidth<innerHeight?54:44
   o.fov=mix(p.from.fov||normal,p.dest.fov||normal,q)
   if(t===1)o.fov=p.dest.fov
   o.a=lerpAngle(p.from.a,p.dest.a,q)
   o.y+=p.lift*Math.sin(Math.PI*q);o.e+=Math.min(.32,p.lift/410)*Math.sin(Math.PI*q)
   if(t===1)path=null
  }
  if(mode==='fly'){
   let k=(a,b)=>keys[a]||keys[b]||0,v=(keys.ShiftLeft||keys.ShiftRight?125:45)*dt
   flyMove((joy[0]+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'))*v,(joy[1]+k('KeyW','ArrowUp')-k('KeyS','ArrowDown'))*v,(k('KeyE')-k('KeyQ'))*v*.75)
  }
  cam=mode==='fly'?flight:orbitCam()
  const pose=absolutePose(cam)
  if(mode==='render')refine(pose)
  else view.render(pose,time,mode==='orbit'&&o.r>900)
  $('#compass svg').style.transform='rotate('+(-cam.a)+'rad)'
  if(mode!=='render')labels()
  if(mode!=='render'&&now-seenMinimap>90&&!phone()){
   mx=clamp(cam.x,-590,1750);mz=clamp(cam.z,40,3660)
   drawMap(mini,200,124,mx,mz,ms,selected,true,cam);seenMinimap=now
  }
 }
 requestAnimationFrame(animate)
}
resize();card();modeUI()
async function init(){
 await loadGround().catch(e=>{console.error(e);say('高程載入失敗，可切回平地版')});await loadDistrict().catch(err=>{console.error(err);say("西屯底圖載入失敗，請重新整理")})
 try{
  const {start}=await import('./scene.js?v=15')
  view=await start(world);ready=true;resize();view.render(absolutePose(orbitCam()),0,false)
  if(resume()){}else if(query.get('mode')==='render')setMode('render')
  else if(query.get('mode')==='map'){setMode('map');if(!query.has('place'))$('#home').click();else choose(selected)}
 }catch(err){
  console.error(err);ready=false;view=null;setMode('map');$('#home').click()
  say('3D 未能載入，已切換至 2D 地圖')
 }
 $('#loading').hidden=true;requestAnimationFrame(animate)
}
init()
