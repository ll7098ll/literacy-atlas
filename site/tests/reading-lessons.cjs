const assert=require('node:assert/strict');

module.exports=async function checkLessons(page,url){
  await page.goto(url+'#functions');
  await page.click('#open-search');
  // Start with no school filter so the result must resolve its own school.
  const search=await page.evaluate(()=>{
    const input=document.querySelector('#query'),failures=[];
    const {passages}=JSON.parse(document.querySelector('#atlas-data').textContent);
    let count=0;
    for(const p of passages)for(const [level,v] of Object.entries(p.lessons)){
      const hash='#reading/'+v.key+'/'+p.id+'?school='+level;
      for(const phrase of [v.focus,v.question,v.check,v.setup,v.reveal?.question,
        v.material?.title,...(v.material?.lines||[]),v.material?.source].filter(Boolean)){
        input.value=phrase;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        const hit=document.querySelector('#results a.hit')?.hash;
        if(hit!==hash)failures.push({phrase,hash,hit});
        count++;
      }
    }
    return {count,failures};
  });
  assert.deepEqual(search,{count:290,failures:[]});
  await page.keyboard.press('Escape');
  const lessons=await page.evaluate(()=>{
    const {passages}=JSON.parse(document.querySelector('#atlas-data').textContent);
    return passages.flatMap(p=>Object.entries(p.lessons).filter(([,v])=>v.setup).map(([level,v])=>({
      ...v,id:p.id,text:p.text,title:p.title,route:'#reading/'+v.key+'/'+p.id+'?school='+level
    })));
  });
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:844});
    for(const v of lessons){
      await page.goto(url+v.route);
      await page.click('#compare-genre');
      const left=page.locator('.genre-pair .lesson-content').first();
      for(const s of [v.focus,v.question,v.check,v.setup,v.reveal?.question,v.material?.source,...(v.material?.lines||[])].filter(Boolean)){
        assert((await left.textContent()).includes(s),v.route+' '+s);
      }
      if(v.material)await left.locator('summary').click();
      assert(await page.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1),v.route);
      await page.keyboard.press('Escape');
      if(!v.reveal)continue;
      const address=url+v.route+'&first=1';
      // A previous case may have reloaded the page. Stub each new document.
      await page.evaluate(()=>{
        window.copied=null;
        Object.defineProperty(navigator,'clipboard',{
          configurable:true,value:{writeText:async value=>{window.copied=value;}}
        });
      });
      await page.click('.lesson-card [data-copy-first]');
      assert.equal(await page.evaluate(()=>window.copied),address);
      await page.click('.lesson-card .first-link');
      const first=page.locator('.first-reading[data-step="1"]');
      await first.waitFor();
      assert.equal(page.url(),address);
      const disallowed={chart:/현장 학습|폭발적/,science:/수증기|응결/,dialogue:/사서|대출증/}[v.id];
      for(const media of ['print','screen']){
        await page.emulateMedia({media});
        const body=await page.locator('body').innerText();
        assert(!body.includes(v.title)&&!body.includes(v.check)&&!body.includes(v.focus));
        assert.doesNotMatch(body+' '+await page.title(),disallowed);
        assert.equal(await page.isVisible('#show-next'),media==='screen');
      }
      assert.equal(await first.locator('.first-question').textContent(),v.question);
      if(v.id==='chart'){
        assert.deepEqual(await first.locator('td,th').allTextContents(),
          ['구분','첫째 주','둘째 주','셋째 주','참여 인원','48명','49명','50명','읽은 책','62권','65권','68권']);
      }else{
        const end=v.id==='science'?v.text.indexOf('\n'):v.text.lastIndexOf('\n');
        assert.equal(await first.locator('.passage p').textContent(),v.text.slice(0,end));
      }
      assert(await first.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await page.keyboard.press('/');
      assert.equal(await page.isVisible('#search'),false);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'show-next');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.first-reading h1:focus').count(),1);
      assert.equal(await page.locator('.first-reading .passage p').textContent(),v.text);
      assert.equal(await page.locator('.first-question').textContent(),v.reveal.question);
      assert.equal(page.url(),address);
      await page.emulateMedia({media:'print'});
      assert.equal(await page.isVisible('#show-first'),false);
      assert((await page.locator('body').innerText()).includes(v.reveal.question));
      await page.emulateMedia({media:'screen'});
      await page.goBack();
      await page.waitForSelector('.reading-page');
      await page.goForward();
      await first.waitFor();
      await page.click('#show-next');
      await page.reload();
      await first.waitFor();
      await page.click('.teacher-return');
      await page.waitForSelector('.reading-page');
      assert.equal(page.url(),url+v.route);
    }
  }
  for(const hash of ['literal/chart?school=primary','inferential/chart?school=middle','inferential/notice?school=primary']){
    await page.goto(url+'#reading/'+hash+'&first=1');
    await page.waitForSelector('.reading-page');
    assert.equal(await page.locator('.first-reading').count(),0);
  }
  console.log('후속 발문 검색 290건 · 수업 조건 8개 · 첫 제시 3개 · 단계 이동과 인쇄 확인');
};
