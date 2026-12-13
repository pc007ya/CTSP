const paths={
 school:'M2 9l10-6 10 6M4 8v13h16V8M10 21v-6h4v6M7 11h1m8 0h1M12 7v4',
 grove:'M7 18v3M16 16v5M2 21h20M7 5L2 16h10zM16 2l-5 12h10z',
 factory:'M3 21V10l7-4v5l6-4v4h2V3h3v18zM7 15v2m5-2v2m5-2v2',
 shop:'M4 12v9h16v-9M2 9l3-6h14l3 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0M10 21v-6h4v6',
 hospital:'M4 21V3h16v18H4ZM9 9h6m-3-3v6m-3 9v-6h6v6',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 drone:'M9 6A3.5 3.5 0 1 1 6 3m9 3a3.5 3.5 0 1 0 3-3M9 18a3.5 3.5 0 1 0-3 3m9-3a3.5 3.5 0 1 1 3 3M6 6l12 12M6 18 18 6M9 10h6v4H9Z',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6c-1 .5-1.5 1-1.5 2M12 17h.01',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 expand:'M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7',close:'M6 6l12 12M6 18 18 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 play:'M6 4L20 12 6 20Z',pause:'M7 5h3v14H7ZM14 5h3v14h-3Z',list:'M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5',
 focus:'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4m13-4a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
 tower:'M4 21V5l11-3v19m0-12h5v12M2 21h20M8 8h3m-3 4h3m-3 4h3',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14 0h3m-3-6h3',
 bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0m14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 16l5-8 3 8H5m8 0 4-8H9m6-4h2l2 12M7 5h3',
 screen:'M2 4h20v13H2ZM8 21h8m-4-4v4',
 mouse:'M5 10a7 7 0 1 1 14 0v5a7 7 0 1 1-14 0zm7-4v4',move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3'
}
export const icon=n=>'<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'" '+(['play','pause'].includes(n)?'fill="currentColor"':'')+'/></svg></i>'
