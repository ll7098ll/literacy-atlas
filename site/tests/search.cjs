// Run with node site/tests/search.cjs (no browser or installed dependencies).
const assert = require('node:assert/strict');
const d = require('../../outputs/literacy-map.json');
const rw = require('../../outputs/reading-writing.json');
const curriculum = require('../curriculum/data.cjs');
global.window = { ATLAS: { d, rw, curriculum } };
require('../src/search.js');
const thinkingCSV = require('../src/thinking-csv.js');
const { items, byKey, search, matches, grades, areas, stepFor } = window.atlasSearch;
const keys = query => search(query).map(item => item.key);
const first = (q, key) => assert.equal(keys(q)[0], key, q);

assert.equal(items.length, byKey.size);
assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(items, item => item.kind))
  .map(([kind, rows]) => [kind, rows.length])), {
  k: 257, s: 36, r: 21, w: 21, l: 4, t: 21, o: 7, p: 6, b: 10, a: 3, i: 1, f: 96
});
for (const item of items) {
  assert.equal(byKey.get(item.key), item);
  assert(item.title && item.sub && item.raw, item.key);
  assert(search(item.title).slice(0, 2).includes(item), item.title);
  assert(search(item.id).includes(item), item.id);
  if (item.kind === 'o') {
    assert(item.obs.scene && item.obs.question && item.obs.branches.length > 2);
    for (const branch of item.obs.branches) {
      assert(branch.label && branch.help && byKey.has(branch.to), branch.to);
      const dest = byKey.get(branch.to).raw;
      if (branch.step) assert(branch.step > 0 && branch.step <= (dest.reading_route || dest.steps).length);
    }
  }
}

for (const [query, key] of [
  ['강습반도 후문', 'r/J09'], ['강습반 아이가 후문으로 갔어요.', 'r/J09'],
  ['학생지 13쪽', 'r/J09'], ['쓰기 학생용 17쪽', 'w/J09'], ['보호자 문자', 'w/J09'],
  ['[4국04-04]', 'k/4국04-04'], ['4국04 04', 'k/4국04-04'],
  ['기사 30분', 'l/L3'], ['기사 30 분', 'l/L3'], ['한글 15분', 'l/L1'],
  ['관점 25분', 'l/L2'], ['장르 비교 30분', 'l/L4'],
  ['꽃이 꼬치', 's/B3'], ['꽃이 꼬치'.normalize('NFD'), 's/B3'],
  ['비가 오면 전부 취소예요.', 'o/OB3'], ['예외를 놓쳐요', 's/C4'],
  ['인물은 우산이 옮겨진 걸 못 봤는데 학생은 이미 안다고 해요', 'l/L2'],
  ['문자는 언제 보여 주나요?', 'l/L2'], ['기사 두 편의 근거가 몇 건인가요?', 's/F2'],
  ['f2', 's/F2'], ['출처 F2', 'f/F2'], ['F2 PIRLS', 'f/F2'], ['L2', 'l/L2'],
  ['c4b', 's/C4'], ['WR1c', 'p/WR1'], ['J09.WR3', 'w/J09'], ['O03', 'b/OP3'],
  ['O09', 'b/OP9'], ['O10', 'b/OP10'], ['6국0201', 'k/6국02-01'],
  ['예를 다 옮겨 적었어요', 's/D3'], ['어떻게 요약하죠?', 's/D3'], ['중심 생각을 못 찾아요', 's/D3'],
  ['출처를 구별 못 해요', 's/F2'], ['촬영과 공개', 'k/9국06-04'], ['공감하는 대화', 'k/9국01-04']
]) first(query, key);
assert.deepEqual(keys('요약').slice(0, 2), ['k/4국02-02', 'k/6국02-01']);
assert.deepEqual(keys('요약'), keys('간추리기'));
assert.deepEqual(keys('독해'), keys('읽기 이해'));
assert.deepEqual(keys('독해'), keys('읽기이해'));
assert.deepEqual(keys('기사 두 편의 근거가 몇 건인가요?').slice(0, 2), ['s/F2', 'l/L3']);
assert.deepEqual(keys('J09').slice(0, 3), ['r/J09', 'w/J09', 't/J09']);
assert.deepEqual(keys('기사 23분'), []);
assert.deepEqual(keys('없는자료검색확인'), []);
assert.deepEqual(keys('  '), items.map(x => x.key));
assert.deepEqual(keys('4국04-04').slice(0, 6),
  ['k/4국04-04', 'r/J09', 'r/J10', 's/C4', 's/D1', 's/E2']);
