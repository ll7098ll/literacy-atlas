// Keep the text fixed when changing the question, or the question type fixed when comparing genres.
function createReading(db, {esc, norm, icon, right, current, pad, shortBar, pdf, records, modal, dialogHeader, select}){
  const {readingTypes, passages, skills, refs, genreGroups}=db;
  const {literal,inferential,evaluative}=readingTypes;
  const branches=evaluative.branches;
  const modes={literal,inferential,...branches};
  const keys=Object.keys(modes);
  const parent=key=>Object.hasOwn(branches,key)?'evaluative':key;
  const url=(key,p,group)=>'reading/'+key+(p?'/'+p.id:'')+(group?'?group='+group:'');
  const inGroup=group=>group?passages.filter(p=>p.group===group):passages;
  function resolve(key,id,params){
    const selected=passages.find(p=>p.id===id);
    // Previously shared evaluative examples were all critical-reading tasks.
    if(key==='evaluative')key=selected?'critical':'appreciative';
    if(!Object.hasOwn(modes,key))key='literal';
    let group=params.get('group');
    if(!Object.hasOwn(genreGroups,group)||(selected&&selected.group!==group))group='';
    return {key,group,passage:selected||inGroup(group)[0],isList:!selected};
  }
  const rows=keys.flatMap(key=>passages.map(p=>({key,p,task:p[key],type:modes[key]})));
  const searchRows=rows.map(({key,p,task,type})=>{
    const label=task.name, sub=type.name+' · '+p.genre+' · '+p.title;
    const umbrella=parent(key)==='evaluative'?[evaluative.name,...evaluative.aliases]:[];
    const main=norm([p.genre,type.name,...type.aliases,...umbrella,genreGroups[p.group],label].join(' '));
    const text=main+norm([sub,p.focus,p.text,...(p.table||p.routes||[]).flat(),task.action,task.question,task.voice,task.check].join(' '));
    return {id:url(key,p),label,sub,main,text,mark:type.icon};
  });

  function menu(active='',p,group){
    const main=parent(active);
    return `<nav class="reading-menu" aria-label="읽기 이해별 세부 기능">${Object.entries(readingTypes).map(([key,type])=>{
      const target=key!=='evaluative'||!active?key:main===key?active:'appreciative';
      return `<a href="#${url(target,p,group)}"${current(key===main)}>
        ${icon(type.icon)}<b>${type.name}</b><small>${type.short}</small></a>`;
    }).join('')}</nav>`;
  }

  function catalog(key,selected,group){
    const type=modes[key], visible=inGroup(group);
    const subnav=parent(key)==='evaluative'?`<nav class="reading-branches" aria-label="평가적 이해의 세 가지 읽기">
      ${Object.entries(branches).map(([k,b])=>`<a href="#${url(k,selected,group)}"${current(k===key)}>${b.name}</a>`).join('')}</nav>`:'';
    return `<div class="index-title"><h2>읽기 이해로 찾기</h2><a class="flat" href="#functions">전체 기능 색인 ${right}</a></div>
      ${menu(key,selected,group)}${subnav}
      <p class="type-guide">${type.description}</p>
      <nav class="genre-filter" aria-label="갈래별 예문">${Object.entries({'':'전체',...genreGroups}).map(([id,name])=>
        `<a href="#${url(key,null,id)}"${current(id===group)}>${name}</a>`).join('')}</nav>
      <div class="reading-heading"><h3>${type.name} · 세부 기능 ${visible.length}개</h3>
        <a class="flat" href="#standards?skill=${key}">관련 성취기준 ${right}</a></div>
      <div class="reading-list">${visible.map(p=>`<a href="#${url(key,p,group)}"${current(p===selected)}>
        <span>${pad(passages.indexOf(p)+1)}</span><small>${esc(p.genre)}</small><b>${esc(p[key].name)}</b>${right}</a>`).join('')}</div>
      <p class="index-note">번호는 예문 순서입니다. 같은 글에 다섯 가지 질문이 있습니다.</p>`;
  }

  function visual(p){
    if(p.routes)return `<ul class="route-map" aria-label="주말 버스 노선">${p.routes.map(([line,...stops])=>
      `<li><b>${esc(line)}</b>${stops.map(s=>`<span>${esc(s)}</span>`).join(' → ')}</li>`).join('')}</ul>`;
    if(!p.table)return '';
    const [head,...body]=p.table;
    return `<table aria-label="${esc(p.title)}"><thead><tr>${head.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead>
      <tbody>${body.map(([label,...values])=>`<tr><th scope="row">${esc(label)}</th>${values.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function passage(p){
    return `<section class="passage">
      <h2><span>${esc(p.genre)}</span>${esc(p.title)}</h2>
      <p>${esc(p.text)}</p>${visual(p)}
      <div class="genre-focus"><b>읽을 때</b>${esc(p.focus)}</div>
    </section>`;
  }
  function bibliography(ids,skill){
    return ids.map(id=>{
      const ref=refs.find(r=>r.id===id);
      return `<a class="flat" href="#${skill}/research?all=1&amp;q=${id}">${id} · ${esc(ref.who)}${right}</a>`;
    }).join('');
  }
  function rationale(){
    return `<details class="fold reading-guide"><summary>세 가지 이해와 다섯 가지 질문을 나눈 근거</summary>
      <p>직접 적힌 말을 확인하면 사실적 이해, 여러 단서를 이어 숨은 뜻을 구성하면 추론적 이해로 봅니다. 교육과정의 <a class="flat" href="#12독작01-03">[12독작01-03]</a> 해설은 두 독해를 구분하고, <a class="flat" href="#12독작01-04">[12독작01-04]</a>는 내용·관점·표현 등을 평가하도록 합니다. ${pdf(131,133)}</p>
      <p><a class="flat" href="#12문학01-07">[12문학01-07]</a>은 공감적·비판적·창의적 감상을, <a class="flat" href="#12문학01-08">[12문학01-08]</a>은 작품의 재구성과 창작을 다룹니다. ${pdf(143)}</p>
      <p>도감에서는 <b>평가적 이해</b>에 세 가지 읽기를 담았습니다. ${evaluative.description} 시의 비유에서 느낀 그리움을 말하면 감상, 다른 표현과 견주어 효과를 따지면 비판, 반복을 살려 새 시구를 지으면 창의에 초점을 둡니다.</p>
      <p>정보 글에서도 읽는 사람의 경험과 관점이 작용합니다. 예를 들어 노선도의 감상에서는 갈아탈 곳을 찾았을 때의 안도감을, 창의에서는 그림을 보기 어려운 승객에게 들려줄 안내를 다룹니다.</p>
      <p>PIRLS의 이해 과정과 PISA의 출처 평가도 참고했습니다. 이 분류는 교사가 발문을 설계하도록 구성했습니다. 여러 읽기가 겹칠 수 있고, 예문을 학년별 수준 검사로 검증하지 않았습니다.</p>
      <div class="reading-refs">${bibliography(['K35','P02','P03','K36','K37','K38','K39','K40'],'D2')}</div></details>`;
  }
  function body(key,p,group){
    const type=modes[key], task=p[key];
    const label=type.name+' <i>/</i> '+pad(passages.indexOf(p)+1);
    const decisionLinks=task.links.map(target=>{
      const [id,n]=target.split('.');
      return `<a class="flat" href="#${id}/j${n}">${icon(id)}${esc(skills[id].decisions[n-1][0])} ${right}</a>`;
    }).join('');
    const question=k=>`<a href="#${url(k,p,group)}"${current(k===key)}><b>${modes[k].name}</b><span>${esc(p[k].question)}</span>${right}</a>`;
    const compareButton=`<button id="compare-genre" data-mode="${key}" data-passage="${p.id}">갈래 비교</button>`;
    return `<article class="reading-page">
      ${shortBar(label,'#'+url(key,null,group),'세부 기능',compareButton)}
      <h1>${esc(task.name)}</h1>
      <p class="lead">${esc(task.action)}</p>
      ${passage(p)}
      <div class="reading-heading"><h2>같은 글, 다섯 가지 질문</h2><span>질문을 골라 보세요</span></div>
      <nav class="reading-questions" aria-label="같은 글의 다른 질문">
        ${question('literal')}${question('inferential')}
        <h3>평가적 이해</h3>${Object.keys(branches).map(question).join('')}
      </nav>
      <section class="demonstration"><h2>교사 사고구술 <span>· ${type.name}</span></h2>
        <blockquote>“${esc(task.voice)}”</blockquote>
        <h3>학생이 헷갈릴 때</h3><p>${esc(task.check)}</p>
        ${parent(key)==='evaluative'?'<p class="fine">다른 답도 들려 달라고 해 보세요. 글의 어느 부분이 그 생각으로 이어졌는지 함께 짚어 봅니다.</p>':''}</section>
      <section class="reading-links">
        <h2>관련 세부 판단</h2>${decisionLinks}
        <h2>관련 성취기준</h2>${task.standards.map(code=>`<a class="flat" href="#${code}"><b>${code}</b>${esc(records[code].name)} ${right}</a>`).join('')}
        <h2>참고한 문헌</h2><div class="reading-refs">${bibliography(task.refs,task.links[0].split('.')[0])}</div>
      </section>
      <p class="fine">예문과 교사 발화는 도감에서 구성했습니다. 성취기준은 이 판단과 관련된 예이며 글의 권장 학년을 뜻하지 않습니다.</p>
      ${rationale()}
    </article>`;
  }

  function compare(key,id){
    const first=passages.find(p=>p.id===id);
    const pairs=[['poem','news'],['story','biography'],['play','film'],['survey','experiment'],['sijo','manual'],
      ['dialogue','chat'],['fable','editorial'],['novel','review'],['essay','interview'],['comments','argument'],
      ['route','notice'],['chart','science'],['rules','mail'],['theme','ad'],['sources','explanation']];
    const partner=pairs.find(pair=>pair.includes(id))?.find(v=>v!==id);
    const others=passages.filter(p=>p!==first);
    const choices=others.map(p=>[p.id,p.genre+' · '+p.title]);
    const types=keys.map(k=>[k,(parent(k)==='evaluative'?'평가 · ':'')+modes[k].name]);
    modal.className='compare';
    modal.innerHTML=dialogHeader('갈래별 읽기 비교')+`<div class="modal-inner">
      <div class="genre-tools">
        <label>함께 읽을 글${select('compare-passage','함께 읽을 글',choices,partner)}</label>
        <label>읽기 방식${select('compare-mode','읽기 방식',types,key)}</label>
      </div><div class="genre-pair" aria-live="polite"></div></div>`;
    const other=modal.querySelector('#compare-passage'), mode=modal.querySelector('#compare-mode');
    const draw=()=>{
      const k=mode.value;
      modal.querySelector('.genre-pair').innerHTML=[first,others.find(p=>p.id===other.value)].map(p=>{
        const t=p[k];
        return `<div>${passage(p)}
          <h3>${esc(t.name)}</h3><p class="compare-text">${esc(t.question)}</p>
          <blockquote>“${esc(t.voice)}”</blockquote>
          <a class="flat" href="#${url(k,p)}">${esc(p.genre)} 해설 열기 ${right}</a></div>`;
      }).join('');
    };
    draw();
    other.onchange=mode.onchange=draw;
    modal.showModal();
  }

  // Show only examples explicitly connected to this judgment or standard.
  function related(matches,preferred=''){
    if(!matches.length)return '';
    const priority=row=>row.key===preferred||parent(row.key)===preferred;
    if(preferred)matches.sort((a,b)=>Number(priority(b))-Number(priority(a)));
    const links=matches.map(({key,p,type,task})=>
      `<a href="#${url(key,p)}"><b>${type.name}</b><span>${esc(p.genre)} · ${esc(task.name)}</span>${right}</a>`).join('');
    const group=`<div class="reading-examples">${links}</div>`;
    return matches.length>3
      ? `<details class="fold reading-more"${preferred?' open':''}><summary>읽기 이해별 예시 ${matches.length}개</summary>${group}</details>`
      : `<section class="reading-more"><h3>읽기 이해별 예시</h3>${group}</section>`;
  }
  function forDecision(id,n){
    const matches=rows.filter(({task})=>task.links.includes(id+'.'+n));
    const links=matches.map(({key,p,type})=>
      `<a class="reading-example" href="#${url(key,p)}">${type.name} · ${esc(p.genre)} · ${esc(p.title)} ${right}</a>`).join('');
    return matches.length>2?`<details class="reading-fold"><summary>갈래별 예시 ${matches.length}개</summary>${links}</details>`:links;
  }
  return {
    menu, catalog, body, compare, searchRows, count:rows.length, rationale, resolve, modes, forDecision,
    forStandard:(code,preferred)=>related(rows.filter(({task})=>task.standards.includes(code)),preferred),
    forSkill:id=>related(rows.filter(({task})=>task.links.some(s=>s.startsWith(id+'.'))))
  };
}
