// Both pages of the sample are real links. The drawing is only the binding.
function createIntro(db, index, {esc, svg, icon, right, records}) {
  const arrow=svg('M3 12h17m-7-7 7 7-7 7');
  const samples={
    primary:['6국02-01','글 요약','글의 짜임을 살려 요약하려면 무엇을 남겨야 할까?'],
    middle:['9국02-06','자료 대조','두 기사에서 ‘도서관 이용이 늘었다’는 말은 같은 뜻일까?'],
    high:['10공국1-02-01','논증 평가','제시한 근거로 결론을 어디까지 뒷받침할 수 있을까?']
  };
  const title=`<p class="intro-edition">초·중·고 국어 교사를 위한 교육과정 해설</p>
    <h1>문해력 도감</h1>
    <p class="intro-summary">성취기준을 한 구절씩 읽으며<br>학생에게 필요한 사고 기능을 살펴보세요.</p>`;
  const examples='<span>검색 예시</span>'+['초5 읽기','중2 매체','고등 문학'].map((q,i)=>
    `<button id="example-${i}" type="button">${q}</button>`).join('');

  const binding=`<svg class="binding" viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="none">
    <defs>
      <linearGradient id="leaf" x2="1" y2="0">
        <stop stop-color="#faf8f1"/><stop offset=".08" stop-color="#fffef9"/>
        <stop offset=".63" stop-color="#fffefa"/><stop offset=".86" stop-color="#faf9f2"/>
        <stop offset=".96" stop-color="#f4f2e8"/><stop offset="1" stop-color="#e2dfd3"/>
      </linearGradient>
      <linearGradient id="spine" x2="1" y2="0">
        <stop stop-color="#103c39"/><stop offset=".35" stop-color="#29625c"/>
        <stop offset=".67" stop-color="#205a52"/><stop offset="1" stop-color="#0d403a"/>
      </linearGradient>
      <path id="sheet" d="M34 33Q184 6 320 49V369Q190 326 34 350Z"/>
      <g id="leaves">
        <path d="M13 49Q190 30 320 67V386Q187 360 13 381Q8 381 8 375L8 56Q8 50 13 49Z" fill="#124e49" stroke="#0d403d" stroke-width="2"/>
        <path d="M20 56Q158 29 320 60V379Q180 346 20 369Z" fill="#d3cfc1" stroke="#cec9bb"/>
        <path d="M21 364Q177 342 320 377M22 360Q179 337 320 376M29 356Q181 333 320 372" stroke="#fffdf4" stroke-width="2"/>
        <path d="M24 46Q170 20 320 56V374Q175 334 24 360Z" fill="#f0eee5" stroke="#dbd8cf"/>
        <path d="M29 39Q157 20 320 52V372Q184 330 29 355Z" fill="#faf8f1" stroke="#d4d2c9"/>
        <use href="#sheet" fill="url(#leaf)" stroke="#dddbd2"/>
      </g>
    </defs>
    <path d="M12 64Q170 40 320 66Q472 40 628 64V383Q481 365 345 389Q320 401 295 389Q159 365 12 383Z" fill="#0d3734"/>
    <path d="M296 368H344V389Q320 401 296 389Z" fill="url(#spine)"/>
    <use href="#leaves"/><use href="#leaves" transform="translate(640 0) scale(-1 1)"/>
    <path d="M320 50V371" stroke="#d6d5c9"/>
    <path d="M534 24Q548 22 564 26V100L549 91L534 100Z" fill="#aa7c42" opacity=".15"/>
    <path d="M531 23Q546 21 561 25V94L546 84L531 94Z" fill="#c48737"/>
    <path d="M534 25V88L546 80L558 88V26" stroke="#e4b879" stroke-width="1.2"/>
  </svg>`;
  function bookFor(requested){
    const school=Object.hasOwn(samples,requested)?requested:'primary';
    const [code,,question]=samples[school], sample=records[code];
    const [phrase,skill]=school==='high'?sample.parts.find(p=>p[1]==='G1'):sample.parts[0];
    const excerpt=school==='high';
    const text=excerpt?sample.statement.slice(0,sample.statement.indexOf(phrase)+phrase.length)+' …':sample.statement;
    const line=esc(text).replace(esc(phrase),'<mark>'+esc(phrase)+'</mark>');
    return `<div class="sample-picker" role="group" aria-label="학교급별 수업 예시">
      ${Object.entries(samples).map(([key,[,topic]])=>
        `<button type="button" data-sample="${key}" aria-pressed="${school===key}">${index.schools[key]}<small>${topic}</small></button>`).join('')}
    </div>
    <div class="sample-spread" aria-live="polite">${binding}
  <a class="sample-left" href="#${sample.code}" aria-label="${sample.code} 성취기준 해설 보기">
    <span class="leaf-label">성취기준${excerpt?' 발췌':''}</span>
    <strong>${sample.code}</strong>
    <span class="book-copy">${line}</span>
    <span class="read-page">해설 보기 ${arrow}</span>
  </a>
  <a class="sample-right" href="#${skill}?school=${school}" aria-label="${index.schools[school]} 사고 기능 ${esc(db.skills[skill].title)} 보기">
    <span class="leaf-label">사고 기능</span>
    <strong>${esc(db.skills[skill].name)}</strong>
    <span class="book-copy">${question}</span>
    <span class="read-page">기능 보기 ${arrow}</span>
  </a></div>`;
  }

  const grades={primary:'1~2 · 3~4 · 5~6학년',middle:'1~3학년',high:'공통국어 · 선택 과목'};
  const schoolLinks=Object.keys(grades).map(key=>{
    const n=index.sum(index.atSchool(key));
    return `<a class="level-link" href="#standards?school=${key}">
      <span><strong>${index.schools[key]}</strong><small>${n}개</small></span>
      <span>${grades[key]}</span>${arrow}
    </a>`;
  }).join('');
  const understanding=Object.entries(db.readingTypes).map(([key,type])=>
    `<a class="comprehension-link" href="#reading/${key}">${icon(type.icon)}
      <span><strong>${esc(type.name)}</strong><small>${esc(type.short)}</small></span>${right}</a>`
  ).join('');
  const directory=`<section class="intro-index" aria-labelledby="school-title">
    <div class="intro-section-title"><h2 id="school-title">학교급별 성취기준</h2>
      <a href="#standards">전체 ${db.standards.length}개 보기 ${right}</a></div>
    <div class="intro-links">${schoolLinks}</div>
  </section>
  <section class="intro-index" aria-labelledby="skill-title">
    <div class="intro-section-title"><h2 id="skill-title">읽기 이해로 찾기</h2>
      <a href="#functions">사고 기능 전체 보기 ${right}</a></div>
    <div class="intro-links">${understanding}</div>
  </section>`;
  return {title, examples, bookFor, directory};
}
