const assert = require('node:assert/strict');
const start = require('./render.cjs');

(async()=>{
  const {browser,page:p,shot,errors}=await start();
  const open=()=>p.locator('header [data-action="curriculum"]').click();
  const course=(grade,area='')=>p.locator(`#popup [data-course="${grade}"][data-domain="${area}"]:visible`).first().click();
  const count=()=>p.locator('.result').count();
  try {
    await open();
    assert.equal(await p.locator('.nc-matrix td span').count(),36);
    assert.equal(await p.locator('.nc-courses section>button').count(),9);
    await shot('curriculum');
    for(const width of [320,375,390,430,585,586,610,660,716,768,820,821,900,1024,1091,1221,1280,1440]){
      await p.setViewportSize({width,height:width===390?844:900});
      const problems=await p.evaluate(()=>{
        const bad=[];
        for(const el of document.querySelectorAll('header,.nc-matrix, .nc-matrix tr, .nc-matrix td, .nc-matrix button, .nc-courses button,#popup,.pop-content')){
          if(el.clientWidth && el.scrollWidth>el.clientWidth+1)bad.push([el.className||el.tagName,el.scrollWidth,el.clientWidth]);
        }
        const box=sel=>document.querySelector(sel).getBoundingClientRect();
        const tabs=box('.mode-tabs'), nav=box('header nav'), logo=box('.brand');
        if(nav.top<tabs.bottom-1 && tabs.top<nav.bottom-1 && (tabs.right>nav.left+1 || logo.right>tabs.left+1))bad.push(['tabs',tabs.left,tabs.right,logo.right,nav.left]);
        return bad;
      });
      if(width===390)await shot('curriculum-mobile');
      assert.deepEqual(problems,[],String(width)+'px');
    }
    await course('중학교','매체');
    assert.equal(await count(),6);
    await open();
    await course('언어생활 탐구');
    assert.equal(await count(),7);
    await p.locator('[data-result="k/12언탐01-07"]').click();
    assert.match(await p.innerText('.nc-standard'),/언어문화/);
    await shot('curriculum-elective');
    await p.fill('#query','[4국02-03]');
    await p.locator('[data-class="k/4국02-03"]').click();
    assert.doesNotMatch(await p.innerText('.cls-room'),/화분/);
    await p.keyboard.press('ArrowRight');
    assert.doesNotMatch(await p.innerText('.cls-room'),/화분/);
    await p.locator('[data-cls=next]').click();
    assert.match(await p.innerText('.cls-room'),/화분/);
    await p.locator('[data-cls=close]').click();
    const problems=await p.evaluate(()=>{
      const errors=[];
      for(const k of ATLAS.curriculum.standards){
        const x=atlasSearch.byKey.get('k/'+k.code);
        const view=AtlasContent.comparison(x);
        if(!view.includes(UI.esc(k.check)))errors.push('compare '+k.code);
        if(!window.openClassroom('k',k.code))throw Error(k.code);
        const room=document.querySelector('.cls-room');
        if(!room.querySelector('.cls-text')?.innerText.trim() || !room.querySelector('#cls-question')?.innerText.trim() ||
           room.textContent.includes(k.check) || /undefined/.test(room.textContent))errors.push(k.code);
        room.querySelector('[data-cls="close"]').click();
      }
      return errors;
    });
    assert.deepEqual(problems,[]);
    await p.setViewportSize({width:360,height:760});
    await open();await course('독서 토론과 글쓰기');
    assert.equal(await count(),7);
    await p.locator('.result').first().click();
    await p.locator('.nc-example .project').click();
    await shot('curriculum-student');
    await p.emulateMedia({media:'print'});
    assert(!(await p.isVisible('#app')));
    await p.pdf({format:'A4',path:'site/qa/curriculum-student.pdf'});
    await p.emulateMedia({media:'screen'});
    await p.keyboard.press('Escape');
    await open();await course('','융합 선택');
    assert.equal(await count(),21);
    assert.deepEqual(errors,[]);
    console.log('OK 교육과정 표, 과목별 필터, 257개 기준 비교와 학생 화면, 단계별 공개, 인쇄');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
