// The comparison passage stays the same when a standard or purpose changes.
// Only the official wording, course and page come from the curriculum.
(() => {
  'use strict';
  const standards = new Map(window.ATLAS.curriculum.standards.map(k => [k.code, k]));
  const sets = {
    summary: {
      label: '요약하기', title: '우산꽂이의 자리', first: ['4국02-02', '6국02-01'],
      common: '글 전체를 설명하려면 어떤 내용을 남겨야 할까?',
      passage: [
        '비가 올 때마다 복도가 젖었다. 아이들은 교실 안쪽 우산꽂이까지 젖은 우산을 들고 걸었다. 민지는 양말까지 젖었다.',
        '학생회가 파란 우산꽂이를 현관으로 옮겼다. 아이들이 들어오자마자 우산을 놓으니 복도에 물자국이 줄었다.'
      ],
      source: '9국02-02 수업 자료를 두 문단으로 고쳐 쓴 글입니다.',
      aimLabel: '중학교 읽기 목적', aims: ['다른 반에 해결책 전하기', '시설 담당자에게 이동 결과 알리기'],
      rows: {
        '2국02-03': {
          phrase: '중심 내용', skills: 'D1 · D3', focus: '글 전체를 대표하는 내용 고르기',
          question: '‘민지의 양말’과 ‘우산꽂이를 옮긴 뒤’ 중 어느 제목이 더 어울릴까? 왜 그렇게 생각했니?',
          answer: '‘우산꽂이를 옮긴 뒤’요. 우산꽂이를 옮겨서 복도가 덜 젖게 된 이야기예요.',
          observe: '민지에게 생긴 일과 반 전체에 생긴 변화를 구별하는지 봅니다.'
        },
        '4국02-02': {
          phrase: '문단과 글에서 중심 생각을 파악하고', skills: 'D3a · D3c', focus: '예를 덜고 두 문단의 요지 묶기',
          question: '민지 이야기를 빼도 남는 내용은 뭘까? 두 문단의 중심 생각을 이어 말해 볼래?',
          answer: '복도가 자주 젖어서 우산꽂이를 옮겼더니 물자국이 줄었어요.',
          observe: '첫 문단의 불편과 둘째 문단의 변화를 모두 담았는지 살핍니다.'
        },
        '6국02-01': {
          phrase: '글의 구조를 고려하며', skills: 'D3b · D3c', focus: '원인과 해결책의 관계 살리기',
          question: '우산꽂이의 위치가 왜 중요했는지 드러나게 네 말로 요약해 볼래?',
          answer: '젖은 우산을 들고 교실까지 가느라 복도가 젖었어요. 현관에 바로 우산을 놓으니 물자국이 줄었어요.',
          observe: '우산을 들고 걷는 거리가 줄어든 것이 문제를 어떻게 해결했는지 설명하는지 봅니다.'
        },
        '9국02-02': {
          phrase: '읽기 목적과 글의 구조를 고려하며', skills: 'H1 · D3', focus: '목적에 맞춰 남길 정보 고르기',
          variants: [
            {
              question: '복도가 자주 젖는 다른 반에 해결책을 알려 주자. 무엇을 왜 바꿨는지 짧게 전해 볼래?',
              answer: '교실까지 젖은 우산을 들고 가서 복도가 젖었어요. 현관에 우산꽂이를 놓으니 들어오자마자 우산을 두고 가서 바닥이 덜 젖었어요.',
              observe: '다른 반이 따라 할 수 있게 바꾼 위치와 효과를 남깁니다. 색을 생략해도 되는 이유를 물어보세요.'
            },
            {
              question: '시설 담당자가 여러 우산꽂이 중 옮긴 물건을 찾아야 해. 어느 것을 어디로 옮겼고 효과는 어땠는지 보고해 볼래?',
              answer: '교실 안쪽의 파란 우산꽂이를 현관으로 옮겼더니 복도 물자국이 줄었어요.',
              observe: '물건을 식별할 단서인 색과 원래 위치를 남깁니다. 다른 반에 해결책을 전할 때도 색이 필요할지 물어보세요.'
            }
          ]
        }
      }
    },
    media: {
      label: '매체와 책임', title: '시 낭독 영상의 상영 범위', first: ['4국06-03', '9국06-04'],
      common: '누가 어디까지 허락했을까? 영상을 보여 주기 전에 무엇을 바꿔야 할까?',
      passage: [
        '우리 모둠은 지수가 쓴 시를 민호가 읽는 영상을 만들었다. 지수는 “내 이름을 적고 우리 반에서만 시를 보여 줘.”라고 했다. 민호는 “촬영은 좋아. 내 얼굴은 우리 반 친구들에게만 보여 줘.”라고 했다.',
        '영상을 미리 본 친구가 말했다. “자막이 작아서 시가 잘 안 보여. 마지막에 웃음소리를 넣으니 민호를 놀리는 것 같아.”'
      ],
      source: '공개 대상에 따라 선택이 달라지는지 살펴보는 도감의 창작 사례입니다.',
      aimLabel: '영상을 볼 사람', aims: ['우리 반 친구들', '전교생'],
      rows: {
        '4국06-03': {
          phrase: '매체 소통 윤리를 고려하여', skills: 'S3', focus: '허락한 대상과 이용 조건 확인하기',
          variants: [
            {
              question: '우리 반에서 영상을 보려고 해. 지수와 민호가 부탁한 것을 어떻게 지킬까?',
              answer: '시를 쓴 지수의 이름을 넣고 우리 반에서만 보여 줘요. 민호 얼굴이 나오는 영상을 다른 반에 보내지 않아요.',
              observe: '이름을 적는 조건과 영상을 보여 줄 범위를 각각 확인하는지 봅니다.'
            },
            {
              question: '전교생에게 보여 달라는 요청이 왔어. 지금 영상을 그대로 틀어도 될까? 누구에게 무엇을 물을까?',
              answer: '두 친구 모두 우리 반까지만 허락했어요. 지수에게 시를, 민호에게 얼굴을 전교생에게 보여 줘도 될지 먼저 물어볼래요.',
              observe: '촬영을 허락하더라도 전교 상영에 대한 의사는 따로 확인해야 한다는 점을 짚는지 봅니다.'
            }
          ]
        },
        '9국06-04': {
          phrase: '수용자의 반응을 고려하며 매체 자료의 제작 과정을 성찰한다', skills: 'S3 · E4 · H3', focus: '반응을 반영해 제작 절차 고치기',
          variants: [
            {
              question: '우리 반 상영 전에 친구의 반응을 어떻게 반영할까? 다음 영상의 제작 순서에 무엇을 넣겠니?',
              answer: '시를 쓴 지수의 이름을 넣고 자막을 키워요. 웃음소리를 빼고 다시 보여 줄래요. 다음에는 편집할 때 미리 보기를 하고 상영 전에 공개 범위를 확인하겠어요.',
              observe: '어떤 반응이 수정으로 이어졌는지, 같은 문제를 언제 다시 점검할지 확인합니다.'
            },
            {
              question: '상영 대상이 전교생으로 바뀌었어. 친구들의 요청과 미리 본 반응을 바탕으로 다음 제작 점검표를 어떻게 바꿀까?',
              answer: '기획할 때 공개할 대상을 정하고 바뀌면 두 친구에게 다시 물어요. 편집 중에 자막 크기와 웃음소리가 주는 느낌을 함께 확인한 뒤 상영 여부를 정해요.',
              observe: '공개 대상을 다시 확인할 시점과 수용자의 반응을 반영할 편집 단계를 구별하는지 봅니다.'
            }
          ]
        },
        '12문영01-10': {
          phrase: '수용과 생산 활동에 따르는 윤리적 책임', skills: 'S3 · E4', focus: '작품과 사람을 어떻게 재현할지 결정하기',
          variants: [
            {
              question: '우리 반에서만 상영한다면 웃음소리를 남겨도 될까? 시와 낭독자를 어떻게 보여 줄지 모둠에 제안해 봐.',
              answer: '웃음소리가 민호를 평가하는 신호처럼 들릴 수 있어요. 시를 쓴 지수의 이름을 밝히고, 소리를 뺀 판도 함께 보며 시의 여운과 낭독자의 뜻이 어떻게 달라지는지 토의할래요.',
              observe: '표현 선택이 작품과 낭독자에 대한 해석에 미치는 영향을 설명하고 대안을 제안하는지 살핍니다.'
            },
            {
              question: '전교 상영 요청에 어떻게 답할까? 두 친구의 뜻과 영상이 낳을 해석을 함께 고려해 대안을 제안해 봐.',
              answer: '우리 반 친구들과 달리 다른 학생들은 웃음소리를 조롱으로 받아들일 수 있어요. 두 친구와 소리와 장면을 다시 검토하고, 전교 상영에 동의하지 않으면 반에서만 상영하자고 제안할래요.',
              observe: '관객의 배경이 해석에 미치는 영향과 창작자·낭독자의 선택을 함께 고려하는지 봅니다.'
            }
          ]
        }
      }
    }
  };

  function normalize(state = {}) {
    const set = state.set === 'media' ? 'media' : 'summary';
    const {rows, first} = sets[set];
    const left = Object.hasOwn(rows, state.left) ? state.left : first[0];
    const right = Object.hasOwn(rows, state.right) && state.right !== left
      ? state.right : first.find(code => code !== left);
    return {set, left, right, aim: Number(state.aim) === 1 ? 1 : 0};
  }
  function lesson(state, side) {
    const row = sets[state.set].rows[state[side]];
    return {...row, ...row.variants?.[state.aim]};
  }
  function render(input) {
    const {esc, icon} = window.UI;
    const state = normalize(input);
    const {set, left, right, aim} = state;
    const data = sets[set];
    const choice = (key, value, label, selected) =>
      `<button type="button" data-study="${key}" value="${value}" aria-pressed="${selected}">${esc(label)}</button>`;
    const hasAim = [left, right].some(code => data.rows[code].variants);
    const purpose = hasAim
      ? `<div class="study-mode"><b>${data.aimLabel}</b><div class="study-switch" role="group" aria-label="${data.aimLabel}">
          ${data.aims.map((label, i) => choice('aim', i, label, i === aim)).join('')}
        </div></div>`
      : `<button type="button" class="study-more" data-study="middle">중학교에서 읽기 목적 바꿔 보기 ${icon('right', 16)}</button>`;
    const column = side => {
      const code = state[side], k = standards.get(code);
      const row = lesson(state, side);
      const label = side === 'left' ? '첫 번째' : '두 번째';
      const options = Object.keys(data.rows).map(id => {
        const grade = standards.get(id).grade;
        return `<option value="${id}" ${id === code ? 'selected' : ''}>${esc(grade)} · ${id}</option>`;
      }).join('');
      const original = esc(k.statement).replace(row.phrase, `<mark>${row.phrase}</mark>`);
      const link = window.ATLAS.books.national[0] + '#page=' + k.page;
      return `<section class="study-side" aria-label="${label} 기준 ${code}">
        <label class="study-pick"><span>${label} 기준</span>
          <select aria-label="${label} 성취기준" data-study="${side}">${options}</select>
        </label>
        <div class="study-official">
          <a href="${esc(link)}" target="_blank" rel="noopener" aria-label="${code} 성취기준 원문 PDF ${k.page}쪽 새 창에서 열기">성취기준 원문 · PDF ${k.page}쪽 ${icon('external', 14)}</a>
          <p>${original}</p>
        </div>
        <div class="study-focus"><b>달라지는 판단 · ${row.skills}</b><h3>${esc(row.focus)}</h3></div>
        <div class="study-question"><b>교사의 발문</b><p>${esc(row.question)}</p></div>
        <div class="study-answer"><b>학생의 답 예시</b><p>“${esc(row.answer)}”</p></div>
        <p class="study-observe"><b>관찰할 점</b> ${esc(row.observe)}</p>
        <div class="study-actions">
          <button type="button" data-study="present" value="${side}" aria-label="${code} 학생 화면과 인쇄">${icon('l', 17)}학생 화면 · 인쇄</button>
          <button type="button" data-jump="k/${code}" aria-label="${code} 원래 수업 보기">원래 수업 보기 ${icon('right', 15)}</button>
        </div>
      </section>`;
    };
    return `<div class="study-page">
      <div class="study-head"><h1>같은 글로 비교</h1>
        <div class="study-switch" role="group" aria-label="비교 주제">
          ${Object.keys(sets).map(key => choice('set', key, sets[key].label, key === set)).join('')}
        </div>
      </div>
      <section class="study-text" aria-label="비교용 글">
        <div class="study-topic"><h2>${data.title}</h2><strong>${data.common}</strong></div>
        <div class="study-passage">${data.passage.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <small>${data.source}</small>
      </section>
      <div class="study-bar"><h2>두 기준에서 무엇이 달라질까?</h2>${purpose}</div>
      <div class="study-grid">${column('left')}${column('right')}</div>
      <p class="study-note">원문에서 강조한 구절과 사고 기능 연결, 발문, 학생의 답은 도감의 수업 제안입니다. ${set === 'media'
        ? '참여 태도와 윤리적 책임은 여러 차례의 제작과 공유 과정에서 살펴보세요.'
        : '학년별 원래 수업에서는 각 기준에 맞춘 글과 활동을 볼 수 있습니다.'}</p>
    </div>`;
  }
  function handle(event, input, navigate, present) {
    const el = event.target.closest('[data-study]');
    if (!el) return false;
    const key = el.dataset.study, value = el.value;
    const selection = key === 'left' || key === 'right';
    if (event.type !== (selection ? 'change' : 'click')) return false;
    const state = normalize(input);
    if (key === 'present') {
      present(sets[state.set].passage.join('\n\n'), lesson(state, value).question);
      return true;
    }
    if (state[key] === value || (key === 'aim' && Number(value) === state.aim)) return true;
    if (selection) {
      const other = key === 'left' ? 'right' : 'left';
      if (state[other] === value) state[other] = state[key];
      state[key] = value;
    } else if (key === 'middle') {
      state.right = '9국02-02';
      state.aim = 0;
    } else if (key !== 'set' && key !== 'aim') return false;
    navigate(normalize(key === 'set' ? {set: value} : key === 'aim' ? {...state, aim: value} : state));
    const target = key === 'middle' ? '[data-study="aim"]' : selection
      ? `select[data-study="${key}"]` : `[data-study="${key}"][aria-pressed="true"]`;
    document.querySelector(target)?.focus({preventScroll: true});
    return true;
  }
  window.CompareStudy = {render, handle, normalize};
})();
