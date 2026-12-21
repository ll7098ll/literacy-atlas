const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createConnectionData, createConnectionIndex, connectionSchool} = require('../src/connection-data.js');

const html = readFileSync('index.html', 'utf8');
const atlas = JSON.parse(html.split('<script id="atlas-data" type="application/json">')[1].split('</script>')[0]);
const {s, f} = createConnectionData(atlas);
const {layout, examples} = atlas.connections;
const skills = Object.keys(f), standards = Object.keys(s);
const decisions = skills.flatMap(id => f[id].decisions.map((_, n) => id + '.' + (n+1)));
const nodes = [...skills, ...standards], ids = [...nodes, ...decisions];
const schools = ['초등', '중학', '고등'];
const entries = (level, includeExamples = true) => createConnectionIndex(
  s, ids, code => !level || connectionSchool(code) === level,
  part => includeExamples || part[4] !== 'example'
);
const links = entries();
const skillEdges = index => skills.reduce((n, id) => n + index[id].size, 0);
const levelCounts = index => skills.map(id =>
  new Set([...index[id].keys()].map(connectionSchool)).size
);
const coverage = index => [3, 2, 1, 0].map(n => levelCounts(index).filter(k => k === n).length);

assert.equal(standards.length, 257);
assert.equal(skills.length, 36);
assert.equal(decisions.length, 215);
assert.equal(skillEdges(links), 540);
assert.deepEqual(standards.filter(code => !links[code].size), ['2국01-05']);
assert.deepEqual(schools.map(level => standards.filter(c => connectionSchool(c) === level).length), [87, 51, 119]);
assert.deepEqual(schools.map(level => skillEdges(entries(level))), [160, 112, 268]);
assert.deepEqual(coverage(links), [29, 2, 5, 0]);
const withoutExamples = entries(null, false);
assert.equal(skillEdges(withoutExamples), 532);
assert.deepEqual(coverage(withoutExamples), [28, 3, 4, 1]);

const related = new Set();
for (const id of skills) {
  for (const [other] of f[id].related) {
    assert(f[other] && id !== other);
    related.add([id, other].sort().join('|'));
  }
}
assert.equal(related.size, 74);
assert.deepEqual(Object.keys(layout.points).sort(), nodes.slice().sort());
assert.deepEqual(Object.keys(layout.functions).sort(), skills.slice().sort());
const pair = values => values.length === 2 && values.every(Number.isFinite);
for (const id of skills) assert(pair(layout.functions[id]), id);
for (const id of nodes) {
  assert.equal(layout.points[id].length, 2, id);
  for (const xy of layout.points[id]) assert(pair(xy) && xy.every(n => n >= 0 && n <= 1), id);
}

assert.deepEqual(Object.keys(examples).sort(), skills.slice().sort());
let count = 0;
for (const id of skills) {
  assert.equal(examples[id].length, 3, id);
  schools.forEach((level, i) => {
    const selected = examples[id][i];
    const codes = [...links[id].keys()].filter(c => connectionSchool(c) === level);
    if (!codes.length) return assert.equal(selected, null, id + ' ' + level);
    const [code, title] = selected;
    assert(codes.includes(code) && title.trim(), id + ' ' + level + ' ' + code);
    assert.equal(links[id].get(code), links[code].get(id));
    assert(links[id].get(code).every(p => s[code].statement.includes(p[0])));
    count++;
  });
}
assert.equal(count, 96);
assert.deepEqual(schools.map(level => entries(level).D2.size), [10, 7, 20]);
assert(examples.D2.every(([code]) => links[code].has('D2.4')));
console.log('연결 지도 293개 항목 · 614개 연결 · 학교급별 대표 사례 96개 검증 완료');
