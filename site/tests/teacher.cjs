const fs=require('node:fs');
const assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const html=read('index.html');
const json=file=>JSON.parse(read(file));
const data=JSON.parse(html.split('<script id="atlas-data" type="application/json">')[1].split('</script>')[0]);
const official=json('site/curriculum/official.json');
const {standards,skills,refs,groups,readingTypes,passages,genreGroups}=data;
assert.deepEqual(json('site/release.json'),['index.html',official.file]);
assert.equal(Object.keys(skills).length,36);
assert.equal(standards.length,257);
assert.equal(standards.filter(t=>!t.explanation).length,104);
assert.equal(Object.keys(groups).length,45);
assert.equal(Object.values(groups).flatMap(g=>g.notes).length,240);
assert.equal(Object.keys(data.categories).length,9);
assert.equal(new Set(Object.values(skills).map(s=>s.icon.join('|'))).size,36);
assert.equal(new Set(Object.values(skills).flatMap(s=>[s.voice,s.shift])).size,72);
assert.equal(refs.length,80);
assert.equal(refs.filter(r=>r.id.startsWith('K')).length,40);
assert.equal(refs.filter(r=>r.level==='본문 일부').length,17);
assert.equal(refs.filter(r=>r.level==='초록').length,55);
assert.equal(refs.filter(r=>r.level==='공식 문서').length,8);
assert.equal(Object.values(skills).flatMap(s=>s.decisions).length,182);

const branches=readingTypes.evaluative.branches;
assert.deepEqual(Object.keys(readingTypes),['literal','inferential','evaluative']);
assert.deepEqual(Object.values(readingTypes).map(t=>t.name),['사실적 이해','추론적 이해','평가적 이해']);
assert.deepEqual(Object.keys(branches),['appreciative','critical','creative']);
assert.deepEqual(Object.values(branches).map(t=>t.name),['감상적 읽기','비판적 읽기','창의적 읽기']);
const types=['literal','inferential',...Object.keys(branches)];
assert.equal(passages.length,30);
assert.deepEqual(Object.keys(genreGroups).sort(),['digital','information','literature','media']);
for(const [group,count] of Object.entries({media:8,information:8,literature:8,digital:6})){
  assert.equal(passages.filter(p=>p.group===group).length,count,group);
}
for(const field of ['id','genre','title','focus','text']){
  assert.equal(new Set(passages.map(p=>p[field])).size,passages.length,field);
}
const tasks=passages.flatMap(p=>types.map(key=>p[key]));
assert.equal(tasks.length,150);
for(const field of ['name','action','question','voice','check']){
  assert.equal(new Set(tasks.map(t=>t[field])).size,tasks.length,field);
}
for(const p of passages){
  assert(!Object.hasOwn(p,'evaluative'),p.id);
  for(const key of types){
    const task=p[key];
    assert.match(task.question,/\?/,p.id+'/'+key);
    for(const code of task.standards)assert(standards.some(t=>t.code===code),code);
    for(const ref of task.refs)assert(refs.some(r=>r.id===ref),ref);
    for(const target of task.links){
      const [id,n]=target.split('.');
      assert(skills[id].decisions[n-1],target);
    }
  }
}
// Quantities, units and stop order must agree with the worked examples.
const sample=id=>passages.find(p=>p.id===id);
assert.deepEqual(sample('chart').table,[
  ['구분','첫째 주','둘째 주','셋째 주'],
  ['참여 인원','48명','49명','50명'],
  ['읽은 책','62권','65권','68권']
]);
assert.deepEqual(sample('route').routes,[
  ['가','시장','도서관','공원'],['나','시장','박물관','호수'],['다','공원','박물관','역']
]);

// The parent filter must return the union of all three branches, once per code.
for(const t of standards){
  const linked=types.filter(k=>passages.some(p=>p[k].standards.includes(t.code)));
  if(linked.some(k=>Object.hasOwn(branches,k)))linked.push('evaluative');
  assert.deepEqual((t.reading||[]).slice().sort(),linked.sort(),t.code);
}
const ix=new Function(read('site/src/standard-index.js')+';return StandardIndex')()(data);
for(const [key,type] of Object.entries({...readingTypes,...branches})){
  const expected=standards.filter(t=>t.reading?.includes(key));
  assert(expected.length>0,key);
  for(const label of [type.name,...type.aliases.filter(s=>/(이해|읽기|독해)$/.test(s))]){
    assert.deepEqual(ix.find({},label),expected,label);
    assert.deepEqual(ix.find({},'초5 읽기 '+label),expected.filter(t=>t.grade==='초등 5~6학년'&&t.domain==='읽기'),label);
  }
  assert.deepEqual(ix.find({school:'middle'},type.name),expected.filter(t=>t.grade==='중학교'),key);
}
let mapped=0, links=0, pending=0;
for(const [i,t] of standards.entries()){
  for(const [key,value] of Object.entries(official.standards[i])) assert.equal(t[key],value,t.code);
  assert(!['material','prompt','answer','ask','question','check','related_skills','title'].some(key=>key in t));
  assert(t.ids.length && t.parts.length>=2 && t.scope && t.name);
  for(const [phrase,skill,interpretation,nums] of t.parts){
    assert(t.statement.includes(phrase)&&interpretation.length>=8,t.code);
    assert(skill===''||skills[skill]);
    if(nums.length)mapped++;else pending++;
    for(const n of nums){
      assert(skills[skill].decisions[n-1],t.code);
      links++;
    }
  }
  const g=groups[t.groupKey];
  assert.deepEqual(g.notes,official.groups[t.groupKey].notes);
  assert.equal(g.pages.length,g.notes.length);
  assert(g.pages.every(([a,b])=>a>=g.advicePage&&a<=b&&b<=222));
}
const by=code=>standards.find(t=>t.code===code);
assert.equal(mapped,494);
assert.equal(pending,66);
assert.equal(links,618);
for(const [code,id,n] of [
  ['2국02-04','D2',8],['4국02-03','D2',10],['4국02-05','F2',6],['6국02-02','D2',11],['9국02-03','D2',9],['9국06-06','G1',8],
  ['9국05-01','D4',5],['12문학01-07','D4',6],['9국01-07','G2',5],['12문학01-08','G4',6],
  ['12문영01-04','G4',7],['12문학01-08','G4',8],['6국03-03','S2',5],['12독토01-04','S2',6],
  ['9국06-02','S4',6],['9국06-03','S4',7]
]){
  assert(by(code).parts.some(([,k,,ns])=>id===k&&ns.includes(n)),code);
}
const note=code=>groups[by(code).groupKey].pages[by(code).focus-1][0];
assert.equal(note('9국02-02'),53);assert.equal(note('4국02-02'),29);
assert.equal(by('4국04-04').ids.includes('C4'),false);
assert.deepEqual(by('6국02-01').parts[0][3],[4]);
assert.equal(by('6국02-01').parts.length,3);
for(const id of Object.keys(skills)){
  assert(standards.some(t=>t.ids.includes(id)),id);
  assert(refs.some(r=>r.codes.includes(id)),id);
}
for(const forbidden of ['자료/','지도서.pdf','활동지','활동집','수업 활동','성장 지도','worksheet_page','genre_cases','view=classroom','id="classroom"','class="classroom','<iframe','<script src=','fetch('])
  assert(!html.includes(forbidden),forbidden);
console.log('공식 원문 일치 · 세부 판단에 연결한 구절',mapped,'· 연결',links,'· 보류',pending,'· 예문',passages.length,'· 읽기 세부 기능',tasks.length,'검증 완료');
