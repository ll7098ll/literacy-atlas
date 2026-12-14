const assert = require('node:assert/strict');
const start = require('./render.cjs');

(async()=>{
  const {browser,page:p,errors,shot,url}=await start('#view=map&skill=D3');
  const open = s=>p.locator(s+':visible').first().click();
  const listing = ()=>p.locator('.result').evaluateAll(rows=>rows.map(r=>r.dataset.result).sort());
  const aligned = id=>p.evaluate(id=>ATLAS.curriculum.standards
    .filter(k=>k.thinking.some(m=>m.skill===id||m.goal===id)).map(k=>'k/'+k.code).sort(),id);
  try {
    await open('#mapPanel [data-align=D3]');
    assert.deepEqual(await listing(),await aligned('D3'));
    await p.selectOption('[data-filter=grade]','초등 3~4학년');
    await open('[data-area="읽기"]');
    assert.deepEqual(await listing(),['k/4국02-02']);
    await open('[data-result="k/4국02-02"]');
    assert.equal(await p.locator('.th-standard>.th-row[data-thinking=D3]').count(),2);
    await shot('thinking-standard');
    await open('.th-standard>[data-thinking=D3] .th-skill');
    assert.equal(await p.locator('.th-skill-panel .th-goal .th-code').innerText(),'4국02-02');
    await p.reload();
    await open('.th-pair [data-to="1"]');
    assert.equal(await p.locator('.th-goal .th-code').innerText(),'4국02-02');
    await open('.th-goal .th-code');
    assert.equal(await p.locator('.th-current').first().getAttribute('data-thinking'),'D3a');
    await open('.th-current [data-to="1"]');
    assert.match(await p.innerText('.th-goal'),/문단의 핵심과 예시/);
    await open('.th-goal [data-align=D3a]');
    assert.deepEqual(await listing(),['k/4국02-02']);
    await p.reload();
    assert.deepEqual(await listing(),await aligned('D3a'));
    await open('[data-remove=align]');
    await p.fill('#query','앞부분의 단서로 질문의 답 예측하기');
    assert.equal(await p.locator('.result').first().getAttribute('data-result'),'k/4국02-03');
    await open('header [data-action=curriculum]');
    assert.equal(await p.locator('#ncSkill option').count(),37);
    const [download]=await Promise.all([p.waitForEvent('download'),open('[data-action=thinkingCSV]')]);
    const data=require('node:fs').readFileSync(await download.path(),'utf8');
    assert(data===require('node:fs').readFileSync('outputs/사고기능-성취기준.csv','utf8'));
    assert.equal(data.split('\r\n"').length,1+await p.evaluate(()=>ATLAS.curriculum.standards.flatMap(k=>k.thinking).length));
    assert(data.startsWith('\uFEFF') && data.includes('"C4b","예외를 알리는 말과 대상 짝짓기"'));
    await download.saveAs('site/qa/'+download.suggestedFilename());
    await p.selectOption('#ncSkill','F2');
    assert.deepEqual(await listing(),await aligned('F2'));
    await p.reload();
    assert.deepEqual(await listing(),await aligned('F2'));
    await p.selectOption('[data-filter=align]','C4');
    assert.deepEqual(await listing(),await aligned('C4'));
    await open('[data-remove=align]');
    assert.equal((await listing()).length,257);
    const bad=await p.evaluate(()=>{
      const bad=[];
      for(const s of ATLAS.d.skills){
        const el=document.createElement('div');
        el.innerHTML=goalGraph(s.id);
        for(const g of s.subgoals){
          const {entry,standard,links}=atlasSearch.byGoal.get(g);
          if(links.length!==1 || links[0].entry!==entry || links[0].standard!==standard)bad.push(g);
          const anchor=el.querySelector('[data-origin="'+g+'"]');
          if(anchor?.dataset.jump!=='k/'+standard.code || !anchor.closest('.gg-cell').innerText.includes(entry.name))bad.push(g);
        }
      }
      return bad;
    });
    assert.deepEqual(bad,[]);
    await p.goto(url+'#view=map&chart=goals&goal=D3a');
    await open('[data-action=goalInfo]');
    assert.match(await p.innerText('#popup .th-goal'),/문단의 핵심과 예시 구별하기/);
    await open('#popup .th-code');
    assert.equal(await p.locator('.th-current').first().getAttribute('data-thinking'),'D3a');
    await p.setViewportSize({width:360,height:800});
    await p.goto(url+'#view=map&skill=C4');
    await open('[data-action=showGoals]');
    await shot('thinking-map-phone');
    await open('.gg-cell [data-origin=C4b]');
    assert.match(await p.innerText('.th-current'),/예외를 알리는 말/);
    await shot('thinking-goal-phone');
    await p.goBack();
    await p.waitForSelector('#mapPanel .gg-cell [data-origin=C4b]');
    await open('#mapPanel [data-align=C4]');
    assert.deepEqual(await listing(),await aligned('C4'));
    await open('[data-result="k/4국04-04"]');
    await open('#detail [data-action=compare]');
    assert.equal(await p.locator('#popup .th-standard').count(),2);
    await p.keyboard.press('Escape');
    await open('.nc-example [data-class]');
    assert.equal(await p.locator('.cls-room .th-standard').count(),0);
    await p.keyboard.press('Escape');
    assert.deepEqual(errors,[]);
    console.log('OK 세부 기능별 원문 연결, 학년·영역 교차 필터, 지도에서 기준 열기와 복귀, 목표 108개, 모바일');
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1});
