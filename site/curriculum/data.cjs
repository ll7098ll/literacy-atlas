// Keep the original manuscripts intact. These records join by code, never by title.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const official = require('./official.json');
const legacy = require('../../기획도구/standards-ux.json');
const d = require('../../outputs/literacy-map.json');
const known = new Map([...d.korean_curriculum,...d.teaching.standards_supplement].map(k=>[k.code,k]));
const skills = new Set(d.skills.map(s=>s.id));
const goals = new Map(d.subgoals.map(g=>[g.id,g.skill]));
const unique = values => [...new Set(values)];
const split = list => list.split(',').map(s=>s.trim()).filter(Boolean);
const source = fs.readFileSync(path.resolve(__dirname,'../..',official.file));
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),official.sha256,'교육과정 PDF의 판본을 확인하세요.');

// Keep classroom associations distinct from phrase-level alignments. An
// activity that happens to use a skill is not evidence for every subgoal.
const practice = new Map();
function manuscript(file, width) {
  const lines=fs.readFileSync(path.join(__dirname,file+'.psv'),'utf8').trim().split(/\r?\n/);
  return lines.map(line=>{
    const fields=line.split('|').map(s=>s.trim());
    assert(fields.length===width && fields.every(Boolean),file+' '+line);
    return fields;
  });
}
for (const [file, school] of [['primary',/^[246]국/],['secondary',/^(9국|10공국)/],['elective',/^12/]]) {
  for (const parts of manuscript(file,7)) {
    const [code, title, aliases, ids, material, prompt, check] = parts;
    assert(school.test(code),code);
    assert(!practice.has(code),'중복 활동 '+code);
    assert(split(ids).length && split(ids).every(s=>skills.has(s)), code+' '+ids);
    practice.set(code,{title,aliases:split(aliases),skills:split(ids),material,prompt,check,thinking:[]});
  }
  for(const [code,skill,phrase,name,action] of manuscript(file+'-thinking',5)){
    assert(school.test(code) && practice.has(code),code);
    practice.get(code).thinking.push({skill,phrase,name,action});
  }
}
// The original practice cards remain examples. One card does not determine
// the set of standards or imply that its material applies at every grade.
const objectives={};
for(const [goal,name,code,phrase,action] of manuscript('goals',5)){
  assert(goals.has(goal) && practice.has(code) && !objectives[goal],goal+' '+code);
  assert(official.standards.find(k=>k.code===code).statement.includes(phrase),goal+' '+phrase);
  objectives[goal]={id:goal,skill:goals.get(goal),name,example:{code,phrase,action}};
}
assert.equal(Object.keys(objectives).length,goals.size,'세부 목표 누락');
for(const [goal,summary] of manuscript('growth',2)){
  assert(goals.has(goal) && !objectives[goal].summary,goal);
  objectives[goal].summary=summary;
}
const connections=new Map([...goals.keys()].map(id=>[id,new Set()]));
for(const area of ['abc','def','ghs']){
  for(const [goal,code,relation,phrase,action] of manuscript('progression-'+area,5)){
    assert(goals.has(goal) && area.includes(goal[0].toLowerCase()) && practice.has(code),goal+' '+code);
    assert(['직접','활용'].includes(relation),goal+' '+relation);
    assert(!connections.get(goal).has(code),'중복 연결 '+goal+' '+code);
    connections.get(goal).add(code);
    const {name,skill}=objectives[goal];
    practice.get(code).thinking.push({skill,goal,phrase,name,action,relation});
  }
}
const bands=new Map(official.courses.map(c=>[c.grade,
  c.track==='공통 교육과정'?c.grade:c.track==='공통 과목'?'고등학교 공통 과목':'고등학교 선택 과목']));
for(const [id,codes] of connections){
  assert(objectives[id].summary && codes.has(objectives[id].example.code),id+' 심화 설명 또는 연습 예시 누락');
  const years=official.standards.filter(k=>codes.has(k.code)).map(k=>bands.get(k.grade).split(' 과목')[0].replace(/^고등학교.*/, '고등학교'));
  assert(new Set(years).size>=2,id+' 학년군 간 연결 누락');
}

const standards = official.standards.map(row=>{
  const {code} = row, task = practice.get(code), old = known.get(code), ux = legacy[code];
  assert(task,'활동 누락 '+code);
  assert(row.statement && row.page && official.groups[row.groupKey]?.notes.length, code);
  assert(!old || ux?.title && ux.prompt && ux.aliases.length,code);
  const {thinking}=task;
  const core=thinking.filter(m=>!m.goal);
  assert(core.length>=2 && core.length<=3,code+' 세부 기능 개수');
  assert.equal(unique(core.map(m=>m.name)).length,core.length,code+' 세부 기능 중복');
  for(const m of thinking){
    assert(skills.has(m.skill) && m.name.endsWith('기') && m.action.endsWith('다.'),code+' '+m.name);
    assert(row.statement.includes(m.phrase),code+' 원문 불일치 '+m.phrase);
  }
  return {...row, band:bands.get(row.grade), source:'K1', title:ux?.title || task.title,
    aliases:unique([...(ux?.aliases || []),...task.aliases,...(ux?[task.title]:[])]),
    thinking,
    related_skills:unique([...thinking.map(m=>m.skill),...(old?.related_skills || []),...task.skills]),
    material:task.material, prompt:task.prompt, check:task.check,
    ...(old ? {summary:old.summary, earlierPrompt:ux.prompt, earlierSource:old.source} : {})};
});
const codes = new Set(standards.map(s=>s.code));
assert.deepEqual(new Set(standards.flatMap(k=>k.thinking.filter(m=>!m.goal).map(m=>m.skill))),skills);
assert.equal(codes.size,257);
assert.equal(practice.size,codes.size);
for (const code of known.keys()) assert(codes.has(code), code);
for (const field of ['title','material','prompt','check']) {
  assert.equal(new Set(standards.map(s=>s[field])).size,codes.size,'중복 '+field);
}
let guidePage=1; // The first page is the clickable contents page.
for (const course of official.courses) {
  const rows=standards.filter(k=>k.grade===course.grade);
  assert.deepEqual(course.counts,course.counts.map((_,i)=>rows.filter(k=>k.groupKey===course.prefix+'0'+(i+1)).length));
  for (let i=0;i<rows.length;) {
    const group=rows.slice(i,i+(rows.length-i===4?2:3));
    guidePage++;
    group.forEach(row=>row.guidePage=guidePage);
    i+=group.length;
  }
}
module.exports = {...official,standards,objectives,guidePage};
