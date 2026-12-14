const { chromium }=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
const br=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try{
 const p=await br.newPage({viewport:{width:1440,height:960}}),errors=[];p.setDefaultTimeout(3000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.goto(pathToFileURL(path.resolve('05-문해력-도감.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 const shot=name=>p.screenshot({path:'기획도구/'+name+'.png'});
 await shot('도감-데스크톱');
 const result=await p.evaluate(()=>{
  let broken=[],links=new Set(),n=0;
  for(const x of A){
   const el=document.createElement('div');el.innerHTML=content(x);n++;
   if(/undefined|null|\[object Object\]/.test(el.textContent))broken.push(x.key);
   for(const a of el.querySelectorAll('[data-next]'))if(!R.has(a.dataset.next))broken.push(a.dataset.next);
   for(const a of el.querySelectorAll('a'))if(!a.getAttribute('href').startsWith('http'))links.add(a.getAttribute('href').split('#')[0])
  }
  return {n,broken,links:[...links]};
 });console.log(result);assert.deepEqual(result.broken,[]);assert.equal(result.n,177);result.links.forEach(k=>assert(fs.existsSync(k)));
 await p.click('#wall');await shot('도감-색인');assert.equal(await p.locator('#items .mark').count(),95);
 await p.click('button[data-pick="k4국02-02"]');await p.click('#brand');
 await p.selectOption('#grade','4국');await p.fill('#q','요약');
 assert.equal(await p.evaluate(()=>st.grade),'4국');
 await p.click('#brand');
 await p.fill('#q','강습반도 후문');await p.click('.pathway [data-next="rJ15"]');
 assert.match(await p.innerText('#peek'),/강변길/);await p.click('#prev');
 assert.equal(await p.inputValue('#q'),'강습반도 후문');
 await p.click('#brand');
 for(const q of ['강습반도 후문','4국04-04','요약','기사 30분','꽃이 꼬치','다 취소','6국06-02','요지','4국0404','검색없는말']){
  await p.fill('#q',q);
  console.log(q,await p.evaluate(()=>list.slice(0,5).map(x=>x.key)),await p.evaluate(()=>list.length));
 }
 await p.fill('#q','4국04-04');await p.click('[data-next="wJ09"]');assert.match(await p.innerText('#peek'),/17~18쪽/);await p.click('#prev');
 await p.click('[data-next="rJ09"]');await p.click('.pin');await p.click('#saved');assert.equal(await p.locator('#items .item').count(),1);await p.click('#brand');
 for(const width of [1280,1024,960,740,390,320]){
   await p.setViewportSize({width,height:850});
   await p.click('#brand');
   if(width===1280)await shot('도감-미리보기');
   if(width<951){
    await p.click('#showfilter');await p.selectOption('#grade','4국');await p.click('#cancel');
    await p.click('#brand');await p.fill('#q','강습반도 후문');await p.locator('.item').first().click();
    if(width===390)await shot('도감-모바일');
    await p.click('#backlist');assert.equal(await p.inputValue('#q'),'강습반도 후문')
   }
   const dims=await p.evaluate(()=>{
     const out=[]; for(const el of document.querySelectorAll('header,#app,#column,aside,#items,#peek'))if(el.scrollWidth>el.clientWidth+1)out.push(el.id||el.nodeName);
     return out
   });
   console.log(width,dims)
 }
 assert.deepEqual(errors,[]);console.log('OK')
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
