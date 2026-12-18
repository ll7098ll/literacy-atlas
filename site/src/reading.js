// Keep the text fixed when changing the question, or the question type fixed when comparing genres.
function createReading(db, {esc, norm, icon, right, current, pad, shortBar, pdf, records, modal, dialogHeader, select, schools, schoolOf, exampleFields}){
  const {readingTypes, readingFocus, passages, skills, refs, genreGroups}=db;
  const {literal,inferential,evaluative}=readingTypes;
  const branches=evaluative.branches;
  const modes={literal,inferential,...branches};
  const keys=Object.keys(modes);
  const parent=key=>Object.hasOwn(branches,key)?'evaluative':key;
  const levels=Object.keys(schools).filter(k=>k!=='all');
  const levelQuery=school=>school?'?school='+school:'';
  function url(key,p,{group,focus,school}={}){
    const params=new URLSearchParams();
    if(group)params.set('group',group);
    if(focus)params.set('focus',focus.id);
    if(levels.includes(school))params.set('school',school);
    return 'reading/'+key+(p?'/'+p.id:'')+(params.size?'?'+params:'');
  }
  const inGroup=({group,focus})=>passages.filter(p=>(!group||p.group===group)&&(!focus||focus.passages.includes(p.id)));
  const focusOf=(key,p)=>readingFocus[key].find(f=>f.passages.includes(p.id));
  const facetOf=(focus,p)=>focus.facets.find(item=>item.passages.includes(p.id));
  // Keep all five questions available for each passage. A school adds a
  // follow-up, not a recommended grade or a restriction on the text.
  const ordered=(key,scope)=>{
    const items=inGroup(scope);
    const match=p=>p.lessons[scope.school].key===key;
    return scope.school?items.sort((a,b)=>Number(match(b))-Number(match(a))):items;
  };
  const changeMode=({group,school})=>({group,school});
  function resolve(key,id,params){
    const selected=passages.find(p=>p.id===id);
    // Previously shared evaluative examples were all critical-reading tasks.
    if(key==='evaluative')key=selected?'critical':'appreciative';
    if(!Object.hasOwn(modes,key))key='literal';
    let group=params.get('group');
    if(!Object.hasOwn(genreGroups,group)||(selected&&selected.group!==group))group='';
    let focus=readingFocus[key].find(f=>f.id===params.get('focus'));
    if(focus&&(!inGroup({group,focus}).length||(selected&&!focus.passages.includes(selected.id))))focus=null;
    const level=params.get('school');
    const scope={group,focus,school:levels.includes(level)?level:''};
    const lesson=selected?.lessons[scope.school];
    const first=params.get('first')==='1'&&lesson?.key===key&&!!lesson.reveal;
    return {key,scope,passage:selected||ordered(key,scope)[0],isList:!selected,first};
  }
  const rows=keys.flatMap(key=>passages.map(p=>({key,p,task:p[key],type:modes[key]})));
  const searchRows=rows.map(({key,p,task,type})=>{
    const label=task.name, sub=type.name+' · '+p.genre+' · '+p.title;
    const umbrella=parent(key)==='evaluative'?[evaluative.name,...evaluative.aliases]:[];
    const f=focusOf(key,p);
    const facet=facetOf(f,p);
    const main=norm([p.genre,type.name,...type.aliases,...umbrella,genreGroups[p.group],f.name,facet.name,label].join(' '));
    const entries=Object.entries(p.lessons).filter(([,example])=>example.key===key);
    const examples=exampleFields(Object.fromEntries(entries));
    const prompts=Object.values(examples).flatMap(fields=>fields.core);
    const {seen,after,setup,...answers}=task.evidence;
    const base=main+norm([sub,p.focus,f.prompt,facet.cue,p.text,...(p.table||p.routes||[]).flat(),task.action,task.question,task.voice,task.check,
      ...Object.values(answers),...Object.values(task.alignment||{}),...Object.values(task.refNotes||{})].join(' '));
    const folds={
      notes:seen&&after?norm(['교사용 관찰 메모','첫 답에서 확인한 점',seen,'다시 물은 뒤 살필 점',after].join(' ')):'',
      setup:setup?norm('읽기 전 안내 '+setup):''
    };
    const text=base+folds.notes+folds.setup+prompts.join('');
    return {id:url(key,p),label,sub,main,text,mark:type.icon,examples,base,folds};
  });

  function menu(active='',p,scope={}){
    const main=parent(active);
    return `<nav class="reading-menu" aria-label="읽기 이해별 세부 기능">${Object.entries(readingTypes).map(([key,type])=>{
      const target=key!=='evaluative'||!active?key:main===key?active:'appreciative';
      return `<a href="#${url(target,p,target===active?scope:changeMode(scope))}"${current(key===main)}>
        ${icon(type.icon)}<b>${type.name}</b><small>${type.short}</small></a>`;
    }).join('')}</nav>`;
  }

  function lessonSchools(key,p,scope){
    return `<nav class="school-nav lesson-schools" aria-label="${p?'이 글의 발문':'읽기 예문 목록'} 학교급">${['',...levels].map(level=>
      `<a href="#${url(key,p,{...scope,school:level})}"${current(level===scope.school)}>${schools[level||'all']}</a>`).join('')}</nav>`;
  }
  function catalog(key,selected,scope){
    const {group,focus,school}=scope;
    const type=modes[key], visible=ordered(key,scope);
    const matching=school?visible.filter(p=>p.lessons[school].key===key).length:0;
    const heading=i=>{
      if(!school)return '';
      if(i===0&&matching)return `<h3>${schools[school]} · ${type.name} 발문 ${matching}편</h3>`;
      if(i===matching)return `<h3>${schools[school]} · 다른 읽기 방식으로 이어 묻기</h3>`;
      return '';
    };
    const options=[null,...readingFocus[key]].flatMap(f=>{
      const total=inGroup({group,focus:f}).length;
      const label=f?f.name:type.name+' 전체';
      return total?[[url(key,null,{group,focus:f,school}),label+' ('+total+')']]:[];
    });
    const subnav=parent(key)==='evaluative'?`<nav class="reading-branches" aria-label="평가적 이해의 세 가지 읽기">
      ${Object.entries(branches).map(([k,b])=>`<a href="#${url(k,selected,k===key?scope:changeMode(scope))}"${current(k===key)}>${b.name}</a>`).join('')}</nav>`:'';
    return `<div class="index-title"><h2>읽기 이해로 찾기</h2><a class="flat" href="#functions${levelQuery(school)}">전체 기능 색인 ${right}</a></div>
      ${menu(key,selected,scope)}${subnav}
      <p class="type-guide">${type.description}</p>
      ${lessonSchools(key,null,scope)}
      <nav class="genre-filter" aria-label="갈래별 예문">${Object.entries({'':'전체',...genreGroups}).map(([id,name])=>
        `<a href="#${url(key,null,{group:id,focus:inGroup({group:id,focus}).length?focus:null,school})}"${current(id===group)}>${name}</a>`).join('')}</nav>
      <div class="reading-heading">
        ${select('reading-focus','사고의 초점으로 좁히기',options,url(key,null,scope))}
        <a class="flat" href="#standards?skill=${key}${school?'&amp;school='+school:''}">관련 성취기준 ${right}</a></div>
      <div class="reading-list">${visible.map((p,i)=>`${heading(i)}<a href="#${url(key,p,scope)}"${current(p===selected)}>
        <span>${pad(passages.indexOf(p)+1)}</span><small>${esc(p.genre)}</small><b>${focus?`<em>${esc(facetOf(focus,p).name)}</em>`:''}${esc(p[key].name)}</b>${right}</a>`).join('')}</div>
      <p class="index-note">글 한 편을 열어 사실·추론·감상·비판·창의 질문을 바꿔 읽어 보세요.</p>`;
  }

  function visual(p,label=p.title){
    if(p.routes)return `<ul class="route-map" aria-label="주말 버스 노선">${p.routes.map(([line,...stops])=>
      `<li><b>${esc(line)}</b>${stops.map(s=>`<span>${esc(s)}</span>`).join(' → ')}</li>`).join('')}</ul>`;
    if(!p.table)return '';
    const [head,...body]=p.table;
    return `<table aria-label="${esc(label)}"><thead><tr>${head.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead>
      <tbody>${body.map(([label,...values])=>`<tr><th scope="row">${esc(label)}</th>${values.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function passage(p){
    return `<section class="passage">
      <h2><span>${esc(p.genre)}</span>${esc(p.title)}</h2>
      <p>${esc(p.text)}</p>${visual(p)}
      <div class="genre-focus"><b>읽을 때</b>${esc(p.focus)}</div>
    </section>`;
  }
  function bibliography(ids,skill,school,task){
    return ids.map(id=>{
      const ref=refs.find(r=>r.id===id);
      const link=`<a class="flat" href="#${skill}/research?all=1&amp;q=${id}${school?'&amp;school='+school:''}">${id} · ${esc(ref.who)}${right}</a>`;
      if(!task)return link;
      const note=task.refNotes[id];
      const cited=id==='P01'?task.standards.filter(code=>note.includes(code)):[];
      const pages=[...new Set(cited.map(code=>records[code].page))];
      const text=cited.reduce((html,code)=>html.replaceAll(code,`<span class="reference-code">${code}</span>`),esc(note));
      const source=pages.length?`<div class="reference-pages">성취기준 원문 ${pages.map(page=>pdf(page)).join(' ')}</div>`:'';
      return `<div class="reading-reference">${link}<p class="reference-note">${text}</p>${source}</div>`;
    }).join('');
  }
  function rationale(school){
    return `<details class="fold reading-guide"><summary>세 가지 이해와 다섯 가지 질문을 나눈 근거</summary>
      <p>초등학교에서는 <a class="flat" href="#2국02-03">[2국02-03]</a>의 중심 내용 확인과 <a class="flat" href="#6국02-02">[6국02-02]</a>의 생략된 내용 추론을 견주어 보세요. 중학교에서는 <a class="flat" href="#9국02-03">[9국02-03]</a>의 의도·관점 추론과 <a class="flat" href="#9국02-04">[9국02-04]</a>의 자료 평가에 각각 어떤 단서가 필요한지 살펴볼 수 있습니다.</p>
      <p>직접 적힌 말을 확인하면 사실적 이해, 여러 단서를 이어 숨은 뜻을 구성하면 추론적 이해로 봅니다. 교육과정의 <a class="flat" href="#12독작01-03">[12독작01-03]</a> 해설은 두 독해를 구분하고, <a class="flat" href="#12독작01-04">[12독작01-04]</a>는 내용·관점·표현 등을 평가하도록 합니다. ${pdf(131,133)}</p>
      <p><a class="flat" href="#12문학01-07">[12문학01-07]</a>은 공감적·비판적·창의적 감상을, <a class="flat" href="#12문학01-08">[12문학01-08]</a>은 작품의 재구성과 창작을 다룹니다. ${pdf(143,144)}</p>
      <p>${evaluative.description} 이 분류는 수업 질문을 설계하기 위한 도감의 해석입니다.</p>
      <p>「금빛 테두리」에서 수진이가 상장을 뒤집은 <a class="flat" href="#reading/literal/story${levelQuery(school)}">순서를 확인</a>하면 사실, <a class="flat" href="#reading/inferential/story${levelQuery(school)}">그 까닭을 짐작</a>하면 추론입니다. 그 장면에서 <a class="flat" href="#reading/appreciative/story${levelQuery(school)}">내가 느낀 마음</a>을 말하면 감상, <a class="flat" href="#reading/critical/story${levelQuery(school)}">두 해석을 근거에 비추어 비교</a>하면 비판, <a class="flat" href="#reading/creative/story${levelQuery(school)}">동생의 일기로 바꾸어 쓰면</a> 창의에 초점을 둡니다.</p>
      <p>정보 글에서도 읽는 사람의 경험과 관점이 작용합니다. 예를 들어 노선도의 감상에서는 갈아탈 곳을 찾았을 때의 안도감을, 창의에서는 그림을 보기 어려운 승객에게 들려줄 안내를 다룹니다.</p>
      <p>PIRLS의 이해 과정과 PISA의 출처 평가도 참고했습니다. 여러 읽기가 겹칠 수 있고, 예문을 학년별 수준 검사로 검증하지 않았습니다.</p>
      <div class="reading-refs">${bibliography(['K35','P02','P03','K36','K37','K38','K39','K40'],'D2',school)}</div></details>`;
  }
  // Build each reading stage from the original passage. No hidden answer text or
  // teacher commentary belongs in the shared view, even when printed.
  function firstPart(p,range){
    if(range==='table')return visual(p,'주별 기록');
    const end=range==='firstParagraph'?p.text.indexOf('\n'):p.text.lastIndexOf('\n');
    return `<p>${esc(p.text.slice(0,end))}</p>`;
  }
  const firstUrl=(p,level)=>'#'+url(p.lessons[level].key,p,{school:level})+'&first=1';
  function firstReading(p,level,revealed){
    const {key,question,reveal}=p.lessons[level];
    const text=revealed?`<h2>${esc(p.title)}</h2><p>${esc(p.text)}</p>${visual(p)}`:firstPart(p,reveal.range);
    return `<article class="first-reading" data-step="${revealed?2:1}">
      <h1 tabindex="-1">${revealed?'전체 글 읽기':'처음 읽기'} <span>${revealed?2:1} / 2</span></h1>
      <div class="passage">${text}</div>
      <p class="first-question">${esc(revealed?reveal.question:question)}</p>
      <div class="first-tools">
        ${revealed?'<button id="show-first">처음 부분 다시 보기</button>':'<button id="show-next">다음 부분 보기</button>'}
        <button data-copy-first="${esc(firstUrl(p,level))}">처음 읽기 주소 복사</button>
        <a class="teacher-return" href="#${url(key,p,{school:level})}">교사용 보기로 돌아가기 ${right}</a>
      </div>
    </article>`;
  }
  function lessonMaterial(p,{title,lines,source,url}){
    const poem=(name,parts)=>`<div><b>${esc(name)}</b>
      ${parts.map((line,i)=>`<p><span>${['초장','중장','종장'][i]}</span>${esc(line)}</p>`).join('')}
    </div>`;
    const text=p.id==='sijo'
      ?`<div class="lesson-poems">
          ${poem(p.title,p.text.split('\n'))}${poem(title,lines)}
        </div>`
      :`<ol>${lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ol>`;
    return `<details class="lesson-material">
      <summary>제시 자료 · ${esc(title)}</summary>${text}
      ${source?`<p class="fine">출전 · ${esc(source)}${url?` <a href="${esc(url)}" target="_blank" rel="noopener">강의 목록 보기 (새 창)</a>`:''}</p>`:''}
    </details>`;
  }
  function lessonContent(p,level){
    const {focus,setup,material,question,reveal,check}=p.lessons[level];
    const link=reveal?esc(firstUrl(p,level)):'';
    return `<div class="lesson-content">
      <p class="lesson-focus"><b>이번에 볼 행동</b> ${esc(focus)}</p>
      ${setup?`<p class="lesson-setup"><b>수업 조건</b> ${esc(setup)}</p>`:''}
      ${material?lessonMaterial(p,material):''}
      ${reveal?`<div class="first-tools">
        <a class="first-link" href="${link}">처음 읽기 ${right}</a>
        <button data-copy-first="${link}">처음 읽기 주소 복사</button>
      </div>`:''}
      <p class="lesson-question">“${esc(question)}”</p>
      ${reveal?`<p class="lesson-next"><b>다음 부분을 읽은 뒤</b> “${esc(reveal.question)}”</p>`:''}
      <p class="lesson-check"><b>답에서 살필 점</b> ${esc(check)}</p>
    </div>`;
  }
  function lesson(key,p,scope){
    const {school}=scope;
    const examples=(school?[school]:levels).map(level=>{
      const {key:mode,code}=p.lessons[level];
      const label=modes[mode].name;
      const route=url(mode,p,{...changeMode(scope),school:level});
      const guide=mode===key?`<span>${label} · 현재 질문과 같은 방식</span>`:
        `<a class="flat" href="#${route}">${label} 시범 보기 ${right}</a>`;
      const t=records[code];
      return `<section class="lesson-card" data-school="${level}">
        <div class="lesson-heading"><h3>${schools[level]}</h3>${guide}</div>
        ${lessonContent(p,level)}
        <a class="flat" href="#${code}">${esc(t.grade)} · ${code} · ${esc(t.name)} ${right}</a>
      </section>`;
    }).join('');
    const different=school&&p.lessons[school].key!==key;
    return `<section class="reading-lesson"><h2>${different?'다른 읽기 방식으로 이어 묻기':'이 글로 이어 묻기'}</h2>
      ${lessonSchools(key,p,scope)}${examples}
      <p class="fine">학교급별로 한 가지 발문을 제안합니다. 같은 글의 다섯 질문은 어느 학교급에서나 볼 수 있습니다.</p>
    </section>`;
  }
  function distinctions(key,p,focus,school){
    const selected=facetOf(focus,p);
    const items=focus.facets.map(facet=>{
      const examples=facet.passages.map(id=>{
        const other=passages.find(row=>row.id===id);
        return other===p?`<span aria-current="page">${esc(p.genre)} · 현재 글</span>`:
          `<a href="#${url(key,other,{focus,school})}" title="${esc(other.title)}">${esc(other.genre)}</a>`;
      }).join('');
      return `<li${facet===selected?' class="here"':''}><b>${esc(facet.name)}</b><p>${esc(facet.cue)}</p><div>${examples}</div></li>`;
    }).join('');
    return `<details class="reading-facets"><summary><span>세부 초점</span> <strong>${esc(selected.name)}</strong></summary>
      <h2>${esc(focus.name)} · ${focus.facets.length}가지 구별</h2><ul>${items}</ul></details>`;
  }
  function evidence(task){
    const {answer,partial,distinction,seen,after}=task.evidence;
    return `<section class="reading-evidence">
      <h2>학생의 두 답 비교하기</h2>
      <div class="answer-pair"><div><h3>더 들어 볼 답</h3><p>“${esc(partial)}”</p></div>
        <div><h3>판단이 드러난 답</h3><p>“${esc(answer)}”</p></div></div>
      <p class="difference"><b>답에서 살필 점</b> ${esc(distinction)}</p>
      <p class="follow-up"><b>다시 묻기</b> ${esc(task.check)}</p>
      ${seen&&after?`<details class="reading-notes">
        <summary>교사용 관찰 메모</summary>
        <p class="note-seen"><b>첫 답에서 확인한 점</b> ${esc(seen)}</p>
        <p class="note-after"><b>다시 물은 뒤 살필 점</b> ${esc(after)}</p>
      </details>`:''}
      <p class="fine">두 답은 수업을 위해 따로 만든 예시입니다. 학생이 처음부터 짚은 점과 교사의 도움을 받은 뒤에 짚은 점을 구분해 보세요.</p>
    </section>`;
  }
  function body(key,p,scope){
    const type=modes[key], task=p[key], f=focusOf(key,p);
    const {school}=scope;
    const sameMode=school&&p.lessons[school].key===key;
    const label=type.name+' <i>/</i> '+pad(passages.indexOf(p)+1);
    const decisionLinks=task.links.map(target=>{
      const [id,n]=target.split('.');
      return `<a class="flat" href="#${id}/j${n}${levelQuery(school)}">${icon(id)}${esc(skills[id].decisions[n-1][0])} ${right}</a>`;
    }).join('');
    const question=k=>`<a href="#${url(k,p,k===key?scope:changeMode(scope))}"${current(k===key)}><b>${modes[k].name}</b><span>${esc(p[k].question)}</span>${right}</a>`;
    const compareButton=`<button id="compare-genre" data-mode="${key}" data-passage="${p.id}" data-school="${school}">갈래 비교</button>`;
    const priority=code=>schoolOf(records[code])===school;
    const codes=task.standards.slice().sort((a,b)=>Number(priority(b))-Number(priority(a)));
    return `<article class="reading-page">
      ${shortBar(label,'#'+url(key,null,scope),'세부 기능',compareButton)}
      <h1>${esc(task.name)}</h1>
      <p class="lead">${esc(task.action)}</p>
      ${distinctions(key,p,f,school)}
      ${task.evidence.setup?`<details class="reading-setup">
        <summary>읽기 전 안내</summary>
        <p>${esc(task.evidence.setup)}</p>
      </details>`:''}
      ${passage(p)}
      ${sameMode?lesson(key,p,scope):''}
      <div class="reading-heading"><h2>같은 글, 다섯 가지 질문</h2><span>질문을 골라 보세요</span></div>
      <nav class="reading-questions" aria-label="같은 글의 다른 질문">
        ${question('literal')}${question('inferential')}
        <h3>평가적 이해</h3>${Object.keys(branches).map(question).join('')}
      </nav>
      <section class="demonstration"><h2>교사 사고구술 <span>· ${type.name}</span></h2>
        <blockquote>“${esc(task.voice)}”</blockquote>
        ${parent(key)==='evaluative'?'<p class="fine">다른 답도 들려 달라고 해 보세요. 글의 어느 부분이 그 생각으로 이어졌는지 함께 짚어 봅니다.</p>':''}</section>
      ${evidence(task)}
      ${sameMode?'':lesson(key,p,scope)}
      <section class="reading-links">
        <h2>다른 갈래에서도 묻기</h2>
        <p>${esc(f.prompt)}</p>
        <a class="flat" href="#${url(key,null,{focus:f,school})}">${esc(f.name)} · 예문 ${f.passages.length}편 ${right}</a>
        <h2>관련 세부 판단 · ${type.name}</h2>${decisionLinks}
        <h2>관련 성취기준 · ${type.name}</h2>${codes.map(code=>`<a class="flat" href="#${code}"><b>${code}</b>${esc(records[code].grade)} · ${esc(records[code].name)} ${right}</a>
          ${task.alignment?.[code]?`<p class="alignment-note">${esc(task.alignment[code])}</p>`:''}`).join('')}
        <h2>참고한 문헌</h2><div class="reading-refs">${bibliography(task.refs,task.links[0].split('.')[0],school,task)}</div>
      </section>
      <p class="fine">예문과 교사 발화는 도감에서 구성했습니다. 성취기준은 이 판단과 관련된 예이며 글의 권장 학년을 뜻하지 않습니다.</p>
      ${rationale(school)}
    </article>`;
  }

  function compare(key,id,school){
    const first=passages.find(p=>p.id===id);
    const pairs=[['poem','news'],['story','biography'],['play','film'],['survey','experiment'],['sijo','manual'],
      ['dialogue','chat'],['fable','editorial'],['novel','review'],['essay','interview'],['comments','argument'],
      ['route','notice'],['chart','science'],['rules','mail'],['theme','ad'],['sources','explanation']];
    const partner=first[key].compareWith||pairs.find(pair=>pair.includes(id))?.find(v=>v!==id);
    const others=passages.filter(p=>p!==first);
    const choices=mode=>others.map(p=>[p.id,(focusOf(mode,first)===focusOf(mode,p)?'같은 초점 · ':'')+p.genre+' · '+p.title]);
    const types=keys.map(k=>[k,(parent(k)==='evaluative'?'평가 · ':'')+modes[k].name]);
    modal.className='compare';
    modal.innerHTML=dialogHeader('갈래별 읽기 비교')+`<div class="modal-inner">
      <div class="genre-tools">
        <label>함께 읽을 글${select('compare-passage','함께 읽을 글',choices(key),partner)}</label>
        <label>읽기 방식${select('compare-mode','읽기 방식',types,key)}</label>
      </div><div class="genre-pair" aria-live="polite"></div></div>`;
    const other=modal.querySelector('#compare-passage'), mode=modal.querySelector('#compare-mode');
    const draw=()=>{
      const k=mode.value;
      modal.querySelector('.genre-pair').innerHTML=[first,others.find(p=>p.id===other.value)].map(p=>{
        const t=p[k], extra=p.lessons[school];
        return `<div>${passage(p)}
          <small>${modes[k].name} · ${esc(facetOf(focusOf(k,p),p).name)}</small>
          <h3>${esc(t.name)}</h3><p class="compare-text">${esc(t.question)}</p>
          <blockquote>“${esc(t.voice)}”</blockquote>
          ${extra?`<h4>${schools[school]} ${extra.key===k?'발문':'다른 방식으로 이어 묻기'} · ${modes[extra.key].name}</h4>${lessonContent(p,school)}`:''}
          <a class="flat" href="#${url(k,p,{school})}">${esc(p.genre)} 해설 열기 ${right}</a></div>`;
      }).join('');
    };
    draw();
    other.onchange=draw;
    mode.onchange=()=>{
      choices(mode.value).forEach(([,name],i)=>{other.options[i].textContent=name});
      draw();
    };
    modal.showModal();
  }

  // Show only examples explicitly connected to this judgment or standard.
  function related(matches,preferred='',school){
    if(!matches.length)return '';
    const priority=row=>row.key===preferred||parent(row.key)===preferred;
    if(preferred)matches.sort((a,b)=>Number(priority(b))-Number(priority(a)));
    const links=matches.map(({key,p,type,task})=>
      `<a href="#${url(key,p,{school})}"><b>${type.name}</b><span>${esc(p.genre)} · ${esc(task.name)}</span>${right}</a>`).join('');
    const group=`<div class="reading-examples">${links}</div>`;
    return matches.length>3
      ? `<details class="fold reading-more"${preferred?' open':''}><summary>읽기 이해별 예시 ${matches.length}개</summary>${group}</details>`
      : `<section class="reading-more"><h3>읽기 이해별 예시</h3>${group}</section>`;
  }
  function forDecision(id,n,school){
    const matches=rows.filter(({task})=>task.links.includes(id+'.'+n));
    const links=matches.map(({key,p,type})=>
      `<a class="reading-example" href="#${url(key,p,{school})}">${type.name} · ${esc(p.genre)} · ${esc(p.title)} ${right}</a>`).join('');
    return matches.length>2?`<details class="reading-fold"><summary>갈래별 예시 ${matches.length}개</summary>${links}</details>`:links;
  }
  return {
    menu, catalog, body, compare, firstReading, searchRows, count:rows.length, rationale, resolve, modes, forDecision,
    forStandard:(code,preferred,school)=>related(rows.filter(({task})=>task.standards.includes(code)),preferred,school),
    forSkill:(id,school)=>related(rows.filter(({task})=>task.links.some(s=>s.startsWith(id+'.'))),'',school)
  };
}
