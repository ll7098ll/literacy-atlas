// 작업 루트에서 node 기획도구/build.mjs 를 실행하면 자료 배치표가 갱신된다.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=path=>fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'');
const d=JSON.parse(read('outputs/literacy-map.json'));
assert.equal(d.format_version,4);
const t=d.teaching;
const wr=d.writing;
const works=wr.cases.map(x=>({
  id:x.genre_case,title:x.name,aim:x.purpose,knowledge:x.convention,early:x.draft,late:x.revision,change:x.revision_reason,
  model:x.think_aloud,transfer:x.transfer,standards:x.standards,challenge:x.challenge,review:x.review,guide:x.guide_page,book:x.workbook_page,
  support:x.scaffold,extension:x.extension,steps:x.stages.map(s=>({id:s.id,focus:s.focus,name:s.title,question:s.question,sub:s.actions,
    knowledge:s.knowledge,model:s.teacher_move,response:s.observed_difficulty,feedback:s.feedback,evidence:s.criterion,skills:s.related_skills}))
}));
const codes=[...d.korean_curriculum,...t.standards_supplement];
function unique(data,key,n){
  const ids=new Set(data.map(x=>x[key]));
  assert.equal(data.length,ids.size);
  assert.equal(ids.size,n);
  return id=>assert(ids.has(id),'Unknown key '+id);
}
const skill=unique(d.skills,'id',36),goal=unique(d.subgoals,'id',108),genre=unique(t.genre_cases,'id',21),standard=unique(codes,'code',95),source=unique(d.references,'id',94),unit=unique(t.lessons,'id',4);
const focus=unique(wr.phases.flatMap(p=>p.subskills),'id',24);
const stage=unique(works.flatMap(w=>w.steps),'id',126);
for(const e of wr.relations){stage(e.source);stage(e.target)}
for(const e of wr.korean_examples){standard(e.code);genre(e.case)}
for(const p of wr.phases){p.related_subgoals.forEach(goal);p.sources.forEach(source)}
unique(works,'id',21);
unique(t.cards,'skill',36);
for(const w of works){
  genre(w.id);
  w.standards.forEach(standard);
  assert.equal(w.steps.length,6);
  w.steps.forEach(s=>{s.skills.forEach(skill);focus(s.focus);assert.equal(s.sub.length,2)});
}
for(const c of t.cards){
  skill(c.skill);c.subgoals.forEach(goal);c.units.forEach(unit);c.sources.forEach(source);
  assert.equal(c.subgoals.length,3);
  for(const {case:id,step} of c.genre_steps)assert.equal(t.genre_cases.find(j=>j.id===id).reading_route[step-1].skill,c.skill);
}
for(const s of d.skills){s.related.forEach(skill);s.sources.forEach(source);s.links_to_korean.forEach(standard)}
codes.forEach(c=>{c.related_skills.forEach(skill); source(c.source)});
for(const e of d.edges){goal(e.source);goal(e.target);assert(d.relation_legend[e.relation])}
for(const j of t.genre_cases){
  assert.equal(j.reading_route.length,4);
  j.reading_route.forEach(s=>skill(s.skill));
  j.standards.forEach(standard);
}
for(const u of t.lessons){u.goals.forEach(goal);u.genres.forEach(genre)}
assert.deepEqual([...t.lessons,...t.genre_cases].map(i=>i.worksheet_page),Array.from({length:25},(_,i)=>i+1));
const arr=[...t.cards,...t.genre_cases,...t.lessons];
assert.equal(new Set(arr.map(c=>c.guide_page)).size,61);
const pack={...d,writing:works,phases:wr.phases,wrExamples:wr.korean_examples,progression:wr.progression};
const template=read('기획도구/배치표-틀.html');
assert(template.includes('<!--DATA-->'));
const final=template.replace('<!--DATA-->',()=>JSON.stringify(pack).replaceAll('<','\\u003c'));
fs.writeFileSync('02-자료배치표.html',final);
console.log('기능, 목표, 관계, 기준, 출처, 읽기·쓰기 단계 및 학생지 연결 확인 완료',Buffer.byteLength(final),'bytes');
