import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { glyph } from '../기획도구/lesson-marks.mjs';
import curriculum from './curriculum/data.cjs';
import thinkingCSV from './src/thinking-csv.js';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = name => readFileSync(name, 'utf8').replace(/^\uFEFF/,'');
const json = name => JSON.parse(read(name));
const d = json('outputs/literacy-map.json');
const rw = json('outputs/reading-writing.json');
const t = d.teaching, w = d.writing;
const {standards} = curriculum;

function index(rows, n, field='id') {
  const ids = new Set(rows.map(row=>row[field]));
  assert.equal(rows.length,n);
  assert.equal(ids.size,n);
  return id=>assert(ids.has(id),'연결 대상 누락 '+id);
}
assert.equal(d.format_version,4);
const standard=index(standards,257,'code'), skill=index(d.skills,36), goal=index(d.subgoals,108),
  source=index(d.references,94), lesson=index(t.lessons,4), genre=index(t.genre_cases,21),
  focus=index(w.phases.flatMap(p=>p.subskills),24), stage=index(w.cases.flatMap(c=>c.stages),126);
index(t.cards,36,'skill');
index(w.cases,21,'genre_case');
index(rw.cases,21);
const marks={};
for(const s of standards) {
  assert(s.title && s.prompt && s.aliases.length && s.material && s.check && s.related_skills.length,s.code);
  marks[s.code]=glyph(s.code);
  source(s.source); s.related_skills.forEach(skill);
}
assert.equal(new Set(Object.values(marks)).size,standards.length);
for(const s of d.skills){
  s.related.forEach(skill); s.sources.forEach(source); s.links_to_korean.forEach(standard);
}
for(const c of t.cards) {
  skill(c.skill); c.subgoals.forEach(goal); c.units.forEach(lesson); c.sources.forEach(source);
  for(const x of c.genre_steps) assert.equal(t.genre_cases.find(j=>j.id===x.case).reading_route[x.step-1].skill,c.skill);
}
for(const e of d.edges){ goal(e.source); goal(e.target); assert(d.relation_legend[e.relation]); }
for(const e of w.relations){ stage(e.source); stage(e.target); }
for(const e of w.korean_examples){ standard(e.code); genre(e.case); }
for(const l of t.lessons){ l.goals.forEach(goal); l.genres.forEach(genre); }
for(const j of t.genre_cases) {
  j.standards.forEach(standard); assert.equal(j.reading_route.length,4);
  j.reading_route.forEach(r=>skill(r.skill));
}
for(const c of w.cases) {
  genre(c.genre_case); c.standards.forEach(standard); assert.equal(c.stages.length,6);
  for(const s of c.stages){ focus(s.focus); s.related_skills.forEach(skill); }
}
for(const c of rw.cases) {
  genre(c.id); genre(c.far.target);
  assert.equal(c.text,t.genre_cases.find(j=>j.id===c.id).text);
  for(const p of c.pairs){ stage(p.write.stage_id); skill(p.read.skill); goal(p.related_practice.legacy_id); }
}
assert.deepEqual([...t.lessons,...t.genre_cases].map(i=>i.worksheet_page),Array.from({length:25},(_,i)=>i+1));
const books=json('site/books.json');
assert.equal(books.national[0],curriculum.file);
assert.equal(books.activities[2],curriculum.guidePage);
for(const book of Object.values(books)){
  assert(existsSync(book[0]),book[0]);
  const count=readFileSync(book[0]).toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
  if(count) assert.equal(count,book[2],book[0]+' 판본과 쪽수를 확인하세요.');
}
const src=file=>read('site/src/'+file);
const pilots=json('site/curriculum/pilots.json');
const lenses=json('site/curriculum/lenses.json');
const questions=json('site/curriculum/questions.json');
assert.equal(Object.keys(pilots).length,12);
for(const {id} of d.skills){
  const l=lenses[id];
  assert(questions[id] && l?.decision && l.contrast && l.probe && l.bridge,id);
  skill(l.neighbor); assert.notEqual(id,l.neighbor);
}
for(const line of read('site/curriculum/clauses.psv').trim().split(/\r?\n/)){
  const [code,id,phrase,name,decision,answer,prompt]=line.split('|');
  const k=standards.find(s=>s.code===code);
  assert(k?.statement.includes(phrase) && k.thinking.some(m=>!m.goal&&m.skill===id),line);
  assert([name,decision,answer,prompt].every(Boolean)&&line.split('|').length===7,line);
  (pilots[code].parts??=[]).push({skill:id,phrase,name,decision,answer,prompt});
}
for(const [code,v] of Object.entries(pilots)){
  const core=standards.find(k=>k.code===code).thinking.filter(m=>!m.goal);
  assert(core.every(m=>v.parts.some(t=>t.skill===m.skill)) && v.say && v.ask && v.limit && v.yes && v.no,code);
}
const checks={};
for(const band of ['primary','secondary','elective']){
  for(const row of read('site/curriculum/'+band+'-checks.psv').trim().split(/\r?\n/)){
    const [code,ask,limit]=row.split('|');
    standard(code);
    assert(!checks[code]&&!pilots[code]&&ask&&limit&&row.split('|').length===3,row);
    checks[code]={ask,limit};
  }
}
for(const k of standards)assert(checks[k.code]||pilots[k.code],k.code+' 후속 질문 누락');
const data=JSON.stringify({d,rw,curriculum,marks,books,pilots,lenses,questions,checks,pool:src('pool.svg')}).replaceAll('<','\\u003c');
const js=['search','ui','curriculum','thinking-csv','thinking','inquiry','compare','evidence','content','classroom','terrain','goalgraph','network','goalmap','map','app'].map(file=>src(file+'.js')).join('\n;\n');
new Function(js); // fail before writing an unusable page
const css=['app','evidence','classroom','map','goalgraph','curriculum','network','thinking','goalmap','inquiry','compare'].map(file=>src(file+'.css')).join('\n');
const html=src('template.html').replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>`window.ATLAS=${data};\n${js}`);
writeFileSync('index.html',html);
writeFileSync('outputs/사고기능-성취기준.csv',thinkingCSV({d,curriculum}));
writeFileSync('outputs/성취기준-수업질문.csv',thinkingCSV.questions({d,curriculum,pilots,checks}));
console.log('문해력 도감 · 연결 검증 및 정적 빌드 완료',Buffer.byteLength(html),'bytes',Object.values(books).map(b=>b[2]));

