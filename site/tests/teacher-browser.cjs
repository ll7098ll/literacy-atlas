const assert=require('node:assert/strict');
const start=require('./render.cjs');
(async()=>{
 const {page:p,browser,url,errors,shot}=await start();
 const count=s=>p.locator(s).count(), text=s=>p.locator(s).first().innerText();
 const goto=async hash=>{
   await p.goto(url+'#'+encodeURI(hash));await p.waitForTimeout(70);
 };
 const click=async s=>{await p.locator(s).first().click();await p.waitForTimeout(70)};
 const overflow=()=>p.evaluate(()=>['html','header','#finder','#catalog','#article','.tabs','dialog[open]'].filter(s=>{
    const el=document.querySelector(s);
    return el && el.scrollWidth>el.clientWidth+1;
 }));
 const cells='#finder table tbody tr td:not(:last-child) a';
 const rows='.row[data-code]';
 const standard=async code=>assert.equal(await text('#article .std-head h1'),code);
 try{
   assert.equal(await count('#finder .comprehension-link'),3);
   assert.equal(await text('#finder h1'),'문해력 도감');
   assert.equal(await count('.bar nav [aria-current]'),0);
   assert.equal(await count('.level-link'),3);
   assert.equal(await count('#intro-book a'),2);
   await shot('teacher-intro');
   await click('#example-0');
   assert.equal(await count(rows),5);
   await p.goBack();await p.waitForSelector('#example-0:focus');
   await click('.sample-left');await standard('6국02-01');
   await click('.brand');await click('.sample-right');
   assert.equal(await text('#article h1'),'글의 구조와 요지 찾기');
   await click('.brand');await click('.level-link[href$="school=high"]');
   assert.equal(await count(cells),12);
   await click('.brand');await click('.comprehension-link');
   assert(await p.isVisible('.reading-menu'));
   await click('.brand');await click('.intro-section-title a[href="#standards"]');
   await click('#nav-s');
   assert.equal(await text('#finder h1'),'성취기준 찾기');
   assert.equal(await count(cells),36);
   assert.equal(await count('#finder .track > a'),9);
   assert.deepEqual(await p.locator('#finder .tabs small').allTextContents(),['257','87','51','119']);
   assert(await p.isVisible('#q'));assert(!await p.isVisible('#open-search'));
   await shot('teacher-home');
   await click('#nav-f');
   assert.equal(await count('.matrix a'),36);
   assert.equal(await count('.decision'),8);
   assert.equal(await text('#article h1'),'글의 구조와 요지 찾기');
   await shot('teacher-functions');
   await click('#tile-D2');
   assert((await text('#article h1')).includes('추론'));
   await click('#article .tabs a[href$="/voice"]');
   assert.equal(await count('blockquote'),2);
   await click('#article .tabs a[href$="/growth"]');
   assert.equal(await count('.growth li'),3);assert.equal(await count('.error'),2);
   await click('#article .tabs a[href$="/links"]');
   assert.equal(await count('.standards-for>a'),38);
   await click('.standards-for a[href="#6국02-02"]');
   await standard('6국02-02');
   await p.goBack();await p.waitForSelector('.standards-for');
   await click('#tile-D3');await click('#article .tabs a[href$="/voice"]');await shot('teacher-voice');
   await click('#article .tabs a[href$="/research"]');
   assert.equal(await count('.source'),28);
   await p.selectOption('#source-set','all');assert.equal(await count('.source'),80);
   await p.selectOption('#level','초록');assert.equal(await count('.source'),55);
   await p.fill('#ref-query','K40');assert.equal(await count('.source'),1);
   assert.match(await text('.source'),/댓글/);
   await p.selectOption('#level','');await p.fill('#ref-query','K03');assert.equal(await count('.source'),1);
   await p.keyboard.press('Tab');await p.keyboard.press('/');
   await p.fill('#query','[6국0201]');assert.equal(await count('.hit'),1);
   await p.keyboard.press('Enter');await p.waitForSelector('.std-head');
   await standard('6국02-01');await shot('teacher-standard');
   await click('.phrase h3 a');await p.waitForSelector('#judge-4.highlight');
   assert((await text('#judge-4 h3')).includes('관계의 방향'));
   assert(await p.evaluate(()=>document.querySelector('#judge-4').getBoundingClientRect().top>=document.querySelector('#article .tabs').getBoundingClientRect().bottom));
   await shot('teacher-decision');await click('#article .return');await standard('6국02-01');
   assert.equal(await count('.official .fold[open]'),1);
   assert(await p.isVisible('.official .fold:first-of-type[open] p'));
   await click('#compare');assert.equal(await count('.columns>div'),2);
   assert((await text('#comparison')).includes('9국02-02'));
   await shot('teacher-compare');
   await p.selectOption('#partner','4국02-02');assert((await text('#comparison')).includes('4국02-02'));
   await p.keyboard.press('Escape');
   await click('#nav-s');
   await click('#finder .tabs a[href*="school=middle"]');
   assert.equal(await count(cells),6);assert.equal(await count('#finder .track > a'),0);
   await click('#finder thead a:has-text("읽기")');
   assert.equal(await count(rows),8);
   await p.selectOption('#skill','D3');
   await p.waitForSelector('#skill option[value="D3"]:checked',{state:'attached'});
   assert.deepEqual(await p.locator(rows).evaluateAll(els=>els.map(e=>e.dataset.code)),
     await p.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent).standards
       .filter(k=>k.grade==='중학교'&&k.domain==='읽기'&&k.ids.includes('D3')).map(k=>k.code)));
   await click('.row[data-code="9국02-02"]');await standard('9국02-02');
   await click('.official .fold:last-of-type summary');
   assert((await text('.note-block')).includes('53쪽'));
   await p.fill('#q','6국0201');await p.press('#q','Enter');await p.waitForSelector('.no-results');
   assert.equal(await count(rows),0);assert(!await p.isVisible('.std-head'));
   await click('#reset');assert.equal(await count(cells),36);assert.equal(await p.inputValue('#q'),'');
   await click('#finder .school-line > a');assert.equal(await count(rows),257);
   await goto('standards?area=읽기');assert.equal(await count(rows),29);
   await p.fill('#q','요약');await p.press('#q','Enter');
   await p.waitForFunction(selector=>document.querySelectorAll(selector).length===2,rows);
   assert.deepEqual(await p.locator(rows).evaluateAll(els=>els.map(e=>e.dataset.code)),['6국02-01','9국02-02']);
   assert(!decodeURIComponent(p.url()).includes('요약'));
   await click('#clear');assert.equal(await count(rows),29);
   await click('#nav-f');
   await click('#open-search');await p.fill('#query','zzzz');assert.equal(await count('.hit'),0);
   // Compare search result sets, including each branch of 평가적 이해.
   const readingHits=async term=>{
     await p.fill('#query',term);
     return (await p.locator('.hit[href^="#reading/"] b').allTextContents()).sort();
   };
   const samples=await p.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent).passages);
   const branches=['appreciative','critical','creative'];
   for(const [term,keys] of [
     ['평가적 이해',branches],['감상적 읽기',['appreciative']],['비판적 읽기',['critical']],['창의적 읽기',['creative']]
   ]){
     assert.deepEqual(await readingHits(term),samples.flatMap(p=>keys.map(k=>p[k].name)).sort(),term);
   }
   const chart=samples.find(p=>p.id==='chart');
   assert.deepEqual(await readingHits('65권'),['literal','inferential',...branches].map(k=>chart[k].name).sort());
   await p.fill('#query',chart.creative.name);await p.press('#query','Enter');
   await p.waitForSelector('.passage table');
   assert.equal(await text('#article h1'),chart.creative.name);
   assert.deepEqual(await p.locator('.passage table tr').evaluateAll(rows=>
     rows.map(row=>Array.from(row.cells,cell=>cell.textContent))),chart.table);
   await click('#open-search');
   await p.fill('#query','D3');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
   await p.waitForSelector('.decision');assert.equal(await count('.decision'),8);
   await goto('view=map&chart=goals&goal=B2c');assert((await text('#article h1')).includes('음절'));
   await goto('item=k/4국04-04');await standard('4국04-04');
   await goto('view=skills&skill=D3&code=6국02-01');await standard('6국02-01');
   await goto('item=p/1');assert.equal(await count('.legacy'),1);
   console.log('Search, filters, comparison, official text and legacy URLs passed');
   for(const [w,h] of [[320,640],[360,740],[390,844],[600,900],[768,1140],[961,720],[1152,860],[1280,768],[1440,960]]){
     await p.setViewportSize({width:w,height:h});
     for(const loc of ['functions','D3','S4/voice','E3/growth','D3/research','standards','standards?school=middle&area=읽기','9국02-02','12문영01-10']){
       await goto(loc);
       assert.deepEqual(await overflow(),[],w+' '+loc+' '+await overflow());
       if(w===390&&loc==='standards')await shot('teacher-mobile');
       if(w===390&&loc==='functions')await shot('teacher-mobile-functions');
       if(w===390&&loc==='D3')await shot('teacher-small');
       if(w===320&&loc==='9국02-02')await shot('teacher-smallest');
       if(w===1280&&loc==='D3/research')await shot('teacher-research');
     }
     await click('#compare');assert.deepEqual(await overflow(),[],w+' compare');
     await p.keyboard.press('Escape');
   }
   await p.setViewportSize({width:390,height:844});
   await goto('functions');await click('#tile-S4');assert((await text('#article h1')).includes('복합양식'));
   await click('.back');await p.waitForSelector('#tile-S4[aria-current]');
   await click('#nav-s');await click('#finder .mobile .tiles .tilegrid a');
   assert.equal(await count(rows),5);
   await click('.row[data-code="2국01-01"]');await standard('2국01-01');
   await click('#back');await p.waitForSelector('.row[data-code="2국01-01"]:focus');
   await goto('standards?school=middle&list=1');assert.equal(await count(rows),51);
   await click(rows);await standard('9국01-01');
   console.log('Responsive layouts and mobile return passed');
   await p.setViewportSize({width:1440,height:900});await goto('D3');
   const audit=await p.evaluate(()=>{
     const data=JSON.parse(document.querySelector('#atlas-data').textContent);
     const invalid=[];
     const views=[...Object.keys(data.skills).flatMap(k=>['','/voice','/growth','/links','/research'].map(t=>k+t)),...data.standards.map(t=>t.code)];
     for(const id of views){
       history.replaceState(null,'','#'+id);window.dispatchEvent(new HashChangeEvent('hashchange'));
       const [key,view]=id.split('/'),s=data.skills[key];
       if(document.querySelector('#article h1')?.textContent!==(s?s.title:key))invalid.push(id);
       if(s&&(!view&&document.querySelectorAll('.decision').length!==s.decisions.length
         ||view==='voice'&&document.querySelectorAll('blockquote').length!==2
         ||view==='links'&&!document.querySelector('.standards-for a')
         ||view==='research'&&!document.querySelector('.source')))invalid.push(id);
       if(!s&&(document.querySelectorAll('.parts h3').length<2||
          document.querySelector('.row[aria-current]')?.dataset.code!==key))invalid.push(id);
     }
     return {size:views.length,invalid};
   });
   assert.deepEqual(audit,{size:437,invalid:[]});assert.deepEqual(errors,[]);
   console.log('All 437 reading views rendered without errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

