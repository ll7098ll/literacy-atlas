(() => {
  'use strict';
  const { courses, standards, groups, areas } = window.ATLAS.curriculum;
  const { esc, icon, paper, pair, para, fold, links, quote } = window.UI;
  const total = rows => rows.reduce((a, c) => a + c.counts.reduce((n, m) => n + m), 0);
  const source = (page, label) => `<a class="nc-source" target="_blank" rel="noopener" href="${esc(window.ATLAS.books.national[0])}#page=${page}" title="국어과 교육과정 본문 ${page-6}쪽 · PDF ${page}쪽">${esc(label)} ${icon('external',14)}</a>`;
  const filter = (grade, area, body, label, cls='') =>
    `<button class="${cls}" data-course="${esc(grade)}" data-domain="${esc(area)}" aria-label="${esc(label)}">${body}</button>`;
  const courseOf = k => courses.find(c=>c.grade===k.grade);
  const allButton = (label='교육과정 한눈에 보기') => `<button class="jump" data-action="curriculum">${icon('k',16)}${label}${icon('right',14)}</button>`;
  function overview() {
    const base=courses.filter(c=>c.counts.length>1), electives=courses.filter(c=>c.counts.length===1);
    const totals=[total(base.slice(0,3)),total([base[3]]),total(courses.slice(4))];
    const tableRows=base.map(c=>`<tr><th scope="row">${filter(c.grade,'',c.grade+' <small>'+total([c])+'개</small>',c.grade+' 전체 '+total([c])+'개')}</th>
      ${c.counts.map((n,i)=>`<td>${filter(c.grade,areas[i],`<span>${areas[i]}</span>${n}`,c.grade+' '+areas[i]+' '+n+'개')}</td>`).join('')}
      <td>${filter(c.grade,'',total([c]),c.grade+' '+total([c])+'개')}</td></tr>`).join('');
    const tracks=[...new Set(electives.map(c=>c.track))].map(track=>{
      const subset=electives.filter(c=>c.track===track);
      return `<section><h4>${filter('',track,track+' <small>'+total(subset)+'</small>',track+' 전체')}</h4>
        ${subset.map(c=>filter(c.grade,'',c.grade+' <b>'+total([c])+'</b>',c.grade+' '+total([c])+'개')).join('')}</section>`;
    }).join('');
    return `<div class="nc-intro"><div><strong>성취기준 ${standards.length}개</strong>
      <p>초등 ${totals[0]}개　중학교 ${totals[1]}개　고등학교 ${totals[2]}개</p></div>
      ${filter('','','전체 기준 보기'+icon('right',16),'전체 성취기준 보기','btn project')}</div>
      <label class="nc-by-skill">사고 기능으로 찾기
        <select id="ncSkill"><option value="">사고 기능 선택 · 36개</option>
        ${window.ATLAS.d.skills.map(s=>`<option value="${s.id}">${s.id} · ${esc(s.title)} (${window.atlasSearch.bySkill.get(s.id).length}개)</option>`).join('')}</select>
      </label>
      <h3>국어 · 공통국어</h3>
      <p class="nc-desc">학년군이나 과목, 영역별 숫자를 누르면 해당 수업 활동이 열립니다.</p>
      <table class="nc-matrix"><thead><tr><th scope="col">학년군 · 과목</th>${areas.map(a=>`<th scope="col">${a}</th>`).join('')}<th scope="col">계</th></tr></thead>
      <tbody>${tableRows}</tbody></table><h3>고등학교 선택 과목</h3>
      <div class="nc-courses">${tracks}</div>
      <div class="papers">${paper('national',1,'교육과정 원문')+paper('activities',1,'성취기준별 활동집')}
        <button class="btn paper" data-action="thinkingCSV">${icon('list',17)}사고 기능 연결표 받기 · CSV</button>
        <button class="btn paper" data-action="questionCSV">${icon('list',17)}수업 질문 검토표 받기 · CSV</button></div>
      <p class="nc-desc">교육부 고시 제2022-33호 [별책 5] 국어과 교육과정에 수록된 기준입니다. 수업 활동과 관찰 예시는 도감에서 구성했습니다.</p>`;
  }
  function heading(k) {
    const group=groups[k.groupKey], course=courseOf(k);
    const explanation=k.explanation
      ? fold('성취기준 해설',para(k.explanation)+source(k.explanationPage,'해설 원문 · PDF '+k.explanationPage+'쪽'))
      : '';
    const advice=fold((course.counts.length===1?course.grade:k.domain)+' · 성취기준 적용 시 고려 사항',
      `<ul>${group.notes.map(n=>'<li>'+esc(n)+'</li>').join('')}</ul>`+
      source(group.advicePage,'고려 사항 원문 · PDF '+group.advicePage+'쪽'));
    const linksToSource=[
      [course.goals,'성격 및 목표'],[group.structure,'내용 체계'],
      [course.teaching,'교수·학습'],[course.assessment,'평가']
    ].map(([page,label])=>source(page,label)).join('');
    return `<section class="nc-standard"><div class="nc-label"><b>성취기준 원문</b>
      ${source(k.page,'본문 '+(k.page-6)+'쪽 · PDF '+k.page+'쪽')}</div>
      ${para(k.statement)}
      <div class="nc-guidance">${explanation}${advice}
      ${fold('교육과정 근거와 관련 쪽',para('교육부 고시 제2022-33호 [별책 5] 국어과 교육과정')+
        `<div class="nc-sources">${linksToSource}</div>`+
        links(['f/K1',...(k.earlierSource?['f/'+k.earlierSource]:[])]))}
      </div></section>`;
  }
  function activity(k, learner) {
    return `<section class="nc-example"><div class="nc-label"><h3>수업 활동 예시</h3>${learner}</div>
      <div class="nc-material">${para(k.material)}</div>${quote('학생에게 묻기',k.prompt)}
      ${pair('관찰 예시',k.check)}
      <div class="papers">${paper('activities',k.guidePage,'활동집 '+k.guidePage+'쪽')}${allButton()}</div></section>`;
  }
  window.Curriculum={heading,activity,overview,allButton};
})();