assert(!keys('4국04-04').includes('w/J09'));
assert(!keys('6국02-02').includes('r/J09'));
for (const [q, step] of [['C4b', 2], ['WR1c', 3], ['J09.WR3', 3], ['J09.WR', 2], ['ACARA', 2], ['CCSS ELA', 3]]) {
  assert.equal(stepFor(search(q)[0], q), step, q);
}
assert.equal(stepFor(byKey.get('r/J09'), 'C4'), 3);
assert.equal(stepFor(byKey.get('w/J09'), 'WR2c'), 2);
assert.equal(stepFor(byKey.get('r/J09'), '강습반도 후문'), 3);
for (const k of items.filter(item => item.kind === 'k')) {
  const found = search(k.id);
  assert.equal(found[0], k);
  assert.equal(search('['+k.id+']')[0], k);
  assert(k.raw.statement.endsWith('다.') && k.raw.material && k.raw.prompt && k.raw.check);
  assert(matches(k,k.raw.grade,k.raw.domain));
  for(const skill of k.raw.related_skills) assert(byKey.get('s/'+skill).standards.includes(k.id),k.id+' '+skill);
  for (const row of items.filter(item => ['s', 'r', 'w'].includes(item.kind))) {
    assert.equal(found.includes(row), row.standards.includes(k.id), k.id + ' ' + row.key);
  }
}
assert.equal(curriculum.standards.filter(k=>k.explanation).length,153);
const {bySkill,byGoal,aligned:alignedRows}=window.atlasSearch;
assert.equal(bySkill.size,36);
assert.equal(byGoal.size,108);
assert.deepEqual(alignedRows('없는 기능'),[]);
let aligned=0;
for(const [id,rows] of bySkill){
  assert.deepEqual(alignedRows(id),rows);
  assert(rows.length && new Set(rows.map(r=>r.standard.code)).size===rows.length,id);
  for(const {standard:k,entries} of rows){
    assert.deepEqual(entries,k.thinking.filter(m=>m.skill===id));
    assert(byKey.get('s/'+id).standards.includes(k.code));
    for(const m of entries){
      assert(k.statement.includes(m.phrase) && m.action && m.name);
      if(!m.goal){aligned++;continue}
      const link=byGoal.get(m.goal);
      assert.equal(link.entry,m);
      assert.equal(link.standard,k);
      assert.deepEqual(link.links,[{entry:m,standard:k}]);
      assert.deepEqual(alignedRows(m.goal),[{standard:k,entries:[m]}]);
      assert.equal(link.example.code,k.code);
      assert.equal(link.name,m.name);
      assert.equal(link.summary.split(' → ').length,3);
      assert.equal(m.relation,'대표 예시');
      assert(keys(m.goal).includes('k/'+k.code),m.goal);
      assert.equal(stepFor(byKey.get('s/'+id),m.goal),byKey.get('s/'+id).raw.subgoals.indexOf(m.goal)+1);
    }
  }
}
assert.equal(aligned,552);
const published=curriculum.standards.flatMap(k=>k.thinking);
assert.equal(published.length,660);
assert.equal(curriculum.standards.filter(k=>k.thinking.some(m=>m.goal)).length,55);
assert.equal([...bySkill.values()].flat().length,534);
assert.equal([...byGoal.values()].flatMap(g=>g.links).length,108);
assert.deepEqual(alignedRows('D3a').map(r=>r.standard.code),['4국02-02']);
assert.equal(window.thinkingCSV,thinkingCSV);
const exportText=thinkingCSV(window.ATLAS);
assert(exportText.startsWith('\uFEFF"상위 기능 코드"'));
assert.equal(exportText.split('\r\n').length,661);
assert.equal(exportText.match(/"성취기준별 수행"/g).length,552);
assert.equal(exportText.match(/"성장 지도 연습 목표"/g).length,108);
assert(!/undefined|\[object Object\]/.test(exportText));
assert(keys('문단별 중심 생각 찾기').includes('k/4국02-02'));
assert(keys('예외를 알리는 말과 대상 짝짓기').includes('k/4국04-04'));
console.log('성취기준별 세부 기능',aligned,'건, 연습 목표',byGoal.size,'개와 원문 양방향 연결 확인');
assert.equal(Object.keys(curriculum.groups).length,45);
assert.equal(grades.length,15);
for (const [i,count] of [23,30,34,51,14,15,15,15,12,7,10,10,7,7,7].entries()){
  const rows=items.filter(k=>k.kind==='k' && matches(k,grades[i]));
  assert.equal(rows.length,count,grades[i]);
  for (const k of rows)assert(search(grades[i]).includes(k),grades[i]+' '+k.id);
}
// The reading case has both grades and areas. Do not create invalid pairs.
const pool = byKey.get('r/J09');
assert(matches(pool, '초등 3~4학년', '문법'));
assert(matches(pool, '초등 5~6학년', '쓰기'));
assert(!matches(pool, '초등 3~4학년', '쓰기'));
assert(!matches(pool, '초등 5~6학년', '문법'));
for (const grade of grades) assert(items.some(row => matches(row, grade)));
for (const area of areas) assert(items.some(row => matches(row, '', area)));
console.log(items.length + '개 자료의 제목, 코드, 직접 연결, 관찰 분기, 학년·영역 필터와 수업 검색 예시 확인 완료');
