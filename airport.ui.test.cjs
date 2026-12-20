const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CTSP_CHROMIUM||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle','--disable-dev-shm-usage']})
 const root=process.env.CTSP_TEST_ROOT||'http://127.0.0.1:8000/',mode='qa',forms=['phone','desktop'];
 const url=new URL(root);
 assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname)&&root.endsWith('/'));
 const dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'ctsp-rc3-'));console.log('Review screenshots',dir);
 fs.mkdirSync(dir,{recursive:true});
 try{for(let kind of forms){
 const mobile=kind==='phone',p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1300,height:810},hasTouch:mobile,isMobile:mobile});
 p.setDefaultTimeout(120000);let errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('response',r=>{if(!r.ok()&&r.status()!==304){console.log('REQUEST',r.status(),r.url().slice(-80));errors.push(r.url())}});
 const l=s=>p.locator('#'+s),click=async s=>mobile?l(s).tap():l(s).click();
 async function snap(n){await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));await p.screenshot({path:dir+'/'+kind+'-'+n+'.jpg',quality:94});console.log(kind,n,await l('dist').innerText())}
 if(mode==='qa'){
 await p.goto(root+'?place=giant&mode=map&pins=0');await l('loading').waitFor({state:'hidden'});await l('rmq').waitFor();await p.screenshot({path:dir+'/'+kind+'-entry.jpg'});await click('rmq');await p.waitForURL('**/airport.html');
 }else await p.goto(root+'airport.html');
 await l('load').waitFor({state:'hidden'});
 if(mode==='qa'||mode==='fast'){
 await snap('start');await click('map');await snap('map');await click('notice');await l('rules').waitFor();await p.keyboard.press('Escape');await l('rules').waitFor({state:'hidden'});await click('loop');await click('road');await click('go');await p.waitForTimeout(1150);await click('go');assert.ok(+await l('seek').inputValue()>0);await snap('loop');await click('full');await p.waitForFunction(()=>document.getElementById('dist').innerText.includes('41.82'));assert.match(await l('dist').innerText(),/41.82/);await click('next');await snap('turn');await click('prev');await p.waitForFunction(()=>+document.getElementById('seek').value===0);
 if(!mobile){await p.keyboard.down('w');await p.waitForTimeout(680);await p.keyboard.up('w');await p.waitForFunction(()=>+document.getElementById('seek').value>0);assert.ok(+await l('seek').inputValue()>0)}
 }
 for(let n of ['rmq-t2','mcd-daya','mcd-zhongqing','niupu','rmq-t1','family-flight','seven-honglai','daya-bridge','gongming','zhongqing-cycle']){
  await l('poi').selectOption(n);await snap(n);
  if(['gongming','zhongqing-cycle'].includes(n)){
   await click('approach');await snap(n+'-approach');
   if(n==='zhongqing-cycle'){
    await click('notice');await l('rules').waitFor();await snap('rules');
    assert.match(await l('segment').innerText(),/中清路四段/);assert.match(await l('coverage').innerText(),/870/);
    await click('close-rules');await l('rules').waitFor({state:'hidden'})
   }
  }
 }
 if(mode==='qa'){
 const jump=async v=>l('seek').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},v);
 await click('main');await click('road');await jump(5667);await snap('under');await jump(16867);await snap('across');
 await click('full');await jump(6678.6);await click('go');await p.waitForFunction(()=>Number(document.getElementById('seek').value)>6679);await click('go');await snap('enter-loop');
 await jump(29142.0);await click('go');await p.waitForFunction(()=>Number(document.getElementById('seek').value)>29142.8);await click('go');await snap('leave-loop');
 await l('poi').selectOption('shuinan');await snap('end');await click('park');await l('loading').waitFor({state:'hidden'});await l('shuinan-guide').waitFor();assert.match(await l('name').innerText(),/水湳/);await p.screenshot({path:dir+'/'+kind+'-park.jpg'});await click('rmq');await l('load').waitFor({state:'hidden'});await snap('park-return');assert.equal(await l('poi').inputValue(),'shuinan');await click('back');await l('loading').waitFor({state:'hidden'});assert.match(await l('name').innerText(),/巨大/)
 }
 assert.deepEqual(errors,[]);await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})