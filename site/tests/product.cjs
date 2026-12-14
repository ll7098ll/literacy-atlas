const start=require('./render.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const catalogHash='#kind=k&view=list';
 const {page:p, browser, shot, url, errors}=await start(catalogHash);
 const click=s=>p.locator(s+':visible').first().click();
 const catalog=async()=>{
   await p.goto(url+catalogHash);
   await p.locator('[data-result="k/4국04-04"]').waitFor();
 };
 const title=()=>p.locator('#detail h1').innerText();
 const open=async key=>{await p.goto(url+'#item='+encodeURIComponent(key));await p.waitForFunction(key=>document.querySelector('#detail h1')?.textContent===atlasSearch.byKey.get(key).title,key)};
 const query=async text=>{await p.fill('#query', text);};
 const log=s=>console.log('OK',s);
 try{
  assert.equal(await title(),'지시·접속·높임 표현 쓰기');
  assert.equal(await p.locator('.result').count(),257);
  const check=await p.evaluate(()=>{
    const broken=[],links=new Set();
    let n=0;
    for(const x of atlasSearch.items){
      const count={k:1,s:3,o:5,r:4,w:6,t:3,l:4,p:4,i:5}[x.kind]||0;
      for(let step=0;step<=count;step++){
        const block=document.createElement('div');
        block.innerHTML=AtlasContent.render(x,step);n++;
        if(/undefined|null|\[object Object\]/.test(block.textContent))broken.push(x.key);
        for(const a of block.querySelectorAll('a')){
          if(a.dataset.jump&&!atlasSearch.byKey.has(a.dataset.jump))broken.push(a.dataset.jump);
          if(!a.dataset.jump&&!a.getAttribute('href').startsWith('http'))links.add(a.getAttribute('href').split('#')[0]);
        }
        if(x.kind==='r'&&!block.querySelector('.passage mark'))broken.push(x.key+':'+step);
      }
    }
    return {n,broken,links:[...links]};
  });
  console.log(check);assert.deepEqual(check.broken,[]);check.links.forEach(k=>assert(fs.existsSync(k)));
  await click('[data-action=compare]');await p.selectOption('#compareTo','k/6국02-01');
  assert.match(await p.locator('#second').innerText(),/요약/);await shot('compare');await p.keyboard.press('Escape');
  await click('[data-view=grid]');await shot('grid');
  await click('[data-view=list]');await p.selectOption('[data-step-select]','2');assert.match(await p.innerText('#detail'),/고리/);
  await query('강습반도 후문');assert.equal(await title(),'수영장으로 가는 길');
  const docs=async()=>p.locator('#detail .papers a').evaluateAll(a=>a.slice(0,2).map(x=>x.getAttribute('href')));
  assert.deepEqual(await docs(),['자료/literacy-activities.pdf#page=13','자료/literacy-pck.pdf#page=53']);
  assert.equal(await p.getAttribute('[data-step="3"]','aria-pressed'),'true');await click('[data-step="2"]');await click('[data-step="3"]');await click('[data-action="hint"]');assert(await p.isVisible('.hinted mark'));
  await click('[data-jump="s/C4"]');await shot('skill');
  await click('[data-action="back"]');await p.waitForSelector('.hinted mark');
  assert.equal(await title(),'수영장으로 가는 길');assert.equal(await p.getAttribute('[data-step="3"]','aria-pressed'),'true');
  await click('[data-jump="w/J09"]');
  assert.deepEqual(await docs(),['outputs/writing-workbook.pdf#page=17','outputs/writing-teaching.pdf#page=37']);
  await click('[data-step="5"]');assert.match(await p.innerText('#detail'),/길 찾기/);
  await shot('writing');
  await p.reload();assert.equal(await p.getAttribute('[data-step="5"]','aria-pressed'),'true');
  await click('[data-jump="t/J09"]');await click('button[data-step="3"]');
  await click('[data-jump="r/J15"]');assert.match(await title(),/강변길/);
  log('읽기 → 기능 → 뒤로 → 쓰기 → 새로고침 → 연결 → 다른 글');
  await query('기사 30분');assert.match(await title(),/기사 제목/);
  await click('[data-action="mark"]');await p.reload();await click('[data-action=saved]');assert.equal(await p.locator('.result').count(),1);
  await click('[data-action=mark]');assert.equal(await p.locator('.result').count(),0);
  await catalog();await click('[data-kind=o]');await click('[data-result="o/OB3"]');await click('[data-step="1"]');await shot('observation');
  await click('[data-jump="s/C4"]');
  await query('C4b');assert.equal(await p.getAttribute('[data-step="2"]','aria-pressed'),'true');
  await query('WR1c');assert.equal(await p.getAttribute('[data-step="3"]','aria-pressed'),'true');
  await query('J09.WR4');assert.equal(await p.getAttribute('[data-step="4"]','aria-pressed'),'true');
  await click('[data-action=library]');assert.equal(await p.locator('#popup .book').count(),10);
  await click('#popup [data-action=notes]');await p.fill('[data-note="0"]','연습용 메모');
  await p.emulateMedia({media:'print'});
  assert(!(await p.isVisible('#app')));assert(await p.isVisible('.print-value'));
  await p.pdf({path:'site/qa/notes.pdf',format:'A4'});
  await p.emulateMedia({media:'screen'});await p.keyboard.press('Escape');
  await click('#detail [data-action=notes]');assert.equal(await p.inputValue('[data-note="0"]'),'연습용 메모');await p.keyboard.press('Escape');
  log('책갈피, 관찰 분기, 단계 검색, 자료 서가, 관찰 기록 및 인쇄');
  for(const id of ['L1','L2','L3','L4']){
   await open('l/'+id);await click('[data-class="l/'+id+'"]');
   const body=()=>p.locator('.cls-room').innerText();
   assert.doesNotMatch(await body(),/교사용|예시 답|정답|확인할 행동/);
   if(id==='L1'){assert.doesNotMatch(await body(),/꽃|꼬치/);await shot('first');}
   if(id==='L2'){
     await shot('predict');assert.doesNotMatch(await body(),/옮겨 뒀어/);
     await click('[data-cls="next"]');assert.doesNotMatch(await body(),/옮겨 뒀어/);
     await p.emulateMedia({media:'print'});assert(!(await p.isVisible('#app')));assert(await p.isVisible('#cls-question'));
     await p.pdf({path:'site/qa/learner.pdf',format:'A4'});
     await p.emulateMedia({media:'screen'});await click('[data-cls="next"]');assert.match(await body(),/옮겨 뒀어/);
   }
   if(id==='L3'){assert.doesNotMatch(await body(),/500명/);await click('[data-cls="next"]');assert.match(await body(),/500명/)}
   await p.keyboard.press('Escape');await p.locator('.cls-room').waitFor({state:'detached'});
  }
  log('학생 화면 순차 공개와 인쇄');
  await open('s/B3');await click('[data-class="s/B3"]');
  assert.doesNotMatch(await p.innerText('.cls-room'),/꽃이|꽃만|꼬치/);await click('[data-cls="next"]');assert.match(await p.innerText('.cls-room'),/꽃이/);
  await click('[data-cls="close"]');
  await catalog();await p.selectOption('[data-filter=grade]','초등 3~4학년');await click('[data-area="문법"]');
  assert((await p.locator('.result').count())>0);
  await query('qqxxyy');assert(await p.isVisible('.empty'));await catalog();
  for(const width of [320,375,430,768,820,900,1024,1140,1440,1920]){
    await p.setViewportSize({width,height:800});
    const overflow=await p.evaluate(()=>{
      const list=[];
      for(const el of document.querySelectorAll('main,header,#sidebar,#toolbar,#results,#detail,.reading-pane,.result,.passage,.doc-tools,.connect-head,.tools')){
        if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)list.push([el.className||el.id,el.clientWidth,el.scrollWidth]);
      }
      return list;
    });
    if(overflow.length)console.log(width,overflow.slice(0,3));assert.equal(overflow.length,0);
  }
  await p.setViewportSize({width:360,height:740});
  await click('.filter-open');await click('#drawer [data-kind="s"]');await p.selectOption('#drawer [data-filter=group]','C');await click('#drawerDone');
  assert.equal(await p.locator('.result').count(),4);await click('[data-result="s/C4"]');assert(await p.isVisible('#detail'));await click('[data-action="list"]');assert(await p.isVisible('#catalog'));
  await query('강습반도 후문');await click('[data-result="r/J09"]');await click('[data-step="3"]');await click('[data-class="r/J09"]');await shot('mobile-class');
  await click('[data-cls="mark"]');await click('.cls-word');await click('[data-cls="close"]');
  await catalog();await click('.result');await shot('phone');
  log('320–1920px, 모바일 필터와 활동');assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
