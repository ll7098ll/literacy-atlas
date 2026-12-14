const {chromium}=require('playwright'), {pathToFileURL}=require('node:url'), path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try{
 const p=await b.newPage({viewport:{width:1250,height:930}}), url=pathToFileURL(path.resolve('outputs/reading-writing.html')).href;
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3000);
 await p.goto(url);assert.deepEqual(errors,[]);
 await p.screenshot({path:'work/proof/web.png'});
 const check=async ()=>{const err=await p.evaluate(()=>{
  let errs=[],count=0,urls=new Set();
  for(const c of all){
    id=c.id;
    for(const which of ['RW','WR']){
      di=which;
      for(i=0;i<3;i++){
        render();count++;
        const text=$('main').textContent;
        if(!text.includes(c.pairs[i].prompts[which])||!text.includes(c.lessons[di].probe.example)||text.includes('undefined')||$('answer').open)errs.push([id,i,di,'content']);
        if(document.documentElement.scrollWidth>window.innerWidth)errs.push([id,i,di,'overflow']);
        for(const a of document.querySelectorAll('a[href*=".pdf#page"]'))if(a.protocol==='file:')urls.add(a.href)
      }
    }
  }
  return [count,urls.size,errs]
 });console.log(JSON.stringify(err).slice(0,400));assert.deepEqual(err,[126,70,[]]);await p.reload()};
 await check();
 await p.locator('[data-dir="WR"]').click();assert.equal(await p.locator('#answer').getAttribute('open'),null);
 await p.locator('#answer summary').click();assert((await p.locator('#answer').innerText()).includes('운동장'));
 await p.locator('[data-destination]').click();assert((await p.locator('h2').innerText()).includes('기사'));
 await p.fill('#search','C4b');assert.equal(await p.locator('#list button').count(),1);
 await p.locator('#contrast summary').click();assert((await p.locator('#contrast').innerText()).includes('성인 강습반'));
 await p.fill('#search','6국03-04');assert((await p.locator('#list button').count())>2);
 await p.fill('#search','xxxyyyzzz');assert.equal((await p.locator('#list button').count()),0);
 await p.click('#reset');await p.selectOption('#op','O03');assert((await p.locator('#list button').count())>1);
 await p.locator('#list button').first().click();assert.equal(await p.evaluate(()=>book[id].pairs[i].operation),'O03');
 await p.selectOption('#op','O01');assert((await p.locator('#main').innerText()).includes('공통 문자 연습'));
 await p.setViewportSize({width:375,height:855});await p.reload();await p.screenshot({path:'work/proof/webmobile.png'});
 await p.selectOption('#mobile','J13');assert((await p.locator('h2').innerText()).includes('투표'));
 await check();assert.deepEqual(errors,[]);console.log('ok');
} finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
