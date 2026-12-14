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
  const showAll = id => {
    const n=byGoal.get(id)?.links.length ?? bySkill.get(id).length;
    return `<button class="th-all" data-align="${id}">${icon('k',16)}연결된 성취기준 <b>${n}개</b>${icon('right',15)}</button>`;
  };
  const badge=m=>`<span class="th-badge" data-relation="${m.relation}">${m.relation}</span>`;
  const source=m=>`<div class="th-source"><span>원문</span>“${esc(m.phrase)}”</div>`;
  const legend='<div class="th-legend">대표 예시는 기준의 일부를 연습하는 별도 과제입니다. 연결과 과제의 변화는 도감의 제안입니다.</div>';

  function row(k,m,highlight) {
    const id=m.goal||m.skill, n=step(m);
    return `<div class="th-row${highlight?' th-current':''}" data-thinking="${id}">
      <div class="th-head"><strong>${m.goal?badge(m):''}${esc(m.name)}</strong>
        <a class="th-skill" data-jump="s/${m.skill}" data-to="${n}" data-origin="${k.code}"
          href="#item=s%2F${m.skill}&step=${n}&origin=${encodeURIComponent(k.code)}">
          ${id} · ${m.goal?'연습 목표':esc(skill(m.skill).title)}${icon('right',13)}</a></div>
      ${source(m)}<div class="th-action">${esc(m.action)}</div>
    </div>`;
  }

  function standard(k,focus='',compare=false) {
    const core=k.thinking.filter(m=>!m.goal), goals=k.thinking.filter(m=>m.goal);
    const term=focus.replace(/\s/g,'').toLowerCase();
    const hit=m=>!!term && [m.goal,m.skill,m.name].some(s=>s?.replace(/\s/g,'').toLowerCase()===term);
    const matching=goals.filter(hit), others=goals.filter(m=>!hit(m));
    const more=!compare && others.length ? `<div class="th-links">${others.map(m=>{
      const n=step(m);
      return `<a data-jump="s/${m.skill}" data-to="${n}" data-origin="${k.code}"
        href="#item=s%2F${m.skill}&step=${n}&origin=${encodeURIComponent(k.code)}">${badge(m)}${esc(m.name)}${icon('right',13)}</a>`;
    }).join('')}</div>${fold('기준과 연결한 구절 및 활동 · '+others.length+'개',others.map(m=>row(k,m,false)).join(''))}` : '';
    return `<section class="th-standard" aria-label="세부 사고 기능">
      <div class="th-heading"><h3>기준에서 살필 전체 수행</h3><small>이 기준에서 관찰할 행동</small></div>
      ${core.map(m=>row(k,m,hit(m))).join('')}
      ${matching.length||more?`<div class="th-heading"><h3>다른 글로 연습하기</h3><small>별도 연습 목표</small></div>
      ${matching.map(m=>row(k,m,true)).join('')}${more}${compare?'':legend}`:''}
</section>`;
  }

  function goal(id,origin='') {
    const g=byGoal.get(id);
    const groups=Object.entries(Object.groupBy(g.links,r=>r.standard.band));
    const domain=byKey.get('k/'+g.example.code).raw.domain;
    // Prefer the standard the reader came from, then an explicit match in
    // the area of the lesson. The full list stays in curriculum order.
    const rank=({standard:k,entry:m})=>k.code===origin?5:(m.relation==='직접'?2:0)+(k.domain===domain?1:0);
    const record=({standard:k,entry:m})=>`<div class="th-record${k.code===origin?' th-here':''}">
      <div class="th-meta">${badge(m)}${codeLink(k,id)}<span>${esc(k.grade===k.band?k.domain:k.grade+' · '+k.domain)}</span>${k.code===origin?'<b>선택한 기준</b>':''}</div>
      <div class="th-action">${esc(m.action)}</div>${source(m)}</div>`;
    const timeline=groups.map(([band,rows])=>{
      const lead=rows.reduce((a,b)=>rank(b)>rank(a)?b:a);
      const rest=rows.filter(r=>r!==lead);
      const parallel=band==='고등학교 선택 과목';
      return `<section class="th-stage${parallel?' th-electives':''}" data-band="${esc(band)}">
        <div class="th-year">${esc(band)}<span>${rows.length}개</span></div>
        ${parallel?'<div class="th-legend">과목별로 달라지는 활용을 나란히 살펴보세요. 과목 간에 이수 순서는 없습니다.</div>':''}
        ${record(lead)}
        ${rest.length?`<details class="th-more"><summary>관련 기준 ${rest.length}개 더 보기${icon('down',14)}</summary>${rest.map(record).join('')}</details>`:''}
      </section>`;
    }).join('');
    return `<section class="th-goal th-progress" data-progression="${id}" aria-label="${esc(g.name)} 연습의 변화">
      <div class="th-intro"><div class="th-head"><strong>${id} · ${esc(g.name)}</strong>${showAll(id)}</div>
      <div class="th-growth">${g.summary.split(' → ').map(part=>`<span>${esc(part)}</span>`).join(icon('right',14))}</div></div>
      <div class="th-heading"><h3>대표 성취기준과 수업 예시</h3>${g.links.length>groups.length?'<button class="th-expand" type="button">모든 기준 펼치기</button>':''}</div>
      ${legend}<div class="th-timeline">${timeline}</div>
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
      const g=byGoal.get(goalId);
      return `<div class="th-pair">${jump('s/'+id,goalId+' · '+g.name,skill(id).raw.subgoals.indexOf(goalId)+1)}<span>기준 ${g.links.length}개</span></div>`;
    }).join('');
    return `<section class="th-skill-panel" aria-label="세부 사고 기능과 성취기준">
      ${context}<div class="th-heading"><h3>세부 사고 기능</h3>${showAll(id)}</div>
      ${rows}<small>세부 기능을 누르면 과제가 달라지는 과정과 대표 성취기준을 볼 수 있습니다.</small></section>`;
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
  function downloadTable(questions=false){
    const csv=(questions?window.thinkingCSV.questions:window.thinkingCSV)(window.ATLAS);
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a');
    a.download=questions?'성취기준-수업질문.csv':'사고기능-성취기준.csv';
    a.href=URL.createObjectURL(blob);
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  window.Thinking={standard,goal,skillPanel,index,showAll,codeLink,downloadTable};
})();
