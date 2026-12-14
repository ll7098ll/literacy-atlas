const { chromium }=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try{
const p=await browser.newPage({viewport:{width:1280,height:860}});
p.setDefaultTimeout(4000);
const err=[];p.on('pageerror',e=>{console.log('ERR',e.message);err.push(e.message)});
await p.goto(pathToFileURL(path.resolve('02-자료배치표.html')).href);
await p.screenshot({path:'기획도구/검토-데스크톱.png'});
console.log((await p.locator('h2').innerText()));
const result=await p.evaluate(()=>{
let count=0, urls=new Set, errors=[];
for(let x of db.values()){
 const div=document.createElement('div');div.innerHTML=renderers[x.kind](x);count++;
 if(div.textContent.includes('undefined')||div.textContent.includes('[object Object]'))errors.push(x.id);
 for(let a of div.querySelectorAll('a')){
  let l=decodeURIComponent(a.getAttribute('href'));if(l.startsWith('#')){if(!db.has(l.slice(1)))errors.push(l)}
  else if(!l.startsWith('http'))urls.add(l.split('#')[0])
 }
}
return {count,urls:[...urls],errors}
});
console.log(result);assert.equal(result.errors.length,0);for(const url of result.urls)assert(fs.existsSync(url),url);
await p.locator('#find').fill('꼬치');assert.match(await p.locator('h2').innerText(),/표기/);
await p.locator('#find').fill('C4');
await p.locator('a[href="#r/J09"]').first().click();
await p.locator('h2').filter({hasText:'수영장으로 가는 길'}).waitFor();
await p.locator('a[href="#w/J09"]').click();
await p.locator('h2').filter({hasText:'보호자용 수영장 문자'}).waitFor();
await p.locator('summary').filter({hasText:'예외에 맞춰 추리기'}).click();
await p.getByText('로비에서 만난 뒤',{exact:false}).first().waitFor();
await p.locator('button[data-kind=k]').click();await p.locator('#find').fill('4국04-04');assert.match(await p.locator('h2').innerText(),/지시/);
await p.locator('#find').fill('없는결과테스트');assert.equal(await p.locator('.empty').count(),1);
await p.locator('#clear').click();
for(let width of [360,320,820,1100]){
 await p.setViewportSize({width,height:840});
 for(let key of ['s','r','w','l','o','p','k','f']){
  await p.locator('button[data-kind='+key+']').click();await p.waitForFunction(k=>kind===k,key);
  const tooWide=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(tooWide)throw new Error('overflow '+width+' '+key);
  if(width===360&&key==='w')await p.screenshot({path:'기획도구/검토-모바일.png'});
 }
}
if(process.argv[2]){
 await p.setViewportSize({width:1024,height:800});
 await p.goto(pathToFileURL(path.resolve(process.argv[2])).href,{waitUntil:'domcontentloaded'});
 const f=p.frameLocator('iframe'), root=f.locator('#kr-roadmap');
 await root.waitFor();
 await f.locator('[data-answer="0"][aria-pressed=true]').waitFor();
 await root.screenshot({path:'기획도구/화면구성-검토.png'});
 await f.locator('[data-answer="1"]').click();
 await f.locator('[data-result="1"]').waitFor();
 await f.locator('[data-new]').click();
 await f.locator('[data-screen="6"]').waitFor();
 await f.locator('nav [data-to="3"]').click();
 await f.locator('[data-mode="1"]').click();
 await f.locator('[data-text="1"] summary').click();
 await f.locator('[data-text="1"] details p').waitFor();
 for(const width of [1024,736,650,360,320]){
  await p.setViewportSize({width,height:900});
  for(const index of [0,1,2,3,4,5]){
   await f.locator('header [data-to="'+index+'"]').click();
   await f.locator('[data-screen="'+index+'"]').waitFor();
   const dims=await root.evaluate(el=>[el.clientWidth,el.scrollWidth,[...el.querySelectorAll('button,section,p')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.textContent.slice(0,10))]);
   if(dims[0]<dims[1]||dims[2].length)throw new Error(JSON.stringify({width,index,dims}));
   if(index===1&&width===360)await root.screenshot({path:'기획도구/화면구성-모바일.png'});
  }
 }
 console.log('시안 상호작용과 화면 폭 확인 완료');
}
assert.deepEqual(err,[]);
console.log('OK');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
