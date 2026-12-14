// Read the original records when a detail opens. Codes such as F2 appear in
// more than one collection, so navigation always includes the collection key.
(() => {
  'use strict';

  const record = key => window.atlasSearch.byKey.get(key);
  const unique = list => [...new Set(list)];
  const elements = (list, render) => list.map(render).join('');
  const stack = html => html ? '<div class="ev-links">' + html + '</div>' : '';
  const note = text => '<p class="ev-note">' + window.UI.esc(text) + '</p>';
  const tabs = html => '<div data-stepzone>' + html + '</div>';
  const fromList = (kind, list) => stack(elements(list, id => {
    const key = kind + '/' + id;
    return window.UI.jump(key, id + ' · ' + title(key));
  }));
  const paperLink = (type, start, end, label) => window.UI.paper(type, start, end, label);
  const title = key => record(key).title;
  const goal = id => window.ATLAS.d.subgoals.find(g => g.id === id);
  const nStep = (step, length) => Number.isInteger(step) && step >= 1 && step <= length ? step : 0;

  function goalLink(id) {
    const g = goal(id);
    const step = record('s/' + g.skill).raw.subgoals.indexOf(id) + 1;
    return window.UI.jump('s/' + g.skill, id + ' · ' + g.behavior, step);
  }

  const goalLinks = ids => stack(elements(ids, goalLink));
  const citeIds = text => [...text.matchAll(/\[([A-Z]\d+(?: [A-Z]\d+)*)\]/g)].flatMap(m => m[1].split(' '));
  const untagged = text => text.replace(/\s*\[[A-Z]\d+(?: [A-Z]\d+)*\]/g, '').trim();

  function sources(ids) {
    const {jump} = window.UI;
    return stack(elements(unique(ids), id => {
      const key = 'f/' + id;
      return jump(key, id + ' · ' + title(key));
    }));
  }

  function citation(text) {
    return window.UI.para(untagged(text)) + sources(citeIds(text));
  }

  // Edges describe different relations. The order of the three subgoals by
  // itself never creates a relationship. State both the direction and use.
  function neighbors(id) {
    const {esc} = window.UI;
    const relations = {
      proposed_prerequisite: ['먼저 확인해 볼 행동', '이 행동이 도움이 될 수 있는 목표'],
      step_before: ['이 과제에서 앞서 할 일', '이 과제에서 이어 할 일'],
      conditional_support: ['도움이 되는 행동', '이 행동으로 도울 수 있는 목표'],
      revisit: ['여기서 막히면 현재 목표를 다시 살펴요', '막히면 돌아갈 목표'],
      related: ['함께 볼 목표', '함께 볼 목표']
    };
    const edges = window.ATLAS.d.edges.filter(e => e.source === id || e.target === id);
    if (!edges.length) return '';
    const rows = elements(edges, e => {
      const out = e.source === id;
      const label = relations[e.relation][Number(out)];
      const when = e.when === '해당 과제 예시' ? '' : e.when + ' · ';
      return '<div><b>' + esc(when + label) + '</b>' + goalLink(out ? e.target : e.source) + '</div>';
    });
    return '<div class="ev-edges">' + rows + '</div>' +
      note('이 과제의 지도 예시입니다. 학생의 반응에 따라 순서를 바꿀 수 있습니다.');
  }

  function objectives(skill, step) {
    const {fold, jump, pair, quote, section, steps} = window.UI;
    const ids = skill.subgoals;
    if (!step) return fold('세부 목표와 연결 보기', goalLinks(ids));
    const g = goal(ids[step - 1]);
    return tabs(section('세부 목표', steps(ids, step) +
      window.Thinking.goal(g.id) + quote(g.id + ' · ' + g.kind, g.behavior) + pair('과제 조건', g.condition) +
      pair('확인할 행동', g.criterion) + pair('교사의 도움', g.teaching_move) +
      neighbors(g.id) + abroadForGoal(g.id) +
      paperLink('goals', 13 + window.ATLAS.d.areas.findIndex(a => a.id === skill.skill[0])) +
      jump('s/' + g.skill, '처음 질문으로 돌아가기')));
  }

  function guidance(card) {
    const {fold, pair, para, quote} = window.UI;
    // Preserve each condition verbatim. Some cards have two difficulties,
    // and the order is not a success/failure code.
    const choices = elements(card.adaptations, sentence => {
      const cut = sentence.indexOf('면 ');
      return cut < 0 ? para(sentence) : fold(sentence.slice(0, cut + 1), para(sentence.slice(cut + 2)));
    });
    return pair('학생이 이렇게 답했다면', '“' + card.student_response + '”') +
      quote('다시 묻기', card.probe) + choices;
  }

  function skillPractice(card) {
    const {jump, section, fold} = window.UI;
    const {d} = window.ATLAS;
    const lessonLinks = elements(card.units, id => {
      const item = record('l/' + id);
      return jump(item.key, id + ' · ' + item.title + ' · ' + item.raw.length + '분');
    });
    // Start the conditions pilot with the pool notice, keeping all the
    // manuscript's other direct links in their original order.
    const ordered = [...card.genre_steps].sort((a,b) => Number(b.case === 'J09') - Number(a.case === 'J09'));
    const readings = elements(ordered, g =>
      jump('r/' + g.case, g.case + ' · ' + title('r/' + g.case) + ' · 읽기 ' + g.step + '단계', g.step));
    const writing = d.writing.cases.flatMap(w => w.stages.filter(s => s.related_skills.includes(card.skill))
      .map(s => jump('w/' + w.genre_case, w.name + ' · ' + s.order + '단계 ' + s.title, s.order)));
    const readingLesson = lessonLinks ? section('통합 수업', stack(lessonLinks)) : '';
    const usefulLinks = readings ? section('다른 글에서 연습하기', stack(readings)) : '';
    const writingLinks = writing.length ? fold('쓰기에 적용하기 · ' + writing.length + '개 단계', stack(writing.join(''))) : '';
    return readingLesson + usefulLinks + writingLinks;
  }

  function skillDetail(item, step, origin) {
    const {d} = window.ATLAS;
    const {para, quote, fold, pair, links, section, jump} = window.UI;
    const skill = d.skills.find(s => s.id === item.id);
    const c = d.teaching.cards.find(c => c.skill === item.id);
    const active = nStep(step, c.subgoals.length);
    const objectivesHtml = objectives(c, active);
    const ops = window.ATLAS.rw.operations.flatMap((op, i) =>
      [...op.read_goals, ...op.write_goals].some(id => c.subgoals.includes(id)) ? ['b/OP' + (i + 1)] : []);
    const tasks = d.worked_tasks.flatMap((x, i) =>
      x.sequence.some(id => c.subgoals.includes(id)) ? ['a/TASK' + (i + 1)] : []);
    const others = stack(elements(skill.related, id => {
      const related = record('s/' + id);
      return '<div>' + jump(related.key, id + ' · ' + related.title) + note(related.raw.observable) + '</div>';
    }));
    const objectivesFirst = active ? objectivesHtml : '';
    const firstLook = item.id === 'B3' ? note('처음에는 그림만 보여 주고 말을 들려주세요. 두 소리를 비교한 뒤 글자를 공개합니다.') : '';
    const activity = para(skill.observable) + firstLook +
      '<div class="ev-passage">' + para(c.material) + '</div>' +
      quote('첫 질문', c.question) + guidance(c) +
      fold('교사 시범과 예시 답', pair('생각을 소리 내어 말하기', c.think_aloud) + pair('예시 답', c.sample_answer)) +
      fold('새 과제에서 확인하기', para(c.transfer) + pair('관찰할 행동', c.evidence)) +
      paperLink('pck', c.guide_page);
    const meaning = pair('국어 지식', c.content_knowledge) +
      (item.id === 'C4' ? jump('f/Q14', 'Q14 · 한국어기초사전의 ‘단’') : '') +
      pair('생각하는 과정', c.literacy_process) +
      (item.id === 'C4' ? jump('f/R5', 'R5 · 단어 지식과 글의 의미 통합') : '') +
      note('질문과 학생 반응은 수업용으로 만든 예시입니다. 이 활동의 효과는 실제 수업에서 확인해야 합니다.');
    const related = (others ? section('함께 볼 기능', others) : '') +
      (ops.length ? section('읽기와 쓰기를 잇는 사고 작용', links(ops)) : '') +
      (tasks.length ? section('과제 분석', links(tasks)) : '');
    const indexed=new Set(window.atlasSearch.bySkill.get(item.id).map(r=>r.standard.code));
    const extra=item.standards.filter(code=>!indexed.has(code));
    const lens=window.ATLAS.lenses[item.id];
    const lead='<div class="iq-decision">'+pair('학생이 하는 판단',lens.decision)+
      window.Inquiry.button(item.id,'성취기준에서 이 판단 보기',origin)+'</div>';
    return lead + objectivesFirst + (active?'':window.Thinking.skillPanel(item.id,origin)) + activity + skillPractice(c) +
      (active ? '' : objectivesHtml) + fold('왜 이렇게 가르치나요?', meaning) +
      (related ? fold('관련 기능과 과제', related) : '') +
      window.Thinking.index(item.id) +
      (extra.length?fold('관련 수업 활동에서 함께 다루는 기준', fromList('k',extra)):'') +
      fold('참고 문헌', sources([...skill.sources, ...c.sources]));
  }

  function bridgeDetail(b) {
    const {section, quote, para, fold} = window.UI;
    const side = (heading, text, ids) => '<div>' + section(heading, para(text)) + goalLinks(ids) + '</div>';
    return '<div class="ev-duo">' + side('읽을 때', b.read, b.read_goals) +
      side('쓸 때', b.write, b.write_goals) + '</div>' +
      quote('다른 과제에서 확인하기', b.probe) + (['O09','O10'].includes(b.id)?paperLink('rw',6):paperLink('goals', 25)) +
      fold('두 활동을 잇는 근거와 한계', elements(window.ATLAS.rw.evidence, e => section(e.name, citation(e.text))) +
        paperLink('rw', 3, 3, '읽기와 쓰기 연결 3쪽'));
  }

  function taskDetail(t) {
    const {d} = window.ATLAS;
    const {pair, quote, fold, para, section} = window.UI;
    const l = t.lesson;
    const page = 22 + d.worked_tasks.findIndex(x => x.name === t.name);
    return pair('과제 조건', l.조건) + quote('할 일', l.행동) + pair('확인할 행동', l.준거) +
      pair('시작 전에 살필 점', l.출발점) + fold('교사 시범', para(l.모형화)) +
      fold('학생의 반응에 따른 도움', para(l['확인과 분기'])) +
      fold('새 문제로 바꾸기', para(l['새 문제']) + pair('해석할 때 주의할 점', l.한계)) +
      section('마지막에 확인할 목표', goalLinks(t.terminal)) +
      fold('과제 속 행동 순서', note('한 과제를 풀어 가는 예입니다. 각 목표를 열면 연결된 다른 행동을 살필 수 있습니다.') +
        '<ol class="ev-sequence">' + elements(t.sequence, id => '<li>' + goalLink(id) + '</li>') + '</ol>') +
      fold('설계 배경과 성취기준', citation(t.context) + fromList('k', t.korean)) + paperLink('goals', page);
  }

  function genreComparison() {
    const {d} = window.ATLAS;
    const {esc, pair, para, jump, fold} = window.UI;
    const {models, source_case} = d.writing.genre_switch;
    const optionSet = selected => {
      const choices = elements(models, ([name], i) =>
        '<option value="' + i + '"' + (i === selected ? ' selected' : i < 2 ? ' disabled' : '') + '>' + esc(name) + '</option>');
      const samples = elements(models, ([name, purpose, text, check, id], i) =>
        '<div data-model="' + i + '"' + (i === selected ? '' : ' hidden') + '>' +
        pair('독자가 궁금해할 점', purpose) + '<div class="ev-passage">' + para(text) + '</div>' +
        pair('확인할 점', check) + jump('w/' + id, name + ' 쓰기 연습') + '</div>');
      return '<div><select aria-label="' + (selected ? '두' : '첫') + ' 번째 글의 장르" data-genre-choice>' +
        choices + '</select>' + samples + '</div>';
    };
    return fold('축제 투표로 두 장르 비교하기',
      pair('같은 자료', '토요 동아리 대화방에만 링크가 올라왔어요. 응답자 40명 중 32명이 토요일 축제에 찬성했어요.') +
      jump('r/' + source_case, '투표를 다룬 글 읽기') +
      '<div class="ev-duo" data-genre-duo>' + optionSet(0) + optionSet(1) + '</div>' +
      paperLink('wt', 84));
  }

  document.addEventListener('change', event => {
    const choice = event.target.closest('[data-genre-choice]');
    if (!choice) return;
    const group = choice.closest('[data-genre-duo]');
    for (const panel of choice.parentElement.querySelectorAll('[data-model]')) {
      panel.hidden = panel.dataset.model !== choice.value;
    }
    for (const select of group.querySelectorAll('select')) {
      if (select !== choice) for (const option of select.options) option.disabled = option.value === choice.value;
    }
  });

  function phaseDetail(p, step) {
    const {d} = window.ATLAS;
    const {steps, section, pair, fold, quote, jump, para} = window.UI;
    const current = nStep(step, p.subskills.length) || 1;
    const focus = p.subskills[current - 1];
    const prompts = {
      WR1c: '투표 결과를 알리는 글과 재투표를 요청하는 글은 첫 줄이 어떻게 다를까?',
      WR4c: '네가 방금 말한 뜻이 그대로 적혔니? 빠진 말이 있으면 짚어 볼래?',
      WR6d: '공지에서 첫 줄에 밝힌 정보를 이야기에서는 잠시 숨겨도 좋을까? 왜 그럴까?'
    };
    const examples = stack(elements(focus.examples, code => {
      const [id, phase] = code.split('.');
      const w = d.writing.cases.find(w => w.genre_case === id);
      const stage = w.stages.find(s => s.phase === phase);
      return jump('w/' + id, w.name + ' · ' + stage.order + '단계 ' + stage.title, stage.order);
    }));
    const model = pair('해 볼 일', focus.action) + pair('필요한 지식', focus.knowledge) +
      pair('교사 시범', focus.model) + pair('확인할 점', focus.criterion) +
      (prompts[focus.id] ? quote('학생에게 묻기', prompts[focus.id]) : '') +
      (examples ? fold('이 기능을 쓰는 과제 · ' + focus.examples.length + '편', examples) : '');
    return quote('함께 생각하기', p.question) + pair('남길 결과', p.evidence) +
      fold('지도 방법과 막혔을 때의 도움', para(p.knowledge) + pair('교사 시범', p.method) + pair('이럴 때는', p.if_stuck)) +
      tabs(section('쓰기 과정에서 살필 행동', steps(p.subskills.map(s => s.name), current) +
        section(focus.id + ' · ' + focus.name, model))) +
      (p.id === 'WR1' ? genreComparison() : '') + paperLink('wt', p.guide_page) +
      fold('함께 볼 목표와 출처', goalLinks(p.related_subgoals) + section('참고 문헌', sources(p.sources))) +
      fold('다른 쓰기 과정 살펴보기', fromList('p', d.writing.phases.map(x => x.id).filter(id => id !== p.id)));
  }

  // International examples are parallels in the source manuscript, not a
  // conversion between domestic school years and foreign reading indicators.
  const worldLabels = ['교육과정', '호주 지표', '미국 기준', '장르 비교', '쓰기'];
  const worldNote = '공통된 수행을 살피는 수업 제안입니다. 해외 지표와 국내 학년을 일대일로 대응시키지 않습니다.';
  function worldGroups() {
    const {d} = window.ATLAS;
    return [d.international_examples, d.acara_v3_examples, d.ccss_ela_examples, d.teaching.genre_comparisons, d.writing.international_examples];
  }

  function abroadRow(x, includeDomestic = true) {
    const {pair, para, fold, section, jump} = window.UI;
    if (Array.isArray(x)) {
      const id = x[1].match(/J\d{2}/)?.[0];
      return fold(x[0], citation(x[1]) + (id ? jump('w/' + id) : ''));
    }
    const heading = x.focus ? x.jurisdiction + ' · ' + x.focus :
      x.indicator ? x.indicator + ' · ' + x.summary : x.standard || x.code + ' · ' + x.title;
    const where = x.locator || x.standards?.join(' · ') || (x.indicator ? 'ACARA v3 · ' + x.page + '쪽' : '');
    const goals = x.objectives || x.related;
    const codes = x.korean ? [x.korean].flat() : [];
    const activity = x.application || x.design;
    return fold(heading, (where ? note(where) : '') +
      (!x.indicator ? para(x.summary) : '') + (activity ? pair('수업 아이디어', activity) : '') +
      (goals ? goalLinks(goals) : '') + (x.cases ? fromList('r', x.cases) : '') +
      (includeDomestic && codes.length ? section('함께 살펴볼 국내 기준', fromList('k', codes)) : '') +
      sources([x.source]));
  }

  function abroadSubset(matches, domestic) {
    const {fold, jump} = window.UI;
    const rows = worldGroups().slice(0, 3).flat().filter(matches);
    if (!rows.length) return '';
    return fold('다른 교육과정에서는 · ' + rows.length + '개 예시', note(worldNote) +
      elements(rows, x => abroadRow(x, domestic)) + jump('i/world', '해외 교육과정 비교 전체 보기'));
  }
  const compareAbroad = code => abroadSubset(x => [x.korean].flat().includes(code), false);
  const abroadForGoal = id => abroadSubset(x => (x.objectives || x.related || []).includes(id), true);

  function worldDetail(step) {
    const {steps, section} = window.UI;
    const current = nStep(step, worldLabels.length) || 1;
    const data = worldGroups()[current - 1];
    const heading = ['잉글랜드·미국·호주의 수업 초점', 'ACARA 문해력 발달표 v3', 'CCSS 영어과 영역', '장르별 읽기', '쓰기 과제에 적용하기'][current - 1];
    const renderRows = rows => elements(rows, row => abroadRow(row));
    const groups = current === 2 ?
      section('글 이해하기 · UnT', renderRows(data.filter(x => x.indicator.startsWith('UnT')))) +
      section('글 만들기 · CrT', renderRows(data.filter(x => x.indicator.startsWith('CrT')))) +
      note('ACARA, National Literacy Learning Progression v3 (2020), CC BY-NC 4.0. 지표를 한국어로 요약하고 수업 과제를 연결했습니다.') :
      renderRows(data);
    const [type, start, end] = [['goals', 10, 12], ['goals', 26, 27], ['goals', 28], ['pck', 44], ['wt', 78]][current - 1];
    return note(worldNote) + tabs(steps(worldLabels, current) + section(heading + ' · ' + data.length, groups)) +
      paperLink(type, start, end);
  }

  // Page locations in the December 2026 print editions, grouped by the
  // reference series used in the research, goals, and teaching books.
  function referencePage(code) {
    const series = code[0], n = Number(code.slice(1));
    const pages = {
      K: n < 13 ? ['research',19] : ['goals',29],
      R: ['research',20], F: ['research',21], W: ['research',21],
      T: ['research',17], U: ['goals',29], J: ['goals',30], P: ['goals',30],
      Q: ['pck',n < 9 ? 72 : 73], V: ['pck',73], X: ['wt',82], L: ['rw',57]
    };
    if (!pages[series]) return '';
    const [type, page] = pages[series];
    return paperLink(type, page, page, window.ATLAS.books[type][1] + ' ' + page + '쪽');
  }

  function sourceDetail(r) {
    const {d, rw} = window.ATLAS;
    const {esc, pair, fold, jump, section} = window.UI;
    const code = r.id;
    const skills = d.skills.filter(s => s.sources.includes(code) || d.teaching.cards.some(c => c.skill === s.id && c.sources.includes(code)));
    const standards = window.ATLAS.curriculum.standards.filter(k => k.source === code || k.earlierSource === code);
    const phases = d.writing.phases.filter(p => p.sources.includes(code));
    const tasks = d.worked_tasks.flatMap((t, i) => citeIds(t.context).includes(code) ? ['TASK' + (i + 1)] : []);
    const foreign = worldGroups().flatMap((group, i) => group.some(x => Array.isArray(x)
      ? citeIds(x[1]).includes(code) : x.source === code) ? [i] : []);
    const excerpts = [...d.teaching.framework, ...d.writing.phase_notes, ...rw.evidence.map(x => [x.name, x.text])]
      .filter(([, text]) => citeIds(text).includes(code));
    const info = r.scope ? pair('참고 범위', r.scope) : '';
    const sourceLink = /^https?:\/\//i.test(r.url) ?
      '<a class="jump ev-external" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">원문 열기 · ' +
      esc(new URL(r.url).hostname.replace(/^www\./, '')) + ' ↗</a>' : '';
    const technical = /^T\d/.test(code);
    return info + stack(sourceLink + referencePage(code)) +
      (excerpts.length ? section('도감에서 참고한 내용', elements(excerpts, ([heading, text]) =>
        pair(heading.replace(/^\d+\s+/, ''), untagged(text)))) : '') +
      (skills.length ? section('관련 사고 기능', fromList('s', skills.map(x => x.id))) : '') +
      (tasks.length ? section('과제 분석', fromList('a', tasks)) : '') +
      (phases.length ? section('쓰기 과정', fromList('p', phases.map(x => x.id))) : '') +
      (foreign.length ? section('해외 교육과정 비교', stack(elements(foreign, i => jump('i/world', worldLabels[i], i + 1)))) : '') +
      (code==='K1' ? window.Curriculum.allButton() + paperLink('national',1,'국어과 교육과정 원문') :
       standards.length ? fold('이 출처에 연결한 성취기준 · ' + standards.length + '개', fromList('k', standards.map(x => x.code))) : '') +
      note(technical ? '자료 구성과 접근성을 설계할 때 참고한 기술 문서입니다.' :
        '원고 검토일 ' + d.review_date + ' · 수업 발문과 예시 답은 도감에서 구성한 활동입니다.');
  }

  window.renderEvidence = (item, step = 0, query, origin) => {
    switch (item.kind) {
      case 's': return skillDetail(item, step, origin||query?.replace(/[\[\]\s]/g,''));
      case 'p': return phaseDetail(item.raw, step);
      case 'b': return bridgeDetail(item.raw);
      case 'a': return taskDetail(item.raw);
      case 'i': return worldDetail(step);
      case 'f': return sourceDetail(item.raw);
      default: return '';
    }
  };
  window.compareAbroad = compareAbroad;
  window.genreComparison = genreComparison;
})();
