// Both directions use the same passage and classroom action. The separate
// practice links point to real, numbered goals in the original lesson cards.
(() => {
  'use strict';
  const { byKey, bySkill, byGoal } = window.atlasSearch;
  const { esc, icon, fold, jump } = window.UI;
  const skill = id => byKey.get('s/'+id);
  const step = m => m.goal ? skill(m.skill).raw.subgoals.indexOf(m.goal)+1 : 0;
  const codeLink = (k, origin) =>
    `<a class="th-code" data-jump="k/${k.code}" data-origin="${origin}" href="#item=k%2F${encodeURIComponent(k.code)}&origin=${origin}" title="${esc(k.grade+' · '+k.title)}">${k.code}${icon('right',13)}</a>`;
  const showAll = id => `<button class="th-all" data-align="${id}">${icon('k',16)}연결된 성취기준 <b>${bySkill.get(id).length}개</b>${icon('right',15)}</button>`;

  function row(k,m,highlight,material=false) {
    const id=m.goal||m.skill, n=step(m);
    return `<div class="th-row${highlight?' th-current':''}" data-thinking="${id}">
      <div class="th-head"><strong>${esc(m.name)}</strong>
        <a class="th-skill" data-jump="s/${m.skill}" data-to="${n}" data-origin="${k.code}"
          href="#item=s%2F${m.skill}&step=${n}&origin=${encodeURIComponent(k.code)}">
          ${id} · ${esc(m.goal?'연습 목표':skill(m.skill).title)}${icon('right',13)}</a></div>
      <div class="th-source"><span>원문</span>“${esc(m.phrase)}”</div>
      ${material?`<div class="th-source"><span>연습 자료</span>${esc(skill(m.skill).raw.material)}</div>`:''}
      <div class="th-action">${esc(m.action)}</div>
    </div>`;
  }

  function standard(k,focus='',compare=false) {
    const core=k.thinking.filter(m=>!m.goal), goals=k.thinking.filter(m=>m.goal);
    const term=focus.replace(/\s/g,'').toLowerCase();
    const hit=m=>!!term && [m.goal,m.skill,m.name].some(s=>s?.replace(/\s/g,'').toLowerCase()===term);
    const matching=goals.filter(hit), others=goals.filter(m=>!hit(m));
    const practiceRows=(rows,active)=>rows.map((m,i)=>row(k,m,active,m.skill!==rows[i-1]?.skill)).join('');
    const practice=others.length && !compare ?
      fold((matching.length?'다른 연습 목표':'성장 지도의 연습 목표')+' · '+others.length+'개',
        practiceRows(others,false)) : '';
    return `<section class="th-standard" aria-label="세부 사고 기능">
      ${practiceRows(matching,true)}
      <div class="th-heading"><h3>세부 사고 기능</h3><small>도감에서 구성한 관찰 예시</small></div>
      ${core.map(m=>row(k,m,hit(m))).join('')}${practice}</section>`;
  }

  function goal(id) {
    const {standard:k,entry:m}=byGoal.get(id);
    return `<section class="th-goal" aria-label="연습 목표와 성취기준">
      <div class="th-head"><strong>${esc(m.name)}</strong>${codeLink(k,id)}</div>
      <div class="th-source"><span>${esc(k.grade)} · ${esc(k.domain)}</span>“${esc(m.phrase)}”</div>
      <div class="th-action">${esc(m.action)}</div>
    </section>`;
  }

  function skillPanel(id,origin='') {
    const related=bySkill.get(id);
    const current=origin && related.find(r=>r.standard.code===origin||r.entries.some(m=>m.name.replace(/\s/g,'')===origin));
    const context=current ? `<div class="th-goal">
      <div class="th-head"><strong>${esc(current.standard.title)}</strong>${codeLink(current.standard,id)}</div>
      ${current.entries.filter(m=>!m.goal).map(m=>`<div class="th-source"><span>${esc(m.name)}</span>“${esc(m.phrase)}”</div><div class="th-action">${esc(m.action)}</div>`).join('')}
    </div>` : '';
    const rows=skill(id).raw.subgoals.map(goalId=>{
      const {standard:k,entry:m}=byGoal.get(goalId);
      return `<div class="th-pair">${jump('s/'+id,goalId+' · '+m.name,step(m))}${codeLink(k,goalId)}</div>`;
    }).join('');
    return `<section class="th-skill-panel" aria-label="세부 사고 기능과 성취기준">
      ${context}<div class="th-heading"><h3>세부 사고 기능</h3>${showAll(id)}</div>
      ${rows}<small>기능명을 누르면 연습 목표가, 코드를 누르면 해당 기준이 열립니다.</small></section>`;
  }

  // This list also exposes the precise match for readers following an old
  // bookmark or opening a teacher printout without the catalogue alongside.
  function index(id) {
    const rows=bySkill.get(id).map(({standard:k,entries})=>
      `<div class="th-index"><div class="th-head"><strong>${esc(k.grade+' · '+k.title)}</strong>${codeLink(k,id)}</div>
        ${entries.map(m=>`<div class="th-source"><span>${esc((m.goal?m.goal+' · ':'')+m.name)}</span>“${esc(m.phrase)}”</div>`).join('')}</div>`
    );
    return fold('세부 기능별 성취기준 원문 대조 · '+rows.length+'개',rows.join(''));
  }
  function downloadTable(){
    const {d}=window.ATLAS;
    const rows=[['상위 기능 코드','사고 기능','연결 구분','연습 목표 코드','세부 사고 기능','학년군·과목',
      '영역·선택 유형','성취기준 코드','연결한 원문 구절','도감의 관찰 행동·연습 방법','성취기준 원문',
      '국어과 교육과정 PDF 쪽','교사용 활동집 쪽','활동·연습 자료']];
    for(const s of d.skills){
      for(const {standard:k,entries} of bySkill.get(s.id)){
        for(const m of entries) rows.push([s.id,s.title,m.goal?'성장 지도 연습 목표':'성취기준별 수행',
          m.goal||'',m.name,k.grade,k.domain,k.code,m.phrase,m.action,k.statement,k.page,k.guidePage,
          m.goal?skill(s.id).raw.material:k.material]);
      }
    }
    const cell=v=>'"'+String(v).replaceAll('"','""')+'"';
    const blob=new Blob(['\uFEFF',rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a');
    a.download='사고기능-성취기준.csv';
    a.href=URL.createObjectURL(blob);
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  window.Thinking={standard,goal,skillPanel,index,showAll,codeLink,downloadTable};
})();
