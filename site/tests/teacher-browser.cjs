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
   for(const [school,standardCode,skill,other] of [
     ['middle','9국02-06','F3','10공국2-02-02'],
     ['high','10공국1-02-01','G1','9국02-05'],
     ['primary','6국02-01','D3','9국02-02']
   ]){
     await click('.brand');await click('[data-sample="'+school+'"]');
     if(school==='middle')assert.match(await text('.sample-right .book-copy'),/도서관 이용/);
     await click('.sample-right');
     assert.equal(await count('.school-example[data-school="'+school+'"]'),1);
     assert.equal(await count('#tile-'+skill+'[aria-current]'),1);
     await p.goBack();await click('.sample-left');await standard(standardCode);
     await click('#compare');
     assert.equal(await p.inputValue('#partner'),other);
     for(const [level,n] of [['primary',87],['middle',51],['high',119]]){
       await p.selectOption('#partner-school',level);
       assert.equal(await count('#partner option'),n-Number(level===school));
     }
     await p.keyboard.press('Escape');
   }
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
   assert.equal(await count('.standards-for>a'),37);
   await click('.standards-for a[href="#6국02-02"]');
   await standard('6국02-02');
   await p.goBack();await p.waitForSelector('.standards-for');
   await click('#tile-D3');await click('#article .tabs a[href$="/voice"]');await shot('teacher-voice');
   await click('#article .tabs a[href$="/research"]');
   assert.equal(await count('.source'),28);
   await p.selectOption('#source-set','all');assert.equal(await count('.source'),97);
   for(const school of ['primary','middle','high']){
     await p.selectOption('#ref-school',school);
     const expected=await p.evaluate(level=>JSON.parse(document.querySelector('#atlas-data').textContent).refs
       .filter(r=>r.schools?.includes(level)).length,school);
     assert.equal(await count('.source'),expected);
   }
   await p.selectOption('#ref-school','');
   await p.selectOption('#level','본문 일부');assert.equal(await count('.source'),29);
   for(const [id,other] of [['K32','K50'],['K50','K32']]){
     await p.fill('#ref-query',id);
     assert.equal(await count('.source'),1);
     assert((await text('.source summary')).includes(id));
     const limit=await text('.source dd:last-child');
     assert(limit.includes(other)&&limit.includes('표본'),id);
   }
   await p.fill('#ref-query','');
   await p.selectOption('#level','초록');assert.equal(await count('.source'),55);
   await p.fill('#ref-query','K40');assert.equal(await count('.source'),1);
   assert.match(await text('.source'),/댓글/);
   await p.selectOption('#level','');await p.fill('#ref-query','K03');assert.equal(await count('.source'),1);
   await p.keyboard.press('Tab');await p.keyboard.press('/');
   const teaching=await p.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent)
     .standards.find(t=>t.code==='6국02-01').guide.teaching);
   await p.fill('#query',teaching.slice(0,22));
   assert.equal(await count('.hit[href="#6국02-01"]'),1);
   await p.fill('#query','[6국0201]');assert.equal(await count('.hit'),1);
   await p.keyboard.press('Enter');await p.waitForSelector('.std-head');
   await standard('6국02-01');await shot('teacher-standard');
   await click('.phrase h3 a');await p.waitForSelector('#judge-4.highlight');
   assert((await text('#judge-4 h3')).includes('관계의 방향'));
   assert(await p.evaluate(()=>document.querySelector('#judge-4').getBoundingClientRect().top>=document.querySelector('#article .tabs').getBoundingClientRect().bottom));
   await shot('teacher-decision');await click('#article .return');await standard('6국02-01');
   assert.equal(await count('.official .fold[open]'),1);
   assert(await p.isVisible('.official .fold:first-of-type[open] p'));
   for(const id of ['guide-title','guide-thinking','guide-teaching','guide-attainment','guide-parts','guide-review']){
     await click('[data-jump="'+id+'"]');
     assert.equal(await p.evaluate(()=>document.activeElement.id),id);
     assert(await p.locator('#'+id).evaluate(el=>el.getBoundingClientRect().top>=0&&el.getBoundingClientRect().top<innerHeight));
   }
   await click('#compare');assert.equal(await count('.columns>div'),2);
   assert((await text('#comparison')).includes('9국02-02'));
   assert(await p.evaluate(()=>{
     const {standards}=JSON.parse(document.querySelector('#atlas-data').textContent);
     return ['6국02-01','9국02-02'].every((code,i)=>{
       const {meaning,attainment}=standards.find(t=>t.code===code).guide;
       const content=document.querySelectorAll('#comparison .columns>div')[i].textContent;
       return content.includes(meaning)&&content.includes(attainment);
     });
   }));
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
   for(const [q,n] of [['초5 읽기',5],['중2 매체',6],['고2 독서와 작문',15]]){
     await p.fill('#query',q);assert.equal(await count('.hit'),n,q);
   }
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
       if(loc==='9국02-02' && (w===320 || w===390)){
         for(const id of ['guide-thinking','guide-teaching','guide-attainment','guide-review']){
           await click('[data-jump="'+id+'"]');
           assert(await p.locator('#'+id).evaluate(el=>{
             const r=el.getBoundingClientRect(), bar=document.querySelector('#back').getBoundingClientRect();
             return document.activeElement===el && r.top>=bar.bottom && r.bottom<innerHeight;
           }),w+' '+id);
         }
       }
       if(w===1280&&loc==='D3/research')await shot('teacher-research');
     }
     await click('#about');
     const guide=p.locator('#modal[open] .explain');
     const release=guide.getByRole('link',{name:'v2.0.0 정식 릴리스',exact:true});
     const zip=guide.getByRole('link',{name:'오프라인 ZIP 다운로드',exact:true});
     assert(await release.isVisible() && await zip.isVisible(),w+' 도감 안내');
     assert.equal(await release.getAttribute('href'),'https://github.com/ll7098ll/literacy-atlas/releases/tag/v2.0.0');
     assert.equal(await zip.getAttribute('href'),'https://github.com/ll7098ll/literacy-atlas/releases/download/v2.0.0/literacy-atlas-v2.0.0.zip');
     assert.deepEqual(await overflow(),[],w+' 도감 안내');
     await p.keyboard.press('Escape');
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
       const hrefs=sel=>Array.from(document.querySelectorAll(sel),a=>a.getAttribute('href')).join('|');
       if(!s){
         const t=data.standards.find(t=>t.code===key);
         const guide=Array.from(document.querySelectorAll('[data-guide]'));
         if(guide.length!==5||guide.some((el,i)=>el.dataset.guide!==Object.keys(t.guide)[i]||
            el.querySelector('p').textContent!==t.guide[el.dataset.guide]))invalid.push(key+' guide');
         const course=data.courses.find(c=>c.grade===t.grade);
         if(hrefs('.guide-sources .pdf')!==[data.groups[t.groupKey].structure,course.teaching,course.assessment]
           .map(n=>encodeURIComponent(data.book)+'#page='+n).join('|'))invalid.push(key+' guide sources');
         if(hrefs('.level-source .pdf')!==data.guideSources[t.levelRef.source].url+'#page='+t.levelRef.page)invalid.push(key+' level');
         const links=t.parts.flatMap(([,k,,ns])=>ns.map(n=>'#'+k+'/j'+n+'?from='+key));
         if(hrefs('.parts .go-to a')!==links.join('|'))invalid.push(key+' links');
         if(Array.from(document.querySelectorAll('.review p'),p=>p.textContent).join('|')!==
            [t.review.evidence,t.review.caution].join('|'))invalid.push(key+' review');
       }else if(!view){
         s.decisions.forEach((_,i)=>{
           const expected=data.standards.filter(t=>t.parts.some(([,k,,ns])=>k===key&&ns.includes(i+1)));
           if(hrefs('#judge-'+(i+1)+' .decision-links a')!==expected.map(t=>'#'+t.code).join('|'))
             invalid.push(key+' reverse '+(i+1));
         });
       }
     }
     return {size:views.length,invalid};
   });
   assert.deepEqual(audit,{size:437,invalid:[]});assert.deepEqual(errors,[]);
   console.log('All 437 reading views rendered without errors');
   for(const width of [320,1280]){
     await p.setViewportSize({width,height:844});
     const failures=await p.evaluate(()=>{
       const data=JSON.parse(document.querySelector('#atlas-data').textContent),bad=[];
       const $=s=>document.querySelector(s);
       const levels=new Map(data.courses.map(c=>[c.grade,c.grade.startsWith('초등')?'primary':c.grade==='중학교'?'middle':'high']));
       for(const [id,{practice:ex}] of Object.entries(data.skills)){
         if(!ex)continue;
         const route='#'+id+'/practice?school=middle';
         history.replaceState(null,'',route);window.dispatchEvent(new HashChangeEvent('hashchange'));
         const el=$('.skill-practice[open]');
         if(!el||el.scrollWidth>el.clientWidth+1||$('#article').scrollWidth>$('#article').clientWidth+1||
            el.querySelectorAll('.answer-pair h3').length!==2||
            el.querySelector('.answer-pair > div:first-child p')?.textContent!==ex.partial||
            el.querySelector('.answer-pair > div:last-child p')?.textContent!==ex.answer||
            document.querySelectorAll('#article .decision .practice-link').length!==ex.targets.length||
            !Object.values(ex).every(v=>typeof v!=='string'||el.textContent.includes(v))||
            el.querySelectorAll('a').length!==ex.targets.length||
            !ex.targets.every(n=>el.querySelector('a[href="#'+id+'/j'+n+'?school=middle"]')&&
              $('#judge-'+n+' .practice-link')?.getAttribute('href')===route))bad.push(route);
       }
       for(const [id,s] of Object.entries(data.skills))for(const [school,ex] of Object.entries(s.examples)){
         const expected=data.standards.filter(t=>levels.get(t.grade)===school&&t.ids.includes(id)).map(t=>t.code);
         for(const [part,value] of [['',ex.focus],['',ex.material?.text],['/growth',ex.retry]]){
           if(!value)continue;
           const route='#'+id+part+'?school='+school;
           $('#query').value=value.replace(/\s+/g,' ');
           $('#query').dispatchEvent(new Event('input',{bubbles:true}));
           if(!$('#results .hit[href="'+route+'"]'))bad.push('search '+route+' '+value);
         }
         for(const [part,field] of [['','check'],['/voice','voice'],['/growth','hint'],['/links','']]){
           const route='#'+id+part+'?school='+school;
           history.replaceState(null,'',route);window.dispatchEvent(new HashChangeEvent('hashchange'));
           if($('#article').scrollWidth>$('#article').clientWidth+1)bad.push(route);
           if(field){
             const el=$('.school-example');
             const material=el.querySelector('.task-material'),retry=el.querySelector('.task-retry');
             if(!el.querySelector('.task-focus')?.textContent.includes(ex.focus)||
                (ex.material?(!material||material.open!==(ex.material.stage==='initial')||
                  material.querySelector('.task-source')?.textContent!==ex.material.text):material)||
                (field==='hint'?(!retry?.open||retry.querySelector('p')?.textContent!==ex.retry):retry))bad.push(route);
             if(el.dataset.school!==school||!el.textContent.includes(ex.question)||!el.textContent.includes(ex[field])||
               (ex.code?!el.querySelector('a[href="#'+ex.code+'"]'):!el.textContent.includes('응용 예시')))bad.push(route);
           }else{
             const codes=Array.from(document.querySelectorAll('.standards-for a'),a=>a.getAttribute('href').slice(1));
             if(codes.sort().join()!==expected.sort().join()||!codes.length&&!$('.empty a'))bad.push(route);
           }
         }
       }
       return bad;
     });
     assert.deepEqual(failures,[],width+'px '+failures.join(' '));
   }
   await goto('G1/voice?school=high');await shot('teacher-school-high');
   await click('#article .school-nav a[href*="school=middle"]');
   assert.equal(await count('.school-example[data-school="middle"]'),1);
   assert.equal(await text('#article .tabs [aria-current]'),'사고구술');
   assert.deepEqual(errors,[]);
   console.log('Verified 108 school examples across four tabs on desktop and mobile');
   await goto('S3?school=middle');
   assert.equal(await count('.skill-practice[open]'),0);
   await click('#open-search');await click('[data-term="학생 수행 비교"]');
   assert.equal(await count('.hit[href*="/practice"]'),32);
   await p.fill('#query','연극에서 작은 역을 맡은 친구');
   await click('.hit[href="#S3/practice?school=middle"]');
   assert(await p.isVisible('.skill-practice[open] .answer-pair'));
   await click('.skill-practice .practice-link');
   assert(await p.isVisible('#judge-10.highlight'));
   await click('#judge-10 .practice-link');
   assert(await p.isVisible('.skill-practice[open] .answer-pair'));
   await goto('B1?school=primary');
   await click('#open-search');await p.fill('#query','니은, 미음');
   await click('.hit[href="#B1/practice?school=primary"]');
   const toggle=p.locator('.skill-practice summary');
   await toggle.press('Enter');assert.equal(await count('.skill-practice[open]'),0);
   await toggle.press('Space');assert(await p.isVisible('.skill-practice[open] .answer-pair'));
   for(const n of [2,3]){
     await click('.skill-practice a[href="#B1/j'+n+'?school=primary"]');
     assert(await p.isVisible('#judge-'+n+'.highlight'));
     await click('#judge-'+n+' .practice-link');
     assert(await p.isVisible('.skill-practice[open] .answer-pair'));
     assert.equal(await count('.school-example[data-school="primary"]'),1);
   }
   assert.deepEqual(errors,[]);
   console.log('Verified 32 practice examples, search, keyboard and two-way links');
   for(const [skill,level,term] of [['F1','primary','수목원 운영 안내'],['G3','middle','행인 15명이 보인다']]){
     await click('#open-search');await p.fill('#query',term);
     await click('.hit[href="#'+skill+'?school='+level+'"]');
     const later=p.locator('.school-example .after-choice');
     assert.equal(await later.locator('.task-source').isVisible(),false);
     assert.equal(await later.locator('.task-note').isVisible(),false);
     await later.locator('summary').press('Enter');
     assert(await later.locator('.task-source').isVisible());
     await later.locator('summary').press('Space');
     assert.equal(await later.locator('.task-source').isVisible(),false);
   }
   await click('#open-search');await p.fill('#query','별도 표본의 B 조사');
   await click('.hit[href="#F2/growth?school=middle"]');
   assert(await p.isVisible('.school-example .task-retry[open] p'));
   assert.deepEqual(errors,[]);
   console.log('Verified material timing, keyboard and retry search');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

