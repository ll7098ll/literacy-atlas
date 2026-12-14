const assert=require('node:assert/strict');
const start=require('./render.cjs');

(async()=>{
  const {page:p,browser,errors,shot,url}=await start('#functions');
  const pageTitle=()=>p.locator('#article h1').innerText();
  const click=selector=>p.locator(selector).first().click();
  const go=async hash=>{
    await p.goto(url+'#'+encodeURI(hash));
    await p.waitForFunction(target=>decodeURI(location.hash)==='#'+target,hash);
  };
  const answer=()=>p.locator('.demonstration blockquote').innerText();
  try{
    assert.equal(await p.locator('#catalog .reading-menu a').count(),3);
    await click('#catalog a[href="#reading/literal"]');
    assert.equal(await p.locator('.reading-list a').count(),30);
    assert.equal(await pageTitle(),'수치와 조사 대상 짝짓기');
    await shot('teacher-literal');
    const passage=await p.locator('.passage').innerText();
    await click('.reading-questions a[href*="/inferential/"]');
    assert.match(await answer(),/다른 학생들도/);
    await click('.reading-questions a[href*="/critical/"]');
    assert.match(await answer(),/80%/);
    assert.equal(await p.locator('.passage').innerText(),passage);
    await click('.reading-links a[href="#G1/j7"]');
    assert.match(await p.locator('#judge-7.highlight h3').innerText(),/충분성/);
    if(await p.locator('#judge-7 .reading-fold').count())await click('#judge-7 summary');
    await click('#judge-7 .reading-example[href$="/critical/survey"]');
    assert.match(await pageTitle(),/대표성/);
    await click('.reading-links a[href="#6국02-03"]');
    await p.waitForSelector('.std-head');
    if(await p.locator('details.reading-more').count())await click('.reading-more summary');
    await click('.reading-examples a[href="#reading/critical/chart"]');
    assert.match(await pageTitle(),/과장/);
    await click('#catalog .reading-menu a[href*="/inferential/"]');
    assert.equal(await p.locator('.passage table').count(),1);
    assert.match(await pageTitle(),/예측/);
    await click('#catalog .reading-menu a[href*="/appreciative/"]');
    await click('.reading-branches a[href*="/critical/"]');
    await click('.reading-refs a[href*="q=K33"]');
    assert.equal(await p.locator('.source').count(),1);
    assert.match(await p.locator('.source').innerText(),/편지윤/);
    await click('#open-search');
    await p.fill('#query','비판적 독해');
    assert.equal(await p.locator('.hit[href^="#reading/critical/"]').count(),30);
    await p.fill('#query','공감적 읽기');
    assert.equal(await p.locator('.hit[href^="#reading/appreciative/"]').count(),30);
    await p.fill('#query','주장에 숨은 전제');
    await p.press('#query','Enter');
    await p.waitForSelector('.reading-page');
    assert.match(await pageTitle(),/전제/);
    await click('#catalog a[href="#standards?skill=inferential"]');
    assert.equal(await p.inputValue('#skill'),'inferential');
    await p.selectOption('#skill','evaluative');
    const list=await p.locator('.row[data-code]').evaluateAll(rows=>rows.map(r=>r.dataset.code));
    const expected=await p.evaluate(()=>{
      const {passages}=JSON.parse(document.querySelector('#atlas-data').textContent);
      return [...new Set(passages.flatMap(row=>['appreciative','critical','creative'].flatMap(k=>row[k].standards)))].sort();
    });
    assert.deepEqual(list.sort(),expected);
    assert(list.includes('9국02-04')&&list.includes('2국02-04')&&!list.includes('2국02-03'));
    await click('.row[data-code="9국02-04"]');
    assert.match(await p.locator('.reading-examples a b').first().innerText(),/^(감상|비판|창의)적 읽기$/);
    await go('standards');
    await p.fill('#q','초5 읽기 평가적 이해');
    await p.press('#q','Enter');
    await p.waitForSelector('.row[data-code="6국02-03"]');
    assert.deepEqual(await p.locator('.row[data-code]').evaluateAll(rows=>rows.map(r=>r.dataset.code)),['6국02-03','6국02-04','6국02-05']);
    await go('reading/evaluative/survey');
    assert.match(await pageTitle(),/대표성/);
    await go('reading/evaluative');
    assert.equal(await p.locator('.reading-branches a').count(),3);
    await click('.genre-filter a[href*="group=literature"]');
    assert.equal(await p.locator('.reading-list a').count(),8);
    await click('.reading-list a[href*="/poem?"]');
    assert.match(await pageTitle(),/겹치는 감정/);
    await click('#compare-genre');
    assert.equal(await p.inputValue('#compare-passage'),'news');
    assert.equal(await p.inputValue('#compare-mode'),'appreciative');
    assert.equal(await p.locator('.genre-pair .compare-text').count(),2);
    await p.selectOption('#compare-mode','creative');
    await p.selectOption('#compare-passage','route');
    assert.equal(await p.locator('.genre-pair .route-map li').count(),3);
    assert.match(await p.locator('.genre-pair h3').first().innerText(),/시구/);
    await click('.genre-pair a[href$="/creative/route"]');
    assert.match(await pageTitle(),/소리 안내/);
    assert(!await p.isVisible('#modal'));
    await go('standards?skill=creative');
    assert.equal(await p.inputValue('#skill'),'creative');
    await click('.row[data-code]');
    assert.equal(await p.locator('.reading-examples a b').first().innerText(),'창의적 읽기');
    await p.setViewportSize({width:390,height:844});
    await go('functions');
    await click('#catalog a[href="#reading/inferential"]');
    await shot('teacher-reading-list');
    await click('.reading-list a[href$="/chart"]');
    await click('.reading-questions a[href*="/critical/"]');
    assert.match(await answer(),/두 명/);
    assert(await p.locator('.demonstration').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
    await click('.reading-page .back');
    await p.waitForSelector('.reading-list');
    assert.match(await p.locator('#catalog .reading-menu [aria-current]').innerText(),/평가적 이해/);
    await click('.reading-list a[href$="/chart"]');
    await shot('teacher-chart');
    await click('.reading-page .back');
    await click('.genre-filter a[href*="group=digital"]');
    await click('.reading-list a[href*="/comments?"]');
    await click('.reading-questions a[href*="/creative/"]');
    await click('.reading-page .back');
    assert.equal(await p.locator('.reading-list a').count(),6);
    assert.equal(await p.locator('.reading-branches [aria-current]').innerText(),'창의적 읽기');
    await click('.reading-list a[href*="/route?"]');
    await click('#compare-genre');
    await p.selectOption('#compare-passage','chart');
    assert(await p.isVisible('.genre-pair table'));
    assert(await p.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.keyboard.press('Escape');
    for(const width of [320,360,390,600,960,961,1152,1280,1440]){
      await p.setViewportSize({width,height:844});
      const invalid=await p.evaluate(()=>{
        const data=JSON.parse(document.querySelector('#atlas-data').textContent);
        const failures=[];
        const select=s=>document.querySelector(s);
        for(const key of ['literal','inferential',...Object.keys(data.readingTypes.evaluative.branches)]){
          for(const passage of data.passages){
            const route='#reading/'+key+'/'+passage.id;
            history.replaceState(null,'',route);
            window.dispatchEvent(new HashChangeEvent('hashchange'));
            const task=passage[key];
            const badLayout=['html','header','#catalog','#article','.passage','.reading-questions','.reading-list','.genre-filter','.crumb'].some(s=>{
              const el=select(s);
              return el.scrollWidth>el.clientWidth+1;
            });
            if(badLayout||select('#article h1').textContent!==task.name||
                select('.passage p').textContent!==passage.text||
                select('.reading-questions [aria-current] span').textContent!==task.question||
                !select('.demonstration blockquote').textContent.includes(task.voice)||
                select('.demonstration p').textContent!==task.check||
                select('.reading-list [aria-current]').hash!==route||
                select('.genre-focus').textContent!=='읽을 때'+passage.focus||
                document.querySelectorAll('.reading-questions a').length!==5)failures.push(route);
          }
        }
        return failures;
      });
      assert.deepEqual(invalid,[],width+'px '+invalid.join(' '));
    }
    assert.deepEqual(errors,[]);
    console.log('읽기 세부 기능 150개 · 9개 화면 폭 · 갈래 비교, 질문 전환, 검색, 기준과 문헌 연결 검증 완료');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
