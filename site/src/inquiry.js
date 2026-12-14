(() => {
  'use strict';
  const {d, curriculum, questions, lenses, pilots, checks, rw} = window.ATLAS;
  const {bySkill, byGoal, byKey} = window.atlasSearch;
  const {esc, icon, fold, jump, paper, pair} = window.UI;
  const skill = id => byKey.get('s/'+id);
  const card = id => d.teaching.cards.find(c=>c.skill===id);
  const areas = new Map(d.areas.map(a=>[a.id,a.title]));
  const examples = {D3:'6국02-01',C4:'4국04-04',E3:'4국03-01',D4:'6국05-02',A4:'9국01-04',
    S3:'9국06-04',S1:'6국02-05',H1:'9국02-02',F3:'10공국2-02-02',B3:'2국04-02'};
  const category = id => d.skills.find(s=>s.id===id).area;
  const linked = (id,code) => bySkill.get(id)?.find(x=>x.standard.code===code);
  const parts = k => pilots[k.code]?.parts || k.thinking.filter(m=>!m.goal);
  // An exercise may illustrate only one clause. Keep its own text and prompt together.
  function entry(k,id,index){
    const rows=parts(k);
    const at=rows.findIndex(m=>m.skill===id);
    if(at<0){
      const c=card(id);
      const m=(id==='C4'&&k.code==='4국04-04'&&k.thinking.find(t=>t.goal==='C4b'))||
        k.thinking.find(t=>t.skill===id&&t.goal);
      return {at:-1,m,rows,extra:true,c};
    }
    const pos=rows[index]?.skill===id?Number(index):at;
    return {at:pos,m:rows[pos],rows,extra:false};
  }
  function normalize(state){
    const id=bySkill.has(state.skill)?state.skill:'D3';
    const rows=bySkill.get(id);
    const k=(linked(id,state.code)||linked(id,examples[id])||
      rows.find(r=>pilots[r.standard.code]&&r.entries.some(m=>!m.goal))||
      rows.find(r=>r.entries.some(m=>!m.goal))||rows[0]).standard;
    return {skill:id,code:k.code,part:entry(k,id,state.part).at,
      pane:['practice','goals'].includes(state.pane)?state.pane:'',
      group:areas.has(state.group)&&category(id)===state.group?state.group:''};
  }
  function button(id,label,code='',pane=''){
    return `<button class="iq-link" data-explore="${id}" data-code="${code}" data-pane="${pane}">${esc(label)}${icon('right',15)}</button>`;
  }
  function compare(code){
    const media=['4국06-03','9국06-04','12문영01-10'].includes(code);
    const related=media||['2국02-03','4국02-02','6국02-01','9국02-02'].includes(code);
    return `<button data-comparison="${media?'media':'summary'}" data-code="${code}" class="iq-link">${icon('compare',17)}${related?'같은 글로 비교':'비교 수업 예시'}</button>`;
  }
  function note(text){
    return `<div class="iq-limit"><b>더 확인할 점</b> ${esc(text)}</div>`;
  }
  function forks(yes,no){
    return `<div class="iq-forks"><p><b>단서를 찾으면</b>${esc(yes)}</p><p><b>더 도움이 필요하면</b>${esc(no)}</p></div>`;
  }
  function interactiveStatement(k,model){
    const {rows,at,m}=model;
    let start=0, text='';
    // For overlapping excerpts, use one continuous quote and separate controls.
    const separate=rows.some(r=>{
      const n=k.statement.indexOf(r.phrase);
      if(n<start)return true;
      start=n+r.phrase.length;
      return false;
    });
    const choose=(r,i,title)=>`<button data-clause="${i}" data-code="${k.code}" aria-pressed="${i===at}">${esc(title)}</button>`;
    if(!separate&&at>=0){
      start=0;
      rows.forEach((r,i)=>{
        const n=k.statement.indexOf(r.phrase);
        text+=esc(k.statement.slice(start,n))+choose(r,i,r.phrase);
        start=n+r.phrase.length;
      });
      text+=esc(k.statement.slice(start));
    } else {
      text=esc(k.statement).replace(esc(m.phrase),word=>`<mark>${word}</mark>`);
    }
    return `<div class="iq-statement" aria-label="${esc(k.statement)}">${text}</div>`+
      (separate||at<0?`<div class="iq-actions iq-choices">${rows.map((r,i)=>choose(r,i,r.name)).join('')}</div>`:'<p class="iq-tip">밑줄 친 구절을 눌러 필요한 판단을 확인하세요.</p>');
  }
  function teaching(k,id,index,catalog=false){
    const model=entry(k,id,index), {m,extra,c}=model;
    const pilot=pilots[k.code], check=checks[k.code];
    const isExample=extra&&id==='C4'&&k.code==='4국04-04';
    const material=extra?c.material:k.material;
    const prompt=extra?c.question:(m.prompt||k.prompt);
    const limit=isExample?'‘단’의 예외를 이해했는지 확인합니다. 지시 표현, 높임 표현과 상황에 맞게 직접 말하는 일은 도서실 대화에서 더 살펴보세요.':
      extra?'이 목표는 한 구절을 연습하는 예시입니다. 기준별 자료에서 다른 요구도 확인하세요.':(pilot||check).limit;
    const projection=extra?`data-class="s/${id}"`:pilot?`data-project="${k.code}" data-index="${model.at}"`:`data-class="k/${k.code}"`;
    const decision=extra?m.action:m.decision||m.name;
    const answer=extra?c.sample_answer:m.answer||m.action;
    const other=extra?'':pilot?`<div class="iq-dialog"><h3>학생이 이렇게 답한다면</h3>
      <p class="iq-say">“${esc(pilot.say)}”</p><p class="iq-ask">${icon('o',19)}${esc(pilot.ask)}</p>${forks(pilot.yes,pilot.no)}</div>`:
      `<div class="iq-dialog"><h3>한 걸음 더 묻기</h3><p class="iq-ask">${icon('o',19)}${esc(check.ask)}</p></div>`;
    return `<section class="iq-teach" aria-label="구절과 사고 기능">
      <div class="iq-line"><strong>${catalog?'성취기준 원문':esc(k.code+'　'+k.grade+' · '+k.domain)}</strong>
        <a class="iq-link" href="${esc(window.ATLAS.books.national[0])}#page=${k.page}" target="_blank" rel="noopener">교육과정 PDF ${k.page}쪽 ${icon('external',14)}</a></div>
      ${interactiveStatement(k,model)}
      <div class="iq-line iq-example"><b>${extra?'별도 연습 · '+m.goal:'수업 자료'}<small>도감 제안</small></b>
        <button class="btn project" ${projection}>${icon('l',17)}${catalog&&pilot&&!extra?'구절 질문 제시':catalog&&extra?'연습용 학생 화면':'학생 화면'}</button></div>
      ${!extra&&k.code==='4국01-01'?'<p class="iq-tip">학생 화면을 열고 방송을 읽어 주세요. 학생이 말한 뒤 대본을 공개할 수 있습니다.</p>':''}
      <p class="iq-text">${esc(material)}</p>
      <div class="iq-focus" aria-live="polite">
        <div><b>${id} · ${esc(skill(id).title)}</b><p>${esc(decision)}</p></div>
        <div><b>${m.answer||extra?'학생의 말 예시':'관찰할 행동'}</b><p>${m.answer||extra?'“'+esc(answer)+'”':esc(answer)}</p></div>
      </div>
      <div class="iq-question"><b>교사가 물을 말</b><p>${esc(prompt)}</p></div>
      ${catalog?button(id,id+' 기능에서 보기',k.code):''}
      ${extra?`<p class="iq-say">“${esc(c.student_response)}”</p><p class="iq-ask">${esc(c.probe)}</p>${forks(...c.adaptations)}`:other}
      ${note(limit)}
      ${extra?button(model.rows[0].skill,isExample?'도서실 대화로 나머지 요구 확인하기':'이 기준의 수업 자료로 돌아가기',k.code):''}
    </section>`;
  }
  function practice(id,k){
    const c=card(id), lens=lenses[id];
    const ops=rw.operations.flatMap((op,i)=>[...op.read_goals,...op.write_goals].some(g=>c.subgoals.includes(g))?[jump('b/OP'+(i+1),op.name)]:[]);
    return `<div class="iq-line"><h2>다른 글에서 다시 확인하기</h2>
      <button class="btn project" data-class="s/${id}">${icon('l',17)}학생 화면</button></div>
      <p class="iq-text">${esc(c.material)}</p>
      <div class="iq-question"><b>첫 질문</b><p>${esc(c.question)}</p></div>
      <div class="iq-dialog"><h3>학생이 이렇게 답한다면</h3><p class="iq-say">“${esc(c.student_response)}”</p>
      <p class="iq-ask">${icon('o',18)}${esc(c.probe)}</p>${forks(...c.adaptations)}</div>
      ${fold('교사 시범과 예시 답',pair('생각을 들려주기',c.think_aloud)+pair('가능한 답',c.sample_answer))}
      ${pair('혼자 해 볼 과제',c.transfer)}${pair('관찰할 점',c.evidence)}
      ${pair('다른 상황으로 옮기기',lens.bridge)}
      <div class="iq-actions">${ops.join('')}${c.genre_steps.map(t=>jump('r/'+t.case,t.case+' · '+byKey.get('r/'+t.case).title,t.step)).join('')}
      ${jump('s/'+id,'지도 방법과 출처')}${paper('pck',c.guide_page)}</div>`;
  }
  function goals(id){
    const c=card(id);
    return `<h2>세부 연습 목표</h2><p class="iq-muted">각 목표에서 할 수 있는 과제의 변화입니다. 학년별 필수 순서를 뜻하지 않습니다.</p>`+
      c.subgoals.map(gid=>{
        const g=byGoal.get(gid);
        const raw=d.subgoals.find(t=>t.id===gid);
        return `<section class="iq-goal"><h3>${gid} · ${esc(g.name)}</h3>
          <p>${esc(g.summary)}</p>
          ${pair(g.standard.code+' · 연결한 원문 구절','“'+g.entry.phrase+'”')}
          ${pair('연습 방법',g.entry.action)}${pair('관찰할 점',raw.criterion)}
          <div class="iq-actions">${button(id,'기준에서 보기 · '+g.standard.code,g.standard.code)}
          <button class="iq-link" data-goal="${gid}">목표 지도 ${icon('map',16)}</button>
          ${jump('s/'+id,'연습과 도움',c.subgoals.indexOf(gid)+1)}</div></section>`;
      }).join('');
  }
  function menu(state){
    const group=state.group;
    const top=['D3','C4','E3','D4','A4','S3','S1','H1','F3'];
    const list=group?d.skills.filter(s=>s.area===group):[...top.map(id=>d.skills.find(s=>s.id===id)),...d.skills.filter(s=>!top.includes(s.id))];
    let prev='';
    return `<div class="iq-menu"><div class="iq-line"><b>사고 기능 <span>${list.length}</span></b>
      <button data-action="map" class="iq-link">${icon('map',16)}지도 보기</button></div>
      <select data-iq-group aria-label="사고 기능 영역 선택"><option value="">전체 9개 영역</option>${d.areas.map(a=>`<option value="${a.id}" ${group===a.id?'selected':''}>${a.id} · ${a.title}</option>`).join('')}</select>
      <div class="iq-scroll">${list.map(t=>{
        const label=!group&&top.includes(t.id)?'대표 사례로 시작하기':areas.get(t.area);
        const heading=prev===label?'':`<h3>${label}</h3>`;prev=label;
        return `${heading}<button class="iq-pick" data-explore="${t.id}" aria-current="${t.id===state.skill}"><b>${t.id}</b><span>${esc(t.title)}</span>${t.id===state.skill?icon('check',16):''}</button>`;
      }).join('')}</div></div>`;
  }
  function render(state){
    const id=state.skill, lens=lenses[id], rows=bySkill.get(id);
    const k=linked(id,state.code).standard;
    const used=curriculum.standards.filter(t=>t.related_skills.includes(id)&&!linked(id,t.code));
    const radio=(p,title)=>`<button data-open-pane="${p}" aria-pressed="${state.pane===p}">${title}</button>`;
    const ids=[...new Set(k.thinking.map(t=>t.skill))];
    const tab=state.pane==='goals'?goals(id):state.pane==='practice'?practice(id,k):
      `<div class="iq-line"><label for="iq-code">구절에 연결된 기준 ${rows.length}개</label>
        <button class="iq-link" data-align="${id}">전체 목록 ${icon('right',16)}</button></div>
        <select id="iq-code">${rows.map(r=>`<option value="${r.standard.code}" ${r.standard===k?'selected':''}>${r.standard.code}　${esc(r.standard.title)}</option>`).join('')}</select>
        ${teaching(k,id,state.part)}
        ${ids.length>1?`<div class="iq-related"><h3>이 기준을 다른 기능에서 보기</h3><div class="iq-actions">${ids.filter(i=>i!==id).map(i=>button(i,i+' · '+skill(i).title,k.code)).join('')}</div></div>`:''}
        <div class="iq-actions">${jump('k/'+k.code,'기준 전체와 공식 근거')}${paper('activities',k.guidePage,'활동집 '+k.guidePage+'쪽')}
        <button data-action="notes" class="iq-link">${icon('w',16)}관찰 기록</button></div>
        ${fold('국어 지식과 판단 과정',pair('국어 지식',card(id).content_knowledge)+pair('사고 과정',card(id).literacy_process))}
        ${used.length?fold('수업에서 함께 활용하는 다른 기준 '+used.length+'개',used.map(t=>jump('k/'+t.code,t.code+' · '+t.title)).join('')):''}`;
    const back=history.state?.parent?`<button class="iq-link" data-action="back">${icon('back',16)}이전 자료</button>`:'';
    return `<div class="iq-frame">${menu(state)}<article class="iq-main reading-pane" tabindex="-1">
      <div class="iq-line iq-kicker"><span>${id}　/　${areas.get(category(id))}</span><div class="iq-actions">${back}
        <button data-action="copy" class="iq-icon" aria-label="주소 복사" title="주소 복사">${icon('link')}</button>
        <button data-action="mark" class="iq-icon" aria-label="책갈피 추가">${icon('bookmark')}</button></div></div>
      <select class="iq-mobile" aria-label="사고 기능 선택" data-iq-mobile>${d.areas.map(a=>`<optgroup label="${a.title}">${d.skills.filter(t=>t.area===a.id).map(t=>`<option value="${t.id}" ${id===t.id?'selected':''}>${t.id} · ${esc(t.title)}</option>`).join('')}</optgroup>`).join('')}</select>
      <h1>${esc(skill(id).title)}</h1><p class="iq-lead">${esc(questions[id])}</p>
      <p class="iq-decision">${esc(lens.decision)}</p>
      <div class="iq-tabs">${radio('','기준으로 보기')}${radio('practice','다른 글로 연습')}${radio('goals','세부 목표')}${compare(k.code)}</div>
      ${tab}
      <section class="iq-related"><h3>헷갈리기 쉬운 기능</h3><p>${esc(lens.contrast)}</p>
        <p class="iq-ask">${icon('o',18)}${esc(lens.probe)}</p>
        <div class="iq-actions">${button(lens.neighbor,lens.neighbor+' · '+skill(lens.neighbor).title)}
        ${jump('s/'+id,'전체 수업 자료')}${paper('pck',card(id).guide_page,'교사용 설계편')}</div></section>
      <p class="iq-muted">성취기준은 교육과정 원문입니다. 구절과 기능의 연결, 학생 반응과 질문은 수업을 위한 도감의 제안입니다.</p>
      <div class="bottom-tools"><button class="btn" data-action="print">${icon('print')}교사용 인쇄</button></div>
    </article></div>`;
  }
  window.Inquiry={render,normalize,button,teaching,parts,compare,entry};
})();

