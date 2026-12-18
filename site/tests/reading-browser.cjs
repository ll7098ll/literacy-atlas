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
    assert.equal(await p.locator('.answer-pair p').count(),2);
    await click('.reading-facets summary');
    await click('.reading-facets a[href*="/chart?focus=detail"]');
    assert.match(await pageTitle(),/행과 열/);
    await go('reading/literal/survey');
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
    await click('.reading-examples a[href="#reading/critical/chart?school=primary"]');
    assert.match(await pageTitle(),/과장/);
    assert.equal(await p.locator('.lesson-card[data-school="primary"]').count(),1);
    await click('#catalog .reading-menu a[href*="/inferential/"]');
    assert.equal(await p.locator('.passage table').count(),1);
    assert.match(await pageTitle(),/예측/);
    await click('#catalog .reading-menu a[href*="/appreciative/"]');
    await click('.reading-branches a[href*="/critical/"]');
    await click('.reading-refs a[href*="q=K33"]');
    assert.equal(await p.locator('.source').count(),1);
    assert.match(await p.locator('.source').innerText(),/편지윤/);
    assert.match(p.url(),/school=primary/);
    await click('#open-search');
    await p.fill('#query','응답자를 같은 시간대');
    await click('.hit[href="#reading/critical/survey?school=middle"]');
    assert.match(await p.locator('.lesson-card').innerText(),/80명/);
    await go('functions');
    await click('#open-search');
    await p.fill('#query','비판적 독해');
    assert.equal(await p.locator('.hit[href^="#reading/critical/"]').count(),30);
    await p.fill('#query','공감적 읽기');
    assert.equal(await p.locator('.hit[href^="#reading/appreciative/"]').count(),30);
    await p.fill('#query','내 말이 다 끝나야');
    await click('.hit[href="#reading/literal/manual"]');
    assert.match(await p.locator('.answer-pair p').last().innerText(),/내 말이 다 끝나야/);
    // Searching inside a closed teacher note should reveal it, even on the same page.
    const chartNotes=await p.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent)
      .passages.find(row=>row.id==='chart').inferential.evidence);
    for(const field of ['seen','after','setup']){
      const details=field==='setup'?'.reading-setup':'.reading-notes';
      await click('#open-search');
      await p.fill('#query',chartNotes[field]);
      await click('.hit[href="#reading/inferential/chart"]');
      await p.waitForSelector(details+'[open] > summary:focus');
      assert((await p.locator(details).innerText()).includes(chartNotes[field]),field);
      await p.keyboard.press('Space');
      assert.equal(await p.locator(details+'[open]').count(),0);
    }
    await go('reading/inferential/chart?school=primary&first=1');
    await p.waitForSelector('.first-reading');
    assert.equal(await p.locator('.reading-setup, .reading-notes').count(),0);
    await click('#show-next');
    assert.equal(await p.locator('.reading-setup, .reading-notes').count(),0);
    await go('functions');
    await click('#open-search');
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
    await go('standards');
    await p.fill('#q','추론적');
    await p.press('#q','Enter');
    await click('.row[data-code="12독작01-03"]');
    assert.equal(await p.locator('.reading-examples a b').first().innerText(),'추론적 이해');
    assert(await p.isVisible('.reading-examples a:first-child'));
    await go('reading/evaluative/survey');
    assert.match(await pageTitle(),/대표성/);
    await go('reading/evaluative');
    assert.equal(await p.locator('.reading-branches a').count(),3);
    assert.equal(await p.locator('#reading-focus option').count(),7);
    await p.selectOption('#reading-focus','reading/appreciative?focus=resonance');
    assert.equal(await p.locator('.reading-list a').count(),4);
    await click('.genre-filter a[href*="group=literature"]');
    assert.equal(await p.locator('.reading-list a').count(),2);
    assert(await p.isVisible('.reading-list a[href*="/sijo?"]'));
    await p.selectOption('#reading-focus','reading/appreciative?group=literature');
    await go('reading/appreciative?focus=invalid');
    await click('.genre-filter a[href*="group=literature"]');
    assert.equal(await p.locator('.reading-list a').count(),8);
    await click('.reading-list a[href*="/poem?"]');
    assert.match(await pageTitle(),/겹치는 감정/);
    await click('#compare-genre');
    assert.equal(await p.inputValue('#compare-passage'),'news');
    assert.equal(await p.inputValue('#compare-mode'),'appreciative');
    assert((await p.locator('#compare-passage option').allTextContents()).some(s=>s.startsWith('같은 초점')));
    assert.equal(await p.locator('.genre-pair .compare-text').count(),2);
    await p.selectOption('#compare-mode','creative');
    await p.selectOption('#compare-passage','route');
    assert.equal(await p.locator('.genre-pair .route-map li').count(),3);
    assert.match(await p.locator('.genre-pair h3').first().innerText(),/시구/);
    await click('.genre-pair a[href$="/creative/route"]');
    assert.match(await pageTitle(),/소리 안내/);
    assert(!await p.isVisible('#modal'));
    await go('reading/literal/survey?group=media&focus=detail&school=middle');
    assert.equal(await p.locator('.lesson-card').count(),1);
    assert.match(await p.locator('.lesson-card').innerText(),/80명/);
    assert.equal(await p.locator('#article .passage').innerText(),passage);
    assert.equal(await p.locator('.demonstration + .reading-evidence + .reading-lesson h2').innerText(),'다른 읽기 방식으로 이어 묻기');
    assert.match(await p.locator('.lesson-card div a').innerText(),/비판적 읽기/);
    assert.equal(await p.inputValue('#reading-focus'),'reading/literal?group=media&focus=detail&school=middle');
    await click('.reading-lesson .lesson-schools a[href*="school=high"]');
    assert.equal(await p.inputValue('#reading-focus'),'reading/literal?group=media&focus=detail&school=high');
    assert.equal(await pageTitle(),'수치와 조사 대상 짝짓기');
    assert.match(await p.locator('.lesson-card').innerText(),/10공국1-02-01/);
    await click('.lesson-card a[href="#reading/creative/survey?group=media&school=high"]');
    assert.match(await pageTitle(),/시범 운영/);
    await click('#compare-genre');
    assert.equal(await p.locator('.genre-pair h4').count(),2);
    await click('.genre-pair a[href$="/experiment?school=high"]');
    assert.match(await p.locator('.lesson-card').innerText(),/12독작01-03/);
    await go('reading/literal/survey?school=invalid');
    assert.equal(await p.locator('.lesson-card').count(),3);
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
    await click('.reading-links a[href*="focus=medium"]');
    assert.equal(await p.locator('.reading-list a').count(),5);
    await click('.reading-list a[href*="/route?"]');
    await click('.reading-page .back');
    assert.equal(await p.inputValue('#reading-focus'),'reading/creative?focus=medium');
    await click('.reading-list a[href*="/route?"]');
    await click('#compare-genre');
    await p.selectOption('#compare-passage','chart');
    assert(await p.isVisible('.genre-pair table'));
    assert(await p.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.keyboard.press('Escape');
    await click('.reading-page .back');
    await click('#catalog .lesson-schools a[href*="school=middle"]');
    assert.equal(await p.inputValue('#reading-focus'),'reading/creative?focus=medium&school=middle');
    await click('.reading-list a[href*="/route?"]');
    assert.match(await p.locator('.lesson-card').innerText(),/9국02-04/);
    await click('.reading-questions a[href*="/critical/"]');
    assert.match(await p.locator('.lesson-card').innerText(),/현재 질문과 같은 방식/);
    await click('.reading-page .back');
    assert.equal(await p.inputValue('#reading-focus'),'reading/critical?school=middle');
    await click('#catalog .reading-heading a');
    assert.equal(await p.inputValue('#skill'),'critical');
    assert((await p.locator('.row[data-code]').count())>0);
    assert.equal(await p.locator('.row[data-code]:not([data-code^="9국"])').count(),0);
    for(const id of ['essay','play']){
      await go('reading/appreciative/'+id);
      await click('#compare-genre');
      assert.equal(await p.inputValue('#compare-passage'),'poem');
      assert.match(await p.locator('.genre-pair').innerText(),/골목 어귀/);
      await p.keyboard.press('Escape');
    }
    // Check both endpoints, including many-to-many links and exact citation lookups.
    const broken=await p.evaluate(()=>{
      const {book,skills,standards,passages,readingTypes,readingFocus,refs}=JSON.parse(document.querySelector('#atlas-data').textContent);
      const types={...readingTypes,...readingTypes.evaluative.branches};
      const failures=[],citations=new Map();
      const visit=hash=>{
        history.replaceState(null,'',hash);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      };
      const all=selector=>Array.from(document.querySelectorAll(selector));
      const check=(label,actual,expected)=>{
        if(JSON.stringify(actual.sort())!==JSON.stringify(expected.sort()))failures.push(label);
      };
      const rows=Object.keys(readingFocus).flatMap(key=>passages.map(p=>({key,p,t:p[key],hash:'#reading/'+key+'/'+p.id})));
      for(const {key,p,t,hash} of rows){
        visit(hash);
        const focus=readingFocus[key].find(f=>f.passages.includes(p.id));
        const parent=readingTypes.evaluative.branches[key]?'evaluative':key;
        const text=s=>document.querySelector(s)?.textContent;
        const facet=focus.facets.find(x=>x.passages.includes(p.id));
        if(text('.reading-facets summary strong')!==facet.name||
           text('.reading-facets .here p')!==facet.cue)failures.push(hash+' facet');
        check(hash+' alignment',all('.alignment-note').map(el=>el.textContent),Object.values(t.alignment||{}));
        check(hash+' reference notes',all('.reading-reference').map(el=>[
          new URLSearchParams(el.querySelector('a').hash.split('?')[1]).get('q'),
          el.querySelector('.reference-note').textContent
        ]),t.refs.map(id=>[id,t.refNotes[id]]));
        const cited=standards.filter(s=>t.refNotes.P01?.includes(s.code));
        check(hash+' curriculum pages',all('.reading-reference a.pdf').map(a=>decodeURIComponent(a.getAttribute('href'))),
          [...new Set(cited.map(s=>book+'#page='+s.page))]);
        const pair=all('.answer-pair > div').map(el=>[el.querySelector('h3')?.textContent,el.querySelector('p')?.textContent]);
        const expectedPair=[['더 들어 볼 답','“'+t.evidence.partial+'”'],['판단이 드러난 답','“'+t.evidence.answer+'”']];
        if(JSON.stringify(pair)!==JSON.stringify(expectedPair))failures.push(hash+' responses');
        if(text('.reading-evidence .difference')!=='답에서 살필 점 '+t.evidence.distinction)failures.push(hash+' distinction');
        if(text('.type-guide')!==types[key].description||text('.reading-page .lead')!==t.action||
          text('.reading-menu [aria-current] b')!==types[parent].name||
          (parent==='evaluative'&&text('.reading-branches [aria-current]')!==types[key].name)||
          text('.reading-links p')!==focus.prompt||
          !document.querySelector('.reading-links a[href="#reading/'+key+'?focus='+focus.id+'"]'))failures.push(hash);
        check(hash+' questions',all('.reading-questions a').map(a=>a.hash+' '+a.querySelector('span').textContent),
          Object.keys(readingFocus).map(k=>'#reading/'+k+'/'+p.id+' '+p[k].question));
        check(hash+' links',all('.reading-links > a:not([href^="#reading/"])').map(a=>a.getAttribute('href')),
          [...t.links.map(l=>'#'+l.replace('.','/j')),...t.standards.map(c=>'#'+c)]);
        for(const target of t.links){
          const [id,n]=target.split('.');
          const a=document.querySelector('.reading-links a[href="#'+id+'/j'+n+'"]');
          if(a?.textContent.trim()!==skills[id].decisions[n-1][0])failures.push(hash+' '+target);
        }
        check(hash+' refs',all('.reading-links .reading-refs a.flat').map(a=>{
          const id=new URLSearchParams(a.hash.split('?')[1]).get('q');
          citations.set(id,a.hash);
          return id;
        }),[...t.refs]);
      }
      for(const [id,skill] of Object.entries(skills)){
        visit('#'+id);
        const linked=rows.filter(r=>r.t.links.some(x=>x.startsWith(id+'.')));
        check(id,all('.reading-examples a').map(a=>a.hash),linked.map(r=>r.hash));
        skill.decisions.forEach((_,i)=>{
          const target=id+'.'+(i+1);
          check(target,all('#judge-'+(i+1)+' .reading-example').map(a=>a.hash),
            linked.filter(r=>r.t.links.includes(target)).map(r=>r.hash));
        });
      }
      for(const t of standards){
        visit('#'+t.code);
        const school=t.grade.startsWith('초등')?'primary':t.grade==='중학교'?'middle':'high';
        check(t.code,all('.reading-examples a').map(a=>a.hash),
          rows.filter(r=>r.t.standards.includes(t.code)).map(r=>r.hash+'?school='+school));
      }
      for(const [id,href] of citations){
        visit(href);
        check(id,all('.source summary strong').map(el=>el.textContent),[refs.find(r=>r.id===id).title]);
      }
      return failures;
    });
    assert.deepEqual(broken,[]);
    for(const width of [320,360,390,600,960,961,1152,1280,1440]){
      await p.setViewportSize({width,height:844});
      const invalid=await p.evaluate(()=>{
        const data=JSON.parse(document.querySelector('#atlas-data').textContent);
        const failures=[];
        const select=s=>document.querySelector(s);
        const checkNotes=(route,{seen,after,setup})=>{
          const notes=select('.reading-evidence > details.reading-notes');
          const guide=select('details.reading-setup');
          if(!notes||notes.open||notes.querySelector('summary')?.textContent.trim()!=='교사용 관찰 메모'||
             notes.querySelector('.note-seen')?.textContent!=='첫 답에서 확인한 점 '+seen||
             notes.querySelector('.note-after')?.textContent!=='다시 물은 뒤 살필 점 '+after)failures.push(route+' notes');
          if(!!guide!==!!setup||guide&&(guide.open||guide.nextElementSibling!==select('.passage')||
             guide.querySelector('summary')?.textContent.trim()!=='읽기 전 안내'||
             guide.querySelector('p')?.textContent!==setup))failures.push(route+' setup');
          for(const panel of [notes,guide].filter(Boolean)){
            panel.open=true;
            if(!panel.querySelector('p')?.clientHeight||panel.scrollWidth>panel.clientWidth+1)failures.push(route+' note layout');
          }
        };
        for(const key of ['literal','inferential',...Object.keys(data.readingTypes.evaluative.branches)]){
          for(const passage of data.passages){
            const route='#reading/'+key+'/'+passage.id;
            history.replaceState(null,'',route);
            window.dispatchEvent(new HashChangeEvent('hashchange'));
            const task=passage[key];
            select('.reading-facets').open=true;
            checkNotes(route,task.evidence);
            const badLayout=['html','header','#catalog','#article','.passage','.reading-questions','.reading-list','.genre-filter','.crumb','.reading-lesson','.lesson-schools','.reading-facets','.reading-evidence','.answer-pair'].some(s=>{
              const el=select(s);
              return el.scrollWidth>el.clientWidth+1;
            });
            if(badLayout||select('#article h1').textContent!==task.name||
                select('.passage p').textContent!==passage.text||
                select('.reading-questions [aria-current] span').textContent!==task.question||
                !select('.demonstration blockquote').textContent.includes(task.voice)||
                select('.reading-evidence .follow-up')?.textContent!=='다시 묻기 '+task.check||
                select('.reading-list [aria-current]').hash!==route||
                select('.genre-focus').textContent!=='읽을 때'+passage.focus||
                document.querySelectorAll('.lesson-card').length!==3||
                document.querySelectorAll('.reading-questions a').length!==5)failures.push(route);
          }
        }
        if([320,961,1280].includes(innerWidth)){
          for(const p of data.passages){
            for(const [school,lesson] of Object.entries(p.lessons)){
              for(const key of innerWidth===961?[lesson.key]:Object.keys(data.readingFocus)){
                const route='#reading/'+key+'/'+p.id+'?school='+school;
                history.replaceState(null,'',route);
                window.dispatchEvent(new HashChangeEvent('hashchange'));
                const card=select('.lesson-card');
                const material=card.querySelector('.lesson-material');
                if(material)material.open=true;
                checkNotes(route,p[key].evidence);
                const fields={focus:lesson.focus,question:lesson.question,check:lesson.check,
                  setup:lesson.setup,next:lesson.reveal?.question};
                const invalid=Object.entries(fields).some(([name,value])=>{
                  const el=card.querySelector('.lesson-'+name);
                  return value?!el?.textContent.includes(value):!!el;
                });
                const same=lesson.key===key;
                if(invalid||card.dataset.school!==school||card.scrollWidth>card.clientWidth+1||
                   select('#article').scrollWidth>select('#article').clientWidth+1||
                   !!select('.demonstration + .reading-evidence + .reading-lesson')===same||
                   !!material!==!!lesson.material||lesson.material?.lines.some(l=>!material.textContent.includes(l))||
                   !!card.querySelector('.first-link')!==!!lesson.reveal||
                   !card.querySelector('a[href="#'+lesson.code+'"]')||
                   select('.reading-list [aria-current]').hash!==route||
                   select('.reading-questions [aria-current]').hash!==route||
                   document.querySelectorAll('.lesson-card').length!==1)failures.push(route);
              }
            }
          }
        }
        return failures;
      });
      assert.deepEqual(invalid,[],width+'px '+invalid.join(' '));
    }
    await require('./reading-lessons.cjs')(p,url);
    assert.deepEqual(errors,[]);
    console.log('읽기 세부 기능 150개 · 교사용 관찰 메모 300개 · 읽기 전 안내 8개 · 학교급별 발문 90개 · 9개 화면 폭 · 갈래 비교, 질문 전환, 검색, 기준과 문헌 연결 검증 완료');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
