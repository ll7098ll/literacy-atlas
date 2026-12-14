// A classroom screen is built from learner-facing fields only. Teacher markup,
// future prompts and closed notes are kept out of the projected/printed page.
(() => {
  'use strict';
  const escape = text => String(text ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const panel = (text, heading = '') => ({ text, heading });
  const art = (svg, label) => ({ html: `<svg class="cls-art" role="img" aria-label="${label}" viewBox="0 0 320 235" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${svg}</svg>` });
  const cards = (...words) => ({ html: `<div class="cls-cards">${words.map(w => `<span>${escape(w)}</span>`).join('')}</div>` });
  const frame = (label, task, panels, options) => ({ label, task, panels, ...options });

  const flower = art(`
    <ellipse cx="160" cy="216" rx="73" ry="8" fill="#e5efef" stroke="none"/>
    <path d="M160 89Q150 145 164 213"/>
    <path d="M159 189Q110 195 75 142Q128 132 159 189ZM159 172Q168 125 244 124Q225 175 159 172Z" fill="#8ace96"/>
    <path d="M113 161L159 189M159 172L208 146"/>
    <g fill="#ffdb64">${Array.from({length: 8}, (_, i) =>
      `<ellipse cx="160" cy="42" rx="20" ry="30" transform="rotate(${i * 45} 160 79)"/>`).join('')}</g>
    <circle cx="160" cy="79" r="29" fill="#ec9a58"/>
    <path d="M148 76h1M171 76h1M159 89h1" stroke-width="6"/>
  `, '줄기에 잎이 두 장 달린 노란 꽃 그림');
  const chain = art(`
    <g transform="rotate(-30 160 115)">
      <rect x="24" y="72" width="158" height="86" rx="43" stroke-width="27"/>
      <rect x="24" y="72" width="158" height="86" rx="43" stroke-width="18" stroke="#ffd85e"/>
      <rect x="133" y="80" width="158" height="70" rx="35" stroke-width="27"/>
      <rect x="133" y="80" width="158" height="70" rx="35" stroke-width="18" stroke="#71acff"/>
      <path d="M155 155Q193 138 177 96" stroke-width="27"/>
      <path d="M150 157Q194 140 175 92" stroke-width="18" stroke="#ffd85e"/>
    </g>`, '서로 연결된 종이 고리 두 개');
  const tree = art(`
    <path d="M53 208H275M99 159C31 161 48 79 81 80C73 4 201 -12 215 59C280 58 289 162 220 161Z" fill="#89d59b"/>
    <path d="M149 207V139L115 105L149 126L155 72L164 127L205 95L166 143L172 207Z" fill="#cf9661"/>
    <path d="M212 172H248L242 207H218Z" fill="#fff"/>
    <rect x="208" y="166" width="44" height="10" rx="5" fill="#ffd765"/>
  `, '큰 나무 아래에 놓인 컵 한 개');

  function lunchTable(block) {
    const rows = block.text.trim().split('\n').map(row => {
      const [day, people, amount] = row.trim().split(/\s+/);
      return `<tr><th scope="row">${escape(day)}</th><td>${escape(people)}</td><td>${escape(amount)}</td></tr>`;
    });
    return { heading: block.heading, html: `<table aria-label="급식실 기록 A"><thead><tr><th scope="col">요일</th>
      <th scope="col">급식 인원</th><th scope="col">잔반 총량</th></tr></thead><tbody>${rows.join('')}</tbody></table>` };
  }

  function lessonFrames({ id, blocks, questions: q }) {
    const [a, b, c, d] = blocks;
    switch (id) {
      case 'L1': return [
        frame(a.heading, a.text, [flower], { next: '글자 공개', gate: true }),
        frame('소리와 글자', q[0], [{ html: `<div class="cls-cards"><span>꽃<em>이</em></span><span>꽃<em>만</em></span></div>
          <div class="cls-cover"><button type="button" data-cls="cover">뒤에 붙은 말 가리기</button></div>` }], { next: '가리고 쓰기' }),
        frame('듣고 쓰기', q[1], [flower], { next: '새 낱말' }),
        frame('다른 낱말', '낱말을 읽고 받침을 확인하자.', [cards('옷')], {next: '가리고 쓰기'}),
        frame('듣고 쓰기', q[2], []),
        frame('되돌아보기', q[3], [])
      ];
      case 'L2': return [
        frame('두 장소', q[0], [a]),
        frame('처음 예상한 일', q[1], [a], { next: '예상과 근거를 말한 뒤 공개', gate: true }),
        frame('다시 예상하기', q[2], [a, panel(b.text, '새 소식')], { previousNote: 1 }),
        frame('두 사람의 속말', q[3], [a])
      ];
      case 'L3': {
        const record = lunchTable(a);
        return [
          frame('제목 살피기', q[0], [b], { next: '기록 공개', gate: true }),
          frame('두 날 비교하기', q[1], [b, record]),
          frame('근거 확인하기', q[2], [b, record]),
          frame('기사 다시 쓰기', q[3], [b, record])
        ];
      }
      case 'L4': return [
        frame('먼저 읽을 글', '비가 오는 날 마술을 볼 수 있는지 알아보려면 어떤 글부터 읽을까? 느낌을 알고 싶을 때는 어떨까?', [a,b,c,d]),
        frame('두 표의 행선지', q[0], [a,b]),
        frame('제목과 소리', q[1], [b,c]),
        frame('부탁과 근거', q[2], [d]),
        frame('안내문 쓰기', q[3], [a,b])
      ];
    }
  }

  // Show only the passage needed to answer the current prediction.
  function readingPanels({ id, text, text_title }, n) {
    const lines = text.split('\n');
    if (id === 'J03' && n <= 2) return [panel(lines.filter(line => !line.startsWith('(')).join('\n'), '대사')];
    if (id === 'J05' && n < 4) return [panel(text.split(' 하니')[0] + ' …')];
    if (id === 'J06' && n < 3) return [panel(n === 1 ? lines[0] : lines.slice(0,2).join('\n'))];
    if (n === 1) {
      if (id === 'J07') return [panel(text.split('.')[0] + '.')];
      if (id === 'J10') return [chain];
      if (['J12','J18'].includes(id)) return [panel(text_title, '제목')];
      if (['J13','J15'].includes(id)) return [panel(lines[0], '제목')];
      if (id === 'J16') return [tree];
    }
    return [panel(text)];
  }

  // A few original skill cards describe what the teacher should prepare.
  // Present the actual pieces to the class, keeping dictation words hidden.
  function skillFrames(card) {
    const { skill: id, material, question, transfer, probe } = card;
    const pieces = {
      A1: [cards('●','●','●')],
      A2: [panel('나는 간다\n너는 간다')],
      A3: [panel('금요일까지 빌려줄게', '첫 번째 책'), panel('생일 선물이야', '두 번째 책')],
      B1: [cards('ㄴ','ㅁ','ㅏ','ㅓ')],
      B2: [cards('ㄱ','ㅜ','ㄴ','ㅅ','ㅗ'), cards('구','군')],
      B3: [flower, panel('꽃이 피었다.\n꽃만 남았다.')],
      B4: [flower],
      C1: [panel('냄비를 덮다.\n먼지가 들어가지 않게 냄비에 덮개를 씌웠다.')],
      C2: [panel('파란 모자를 쓴 학생은 앞줄에 서세요.')],
      C3: [panel('민지가 준호를 불렀다.\n준호를 민지가 불렀다.\n민지를 준호가 불렀다.')],
      C4: [panel(material.split('’')[0].slice(1)), cards('인형극 표','마술 표')],
      D1: [panel('민지는 지도를 폈다. 그 위에 길을 그렸다.'), cards('민지','지도')],
      D2: [panel('지우는 마른 화분을 보고 물뿌리개를 들었다.'),panel('그런데 통에 구멍이 나 물을 줄 수 없었다.', '다음 문장')],
      D3: [panel(material.slice(material.indexOf('①')).replace(/ ([②③])/g, '\n$1'))],
      D4: [panel('약속한 친구가 아직 안 온다.\n㉠ 나는 기다렸다.\n㉡ 시곗바늘만 한 바퀴 돌았다.')],
      E1: [panel('한 사람만 그림을 보고 설명해요. 짝은 글만 보고 장면을 그려요.')],
      E2: [cards('오늘 합창 연습이 떨렸다','토요일 오후 두 시','학교 강당','입구에서 표 받기')],
      E3: [panel('우리 반 도서관은 책을 찾기 쉽다.'), cards('책장별 번호','입구에 분류표','창가에 푹신한 의자')],
      F1: [panel(material), panel('어디로 가나요?\n장소를 왜 옮겼나요?', '두 질문')],
      F2: [panel('별뉴스  “시청 설문 A에 따르면…”\n솔신문  “시청 설문 A에 따르면…”', '가상 기사'),
        panel('별뉴스 소개의 운영자  별미디어\n외부 매체 목록의 운영자  별미디어')],
      F3: [panel('㉠ 5월 입장 130회\n㉡ 5월 방문자 100명\n같은 사람은 한 명으로 센다.', '가상 도서관')],
      H4: [panel('매일 2시·4시', '시간표'), panel('5일만 2시 취소', '앱 알림')],
      S1: [cards('동물 만화','짧은 과학 글','긴 모험담')],
      S2: [panel('첫 발표 때 종이 끝이 자꾸 구겨졌다.', '예문')]
    };
    const tasks = {
      A1: '선생님이 들려주는 말에서 맨 끝소리만 빼면 뭐가 남을까?',
      B1: '들은 두 말에서 달라지는 자리에는 어떤 카드를 놓을까?',
      B4: '선생님이 읽어 주는 문장을 적어 보자. ' + question
    };
    const next = {
      A1: '두 낱말을 듣고, 첫 번째 낱말의 끝소리를 뺐다가 다시 붙여 말해 보자.',
      A2: '두 문장을 읽고 달라진 칸을 찾아보자.',
      B1: '새로 들은 글자를 카드 두 장으로 만들고 읽어 보자.',
      B3: '새로 들은 두 문장의 첫 말을 적고, 같은 부분을 표시해 보자.',
      B4: '새 문장을 듣고 적어 보자. 다시 들으며 다른 부분을 고쳐 보자.',
      H4: '‘매일 점심 제공’과 ‘금요일만 도시락 지참’을 보고 목요일과 금요일에 무엇을 준비할지 정하자.',
      S1: '지난번에 고른 글과 새 글을 두고 계속 읽기, 바꾸기, 쉬기 중에서 골라 보자.'
    };
    const core = frame('함께 생각하기', tasks[id] || question, pieces[id] || [panel(material)], {
      probe: id === 'A1' ? '두 낱말의 끝소리가 같은지 다른지 알겠니?' : probe,
      next: '새로 해 보기'
    });
    const fresh = id === 'B1' ? pieces.B1 : id === 'A2' ? [panel('나도 간다\n나도 온다')] : [];
    const start = id === 'B3' ? [frame('먼저 듣기', '선생님이 읽어 주는 두 문장에서 그림의 이름이 어떻게 들렸나요?', [flower], { next: '글자 공개', gate: true })] : [];
    return [...start, core, frame('새로 해 보기', next[id] || transfer, fresh)];
  }

  function activity(kind, id) {
    const { d, rw } = window.ATLAS;
    if((kind==='inquiry' && id?.code==='4국01-01')||(kind==='k' && id==='4국01-01')){
      const task=window.atlasSearch.byKey.get('k/4국01-01').raw;
      const question=kind==='k'?task.prompt:id.question;
      return {title:'안내 방송',type:'듣기',frames:[
        frame('듣고 말하기',question,[panel('방송을 듣고 기억에 남은 말을 적어 보세요.')],{gate:true,next:'방송 대본 공개'}),
        frame('다시 확인하기',question,[panel(task.material,'방송 대본')],{previousNote:0})
      ]};
    }
    if(kind==='inquiry' && id?.passage && id?.question){
      return {title:'함께 생각하기',type:'국어',frames:[
        frame('질문',id.question,[panel(id.passage)])
      ]};
    }
    if (kind === 'k') {
      const task=window.atlasSearch.byKey.get('k/'+id)?.raw;
      if (id==='4국02-03') {
        const [first,last]=task.material.split(' 뒷부분 ');
        return {title:task.title,type:id,frames:[
          frame('예상하기','앞부분을 읽고 궁금한 점과 예상 답을 말해 보자.',[panel(first)],{gate:true,next:'뒷부분 공개'}),
          frame('확인하기','나머지를 읽고 예상과 맞는지 확인하자. 무엇을 다시 읽어야 할까?',[panel(first),panel(last,'뒷부분')],{previousNote:0})
        ]};
      }
      if (id==='2국04-02') return {title:task.title,type:id,frames:[
        frame('소리와 글자',task.prompt.split(' 글을 가리고')[0],[panel(task.material)],{next:'글 가리기'}),
        frame('듣고 쓰기','첫 문장을 듣고 써 볼까? 쓴 뒤에 앞 화면과 비교해 보자.',[])
      ]};
      if (task) return { title:task.title, type:'국어', frames:[
        frame(task.code,task.prompt,[panel(task.material)])
      ] };
    }
    const read = d.teaching.genre_cases.find(c => c.id === id);
    if (kind === 'r' && read) return {
      title: read.text_title, type: '읽기',
      frames: read.reading_route.map(s => frame(s.phase, s.task, readingPanels(read, s.order)))
    };
    if (kind === 'w' && read) {
      const write = d.writing.cases.find(w => w.genre_case === id);
      return { title: write.name, type: '쓰기', frames: write.stages.map(s => {
        const pieces = [panel(read.text, '원문')];
        if (s.order >= 3) pieces.push(panel(write.draft, '고쳐 볼 초고'));
        return frame(s.title, s.question, pieces, { assignment: write.task });
      }) };
    }
    if (kind === 's') {
      const card = d.teaching.cards.find(c => c.skill === id);
      if (card) return { title: d.skills.find(s => s.id === id).title, type: '짧은 활동', frames: skillFrames(card) };
    }
    if (kind === 'l') {
      const lesson = d.teaching.lessons.find(l => l.id === id);
      if (lesson) return { title: lesson.title, type: '통합 수업', frames: lessonFrames(lesson) };
    }
    if (kind === 't') {
      const source = rw.cases.find(c => c.id === id);
      if (!source) return;
      const target = rw.cases.find(c => c.id === source.far.target);
      const practice = (label, {probe}) => frame(label, probe.task, [panel(probe.text)]);
      return { title: '다른 글로 연습하기', type: '읽기와 쓰기', frames: [
        practice('읽고 쓰기', source.lessons.RW),
        practice('쓰고 읽기', source.lessons.WR),
        frame('다른 장르에 적용하기', source.far.task, [panel(target.text, target.text_title)])
      ] };
    }
  }

  const paths = {
    screen: 'M3 4h18v12H3ZM8 21l4-5 4 5',
    print: 'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
    close: 'M5 5l14 14M5 19L19 5',
    prev: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    restart: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
    pen: 'M4 20l4-1L21 6l-3-3L5 16l-1 4M14 7l3 3M14 20h7',
    underline: 'M6 3v8a6 6 0 0 0 12 0V3M4 21h16'
  };
  const icon = name => `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  let closeCurrent;

  window.openClassroom = (kind, id, step = 1) => {
    if (kind === 't' && typeof id === 'string' && id.includes('.')) {
      const [base, path] = id.split('.');
      id = base;
      step = path === 'WR' ? 2 : path === 'RW' ? 1 : 3;
    }
    const plan = activity(kind, id);
    if (!plan) return false;
    closeCurrent?.();
    const { title, type, frames } = plan;
    const count = frames.length;
    let index = kind === 'l' ? 0 : Math.max(0, Math.min(count - 1, (parseInt(step, 10) || 1) - 1));
    const notes = new Map(), marks = new Map();
    const priorTitle = document.title;
    const room = document.createElement('dialog');
    room.className = 'cls-room';
    room.setAttribute('aria-labelledby', 'cls-title');
    room.innerHTML = `<div class="cls-top">
      <span class="cls-mode">${icon('screen')}<span>학습자 화면</span></span>
      <h1 id="cls-title">${escape(title)}</h1>
      <button type="button" data-cls="print" aria-label="현재 화면 인쇄" title="현재 화면 인쇄">${icon('print')}<span>인쇄</span></button>
      <button type="button" data-cls="close" aria-label="학습자 화면 닫기" title="닫기 (Esc)">${icon('close')}<span>닫기</span></button>
    </div>
    <div class="cls-scroll"><div class="cls-stage"></div></div>
    <div class="cls-nav"></div>`;
    const select = selector => room.querySelector(selector);
    const stage = select('.cls-stage');
    const nav = select('.cls-nav');
    nav.hidden = count === 1;
    const scroller = select('.cls-scroll');

    function render() {
      const current = frames[index];
      const { label, panels, task, assignment, probe, previousNote } = current;
      const previous = notes.get(previousNote);
      const text = panels.some(p => p.text);
      const prepared = panels.map((piece, i) => {
        const { heading, html, text } = piece;
        return `<div class="cls-piece">${heading ? `<h2>${escape(heading)}</h2>` : ''}
          ${html || `<p class="cls-text" data-piece="${i}">${escape(text)}</p>`}</div>`;
      }).join('');
      stage.classList.toggle('cls-single', !panels.length);
      stage.innerHTML = `${panels.length ? `<section class="cls-paper" aria-label="활동 자료">
        ${text ? `<div class="cls-tools"><button type="button" data-cls="mark" aria-pressed="false">${icon('underline')}밑줄 긋기</button>
          <button type="button" data-cls="clear" hidden>밑줄 지우기</button></div>` : ''}
        ${prepared}</section>` : ''}
        <section class="cls-prompt" aria-label="활동 질문">
          <div class="cls-label">${type} <span aria-hidden="true">·</span> ${escape(label)}</div>
          ${assignment ? `<p class="cls-assignment">${escape(assignment)}</p>` : ''}
          <h2 tabindex="-1" id="cls-question">${escape(task)}</h2>
          ${probe ? `<details class="cls-probe"><summary>한 번 더 생각하기</summary><p>${escape(probe)}</p></details>` : ''}
          ${previous ? `<div class="cls-previous"><b>처음 예상한 일</b><p>${escape(previous)}</p></div>` : ''}
          <details class="cls-note"${notes.has(index) ? ' open' : ''}>
            <summary>${icon('pen')}내 생각 적기</summary>
            <textarea rows="4" aria-label="내 생각" autocomplete="off" spellcheck="false" placeholder="화면을 닫으면 사라져요."></textarea>
          </details>
          <div class="cls-print-answer"></div>
        </section>`;
      const last = index === count - 1;
      nav.innerHTML = `<button type="button" data-cls="prev"${!index ? ' disabled' : ''}>${icon('prev')}이전</button>
        <div class="cls-progress" aria-label="현재 ${index + 1}단계, 전체 ${count}단계">
          <span>${index + 1} / ${count}</span>
          <div aria-hidden="true">${frames.map((_, i) => `<i class="${i === index ? 'cls-now' : i < index ? 'cls-done' : ''}"></i>`).join('')}</div>
        </div>
        <button type="button" data-cls="${last ? 'restart' : 'next'}">${last ? '처음으로' : current.next || '다음'}${icon(last ? 'restart' : 'next')}</button>`;
      if (text) applyMarks(false);
      select('textarea').value = notes.get(index) || '';
      scroller.scrollTop = 0;
      if (room.open) select('#cls-question').focus({ preventScroll: true });
    }

    // Keep a teacher's explicitly marked words when moving between questions
    // on the same passage. A new passage has its own blank set.
    function marked(piece) {
      const key = frames[index].panels[piece].text;
      if (!marks.has(key)) marks.set(key, new Set());
      return marks.get(key);
    }
    function updateClear() {
      select('[data-cls="clear"]').hidden = ![...room.querySelectorAll('[data-piece]')].some(p => marked(p.dataset.piece).size);
    }
    function applyMarks(enable) {
      select('[data-cls="mark"]').setAttribute('aria-pressed', String(enable));
      for (const p of room.querySelectorAll('[data-piece]')) {
        const i = p.dataset.piece;
        const active = marked(i);
        p.innerHTML = frames[index].panels[i].text.replace(/\S+|\s+/g, (token, offset) => {
          const word = escape(token);
          if (!token.trim()) return word;
          const checked = active.has(offset);
          return enable
            ? `<button type="button" class="cls-word" data-cls="word" data-pos="${offset}" aria-pressed="${checked}">${word}</button>`
            : checked ? `<mark>${word}</mark>` : word;
        });
      }
      updateClear();
    }
    function move(delta) {
      if (index + delta < 0 || index + delta >= count) return;
      index += delta;
      render();
    }
    function beforePrint() {
      select('.cls-print-answer').textContent = select('.cls-note').open ? select('textarea').value : '';
    }
    function close() {
      if (!room.isConnected) return;
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('hashchange', close);
      if (room.open) room.close();
      room.remove();
      notes.clear();
      marks.clear();
      document.body.classList.remove('cls-presenting');
      document.title = priorTitle;
      closeCurrent = null;
    }
    room.addEventListener('close', close);
    room.addEventListener('cancel', event => { event.preventDefault(); close(); });
    room.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.altKey || event.metaKey || event.ctrlKey || event.target.matches('textarea')) return;
      if (event.key === 'ArrowRight' && !frames[index].gate && !event.repeat) move(1);
      if (event.key === 'ArrowLeft' && !event.repeat) move(-1);
    });
    room.addEventListener('input', event => {
      if (event.target.matches('textarea')) notes.set(index, event.target.value);
    });
    room.addEventListener('click', event => {
      const button = event.target.closest('[data-cls]');
      if (!button) return;
      switch (button.dataset.cls) {
        case 'close': close(); break;
        case 'print': window.print(); break;
        case 'next': move(1); break;
        case 'prev': move(-1); break;
        case 'cover': {
          const covered = select('.cls-cards').classList.toggle('cls-covered');
          button.textContent = covered ? '뒤에 붙은 말 보기' : '뒤에 붙은 말 가리기';
          break;
        }
        case 'restart':
          notes.clear(); marks.clear();
          move(-index);
          break;
        case 'mark': applyMarks(button.getAttribute('aria-pressed') !== 'true'); break;
        case 'clear':
          for (const p of room.querySelectorAll('[data-piece]')) marked(p.dataset.piece).clear();
          applyMarks(false);
          select('[data-cls="mark"]').focus();
          break;
        case 'word': {
          const set = marked(button.closest('[data-piece]').dataset.piece);
          const offset = Number(button.dataset.pos);
          if (set.has(offset)) set.delete(offset); else set.add(offset);
          button.setAttribute('aria-pressed', String(set.has(offset)));
          updateClear();
          break;
        }
      }
    });
    render();
    document.body.classList.add('cls-presenting');
    document.body.append(room);
    document.title = title + ' · 학습자 화면';
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('hashchange', close);
    closeCurrent = close;
    room.showModal();
    select('#cls-question').focus({ preventScroll: true });
    return true;
  };
})();
