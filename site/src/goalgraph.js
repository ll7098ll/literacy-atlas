// The diagram follows only the relations recorded for this particular task.
// A local goal without a recorded link stays outside the directed path.
(() => {
  'use strict';
  const { d } = window.ATLAS;
  const { esc, icon } = window.UI;
  const goals = new Map(d.subgoals.map(g => [g.id, g]));
  const bySkill = new Map(d.skills.map(s => [s.id, s]));
  const forward = e => ['proposed_prerequisite', 'step_before'].includes(e.relation);
  const order = id => bySkill.get(goals.get(id).skill).subgoals.indexOf(id) + 1;

  function node(id, high = false) {
    const g = goals.get(id);
    const {standard,entry}=window.atlasSearch.byGoal.get(id);
    const key = 's/' + g.skill;
    return `<div class="gg-cell"><a class="gg-node${high ? ' gg-target' : ''}"
      data-jump="${key}" data-to="${order(id)}" href="#item=${encodeURIComponent(key)}&step=${order(id)}">
      <b>${esc(id)}</b><span>${esc(entry.name)}<small>${esc(g.behavior)}</small></span>${icon('right', 14)}</a>
      ${window.Thinking.codeLink(standard,id)}</div>`;
  }

  // The row below has either one or two goals. The SVG follows each actual
  // edge between adjacent rows; the arrowheads remain a fixed size on resize.
  function join(lower, upper, edges) {
    const x = (row, id) => row.length === 1 ? 50 : row.indexOf(id) ? 75 : 25;
    const layout = upper.length > 1 ? ' gg-fork' : lower.length > 1 ? ' gg-merge' : '';
    const active = edges.filter(e => lower.includes(e.source) && upper.includes(e.target));
    const flow = active[0].relation === 'step_before';
    const label = flow ? '과제 순서' : '먼저 확인';
    const paths = active.map(e => {
      const from = x(lower, e.source), to = x(upper, e.target);
      return '<path d="M' + from + ' 36 V18 H' + to + ' V4"/>';
    }).join('');
    const tips = upper.map(id => '<i style="left:' + x(upper, id) + '%"></i>').join('');
    const text = active.map(e => e.source + '에서 ' + e.target + '로').join(', ');
    return `<div class="gg-join${flow ? ' gg-next' : ''}${layout}" role="img" aria-label="${label} · ${esc(text)}">
      <svg aria-hidden="true" viewBox="0 0 100 36" preserveAspectRatio="none">${paths}</svg>
      ${tips}<span>${label}</span></div>`;
  }

  function chart(ids, edges) {
    const linked = ids.filter(id => edges.some(e => e.source === id || e.target === id));
    const other = ids.filter(id => !linked.includes(id));
    const rows = [];
    for (let pending = linked; pending.length;) {
      const row = pending.filter(id => !edges.some(e => e.target === id && pending.includes(e.source)));
      if (!row.length) throw Error('순환하는 세부 목표 ' + pending.join(', '));
      rows.push(row);
      pending = pending.filter(id => !row.includes(id));
    }
    const path = rows.map((row, i) => {
      const connector = i ? join(rows[i - 1], row, edges) : '';
      const cells = row.map(id => node(id, i === rows.length - 1)).join('');
      return connector + '<div class="gg-row">' + cells + '</div>';
    }).join('');
    const otherLabel = rows.length ? '<span class="gg-hint">따로 살펴볼 목표</span>' : '';
    const separate = other.length ? '<div class="gg-separate">' + otherLabel + other.map(id => node(id)).join('') + '</div>' : '';
    return (path ? '<div class="gg-path">' + path + '</div>' : '') + separate;
  }

  function crossLink(edge, skillId) {
    const incoming = goals.get(edge.target).skill === skillId;
    const other = goals.get(incoming ? edge.source : edge.target);
    const messages = {
      proposed_prerequisite: incoming ? '먼저 확인해 볼 목표' : '이어서 해 볼 목표',
      step_before: incoming ? '앞에서 할 일' : '이어서 할 일',
      conditional_support: '도움이 되는 조건',
      revisit: '다시 살펴볼 때'
    };
    const when = edge.when && edge.when !== '해당 과제 예시' ? ' · ' + edge.when : '';
    return `<button type="button" class="gg-cross" data-skill="${other.skill}">
      <span><small>${esc(messages[edge.relation] + when)}</small>
      <b>${esc(edge.source)} → ${esc(edge.target)}</b>
      <span>${esc(other.behavior)}</span></span>${icon('right', 16)}</button>`;
  }

  window.goalGraph = skillId => {
    const skill = bySkill.get(skillId);
    if (!skill) return '';
    const ids = skill.subgoals;
    const local = d.edges.filter(e => ids.includes(e.source) && ids.includes(e.target));
    const edges = local.filter(forward);
    const outside = d.edges.filter(e => ids.includes(e.source) !== ids.includes(e.target));
    const revisit = local.filter(e => e.relation === 'revisit').map(e =>
      `<div class="gg-revisit">${icon('reset', 15)}${esc(e.when)} · ${esc(e.source)} → ${esc(e.target)}</div>`).join('');
    const extra = outside.length ? `<details class="gg-more">
      <summary>다른 기능과의 연결 <b>${outside.length}</b>${icon('down', 15)}</summary>
      ${outside.map(e => crossLink(e, skillId)).join('')}</details>` : '';
    return `<section class="gg-graph" aria-label="세부 목표 관계">
      <div class="gg-heading"><strong>세부 목표</strong><span>
        ${edges.length ? '아래에서 위로 읽어요 ↑' : '순서 없이 살펴보세요'}</span></div>
      ${chart(ids, edges)}${revisit}${extra}</section>`;
  };
})();
