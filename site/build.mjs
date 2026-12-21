// The teacher edition reads only concept essays, editorial interpretations,
// curriculum text, vector marks and the annotated bibliography.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { glyph } from '../기획도구/lesson-marks.mjs';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = file => readFileSync('site/'+file,'utf8').replace(/^\uFEFF/,'');
const file = name => JSON.parse(read('curriculum/'+name+'.json'));
const {file:book,sha256,groups,standards,courses,areas} = file('official');
assert.equal(createHash('sha256').update(readFileSync(book)).digest('hex'),sha256);
assert.deepEqual(JSON.parse(read('release.json')),['index.html',book]);
const {categories,skills}=file('teacher-index');
const refs=file('research');
const ids=Object.keys(skills);
assert.equal(ids.length,36);
const essays=['abc','dhs','d3','efg'].map(x=>file('teacher-'+x));
assert.deepEqual(essays.flatMap(Object.keys).sort(),ids.slice().sort());
const valid=t=>typeof t==='string'&&t.trim().length;
const pairs=(list,n)=>list.length>=n && list.every(p=>p.length===2 && p.every(valid));
for(const [id,s] of Object.entries(skills)){
  const row=essays.find(e=>e[id])[id];
  assert(['definition','knowledge','scene','voice','shift','transfer'].every(k=>valid(row[k])),id);
  assert(pairs(row.decisions,3)&&pairs(row.errors,2)&&pairs(row.related,2),id);
  assert(row.growth.length===3 && row.growth.every(valid),id);
  assert(row.related.every(([key])=>ids.includes(key)&&key!==id),id);
  if(row.practice){
    const p=row.practice;
    assert(Array.isArray(p.targets)&&p.targets.length&&new Set(p.targets).size===p.targets.length,id+' 판단 번호');
    assert(p.targets.every(n=>Number.isInteger(n)&&n>0&&row.decisions[n-1]),id+' 세부 판단');
    for(const k of ['title','situation','question','partial','answer','distinction','followUp','voice','check']){
      assert(valid(p[k]),id+' 학생 수행 비교 '+k);
    }
    assert(p.partial.trim()!==p.answer.trim()&&p.question.includes('?')&&p.followUp.endsWith('?')&&p.followUp!==p.question,id);
  }
  Object.assign(s,row);
}
assert.equal(new Set(refs.map(r=>r.id)).size,refs.length);
assert.equal(new Set(refs.map(r=>r.url)).size,refs.length);
for(const r of refs){
  r.codes=r.codes.split(' ');
  assert(r.codes.every(k=>ids.includes(k)||k==='전체'),r.id);
  assert(r.url.startsWith('https://') && r.result && r.limit && r.level,r.id);
}
for(const id of ids)assert(refs.some(r=>r.codes.includes(id)),id);
const edits=file('interpret-pilots');
const bands=new Map(Object.keys(edits).map(code=>[code,'pilots']));
for(const band of ['primary','secondary','elective']){
  for(const line of read('curriculum/interpret-'+band+'.psv').trim().split(/\r?\n/)){
    const [code,name,scope,...clauses]=line.split('|').map(v=>v.trim());
    assert(!edits[code],code);
    bands.set(code,band);
    const parts=clauses.map(t=>{
      const a=t.split('/').map(v=>v.trim());
      assert.equal(a.length,3,t);
      return [a[1],a[0]==='-'?'':a[0],a[2]];
    });
    edits[code]={name,scope,parts};
  }
}
// One-based decision numbers are editorial cross-references in clause order.
// Zero means no specific decision. A tilde marks a possible classroom application.
const mapped=new Set();
for(const band of ['pilots','primary','secondary','elective']){
  const lines=read('curriculum/judgment-'+band+'.txt').trim().split(/\r?\n/);
  for(const line of lines){
    const [code,...targets]=line.split('|');
    const row=edits[code];
    assert(row && bands.get(code)===band && !mapped.has(code) && targets.length===row.parts.length,line);
    mapped.add(code);
    row.parts.forEach((part,i)=>{
      const target=targets[i];
      assert(/^(0|~?[1-9]\d*(,[1-9]\d*)*)$/.test(target),line);
      const decisions=target==='0'?[]:target.replace(/^~/,'').split(',').map(Number);
      assert(decisions.every(n=>Number.isInteger(n) && n>0 && skills[part[1]]?.decisions[n-1]),line);
      assert.equal(decisions.length,new Set(decisions).size);
      part.push(decisions);
      if(target.startsWith('~'))part.push('example');
    });
  }
  for(const line of read('curriculum/review-'+band+'.psv').trim().split(/\r?\n/)){
    const [code,evidence,caution,...rest]=line.split('|').map(s=>s.trim());
    assert(bands.get(code)===band && !edits[code].review && rest.length===0,line);
    assert(valid(evidence) && valid(caution) && evidence!==caution,code);
    edits[code].review={evidence,caution};
  }
}
assert.equal(mapped.size,257);
// Keep teaching guidance separate from the official text, clause glosses and review.
const guideFields=['meaning','knowledge','thinking','teaching','attainment'];
const guides=new Map();
for(const band of ['pilots','primary','secondary','elective']){
  const source='curriculum/guide-'+band+'.psv';
  for(const line of read(source).trim().split(/\r?\n/)){
    const [code,...fields]=line.split('|').map(v=>v.trim());
    assert(edits[code] && !guides.has(code),source+' 중복되거나 알 수 없는 기준 '+code);
    assert(fields.length===guideFields.length && fields.every(valid),source+' 해설 항목 확인 '+code);
    guides.set(code,Object.fromEntries(guideFields.map((key,i)=>[key,fields[i]])));
  }
}
assert.equal(guides.size,standards.length,'성취기준별 교사용 해설 누락');
// These are page references to separate NCIC publications, not local PDF pages.
const guideSources=file('guide-sources');
const levelPages=new Map();
for(const [source,{url,pages}] of guideSources.entries()){
  assert(url.startsWith('https://www.ncic.re.kr/bbs/download.do?'),url);
  for(const [code,page] of Object.entries(pages)){
    assert(guides.has(code)&&!levelPages.has(code)&&Number.isInteger(page)&&page>0,code);
    levelPages.set(code,{source,page});
  }
}
assert.equal(levelPages.size,standards.length,'성취수준 쪽수 누락');
const pages=file('note-pages'), focus=file('note-focus');
for(const [key,g] of Object.entries(groups)){
  assert.equal(g.notes.length,pages[key].length);
  g.pages=pages[key];
}
assert.equal(new Set(standards.map(s=>s.code)).size,257);
assert.equal(standards.filter(s=>s.explanation).length,153);
assert.equal(Object.keys(edits).length,257);
assert(Object.keys(focus).every(c=>edits[c]));
const coverage=Object.fromEntries(ids.map(id=>[id,0]));
for(const s of standards){
  const code=s.code, row=edits[code];
  assert(row && row.name && row.scope && row.review && row.parts.length>=2,code);
  Object.assign(s,row,{guide:guides.get(code),levelRef:levelPages.get(code)});
  s.focus=focus[code]||0;
  if(s.focus)assert(groups[s.groupKey].notes[s.focus-1],code);
  for(const [phrase,id,text] of s.parts){
    assert(phrase && s.statement.includes(phrase) && text && (!id||ids.includes(id)),[code,id,phrase,text].join(' '));
  }
  s.ids=[...new Set(s.parts.map(p=>p[1]).filter(Boolean))];
  // Interest in listening and speaking is an attitude, not a prescribed operation.
  assert(s.ids.length || code==='2국01-05',code);
  for(const k of s.ids) coverage[k]++;
}
const marks=Object.fromEntries(standards.map(t=>[t.code,glyph(t.code)]));
assert.equal(new Set(Object.values(marks)).size,standards.length);
// Link each reading task explicitly. Other uses of a skill in writing or
// speaking do not automatically imply the same reading process.
const readingTypes=file('reading-types');
const branches=readingTypes.evaluative.branches;
assert.deepEqual(Object.keys(readingTypes),['literal','inferential','evaluative']);
assert.deepEqual(Object.keys(branches),['appreciative','critical','creative']);
const types=['literal','inferential',...Object.keys(branches)];
for(const type of Object.values({...readingTypes,...branches})){
  assert([type.name,type.short,type.description,...type.aliases].every(valid)&&skills[type.icon]);
}
const genreGroups={media:'주장·보도',information:'정보·실용',literature:'문학',digital:'생활·디지털'};
const passages=Object.keys(genreGroups).flatMap(group=>file('reading-'+group).map(p=>({...p,group})));
const readingFocus=file('reading-focus');
assert.deepEqual(Object.keys(readingFocus),types);
for(const key of types){
  const focuses=readingFocus[key];
  assert.equal(new Set(focuses.map(f=>f.id)).size,focuses.length,key);
  for(const f of focuses){
    assert(f.facets.length>1 && new Set(f.facets.map(x=>x.name)).size===f.facets.length,f.id);
    for(const {name,cue,passages:examples} of f.facets){
      assert(valid(name)&&valid(cue)&&Array.isArray(examples)&&examples.length,f.id);
    }
    // Derive the original filter index from the more specific classroom distinctions.
    f.passages=f.facets.flatMap(x=>x.passages);
  }
  // A primary focus makes the filter unambiguous. Other judgments can
  // still be reached through the task's full list of linked decisions.
  assert.deepEqual(focuses.flatMap(f=>f.passages).sort(),passages.map(p=>p.id).sort(),key);
  for(const f of focuses){
    assert(/^[a-z]+$/.test(f.id)&&valid(f.name)&&valid(f.prompt)&&f.passages.length>=2,key);
  }
}
const names=new Set(), byCode=new Map(standards.map(t=>[t.code,t]));
const schools=['primary','middle','high'];
const examples=file('school-examples');
const prompts=new Set();
function checkExamples(rows,label,related){
  assert.deepEqual(Object.keys(rows).sort(),[...schools].sort(),label);
  for(const school of schools){
    const ex=rows[school], s=byCode.get(ex.code);
    const desc=label+' '+school+' '+(ex.code||'');
    assert(valid(ex.question)&&ex.question.includes('?')&&valid(ex.check),desc);
    assert(!prompts.has(ex.question),desc);
    prompts.add(ex.question);
    if(ex.code){
      assert(s,desc);
      assert.equal(s.grade.startsWith('초등')?'primary':s.grade==='중학교'?'middle':'high',school,desc);
    }
    assert(related(ex,s),desc);
  }
}
assert.deepEqual(Object.keys(examples).sort(),[...ids].sort());
// Skill examples have their own retry task and material timing.
const initialMaterials=new Set([
  'B4.middle','D2.high','D3.high','E2.primary','E2.high','E3.high','E4.primary','E4.middle',
  'E4.high','F2.primary','F2.middle','F2.high','F4.middle','F4.high','H2.middle','H3.middle'
]);
const delayedMaterials=new Set(['F1.primary','G3.middle']);
for(const id of ids){
  checkExamples(examples[id],id,(ex,s)=>valid(ex.voice)&&valid(ex.hint)&&ex.hint.includes('?')&&
    (s?s.ids.includes(id):!Object.hasOwn(ex,'code')));
  for(const [school,ex] of Object.entries(examples[id])){
    const key=id+'.'+school;
    assert(valid(ex.focus)&&valid(ex.retry),key+' 관찰 초점·재확인 과제');
    const stage=initialMaterials.has(key)?'initial':delayedMaterials.has(key)?'afterChoice':null;
    if(stage){
      assert.equal(ex.material?.stage,stage,key+' 제시 시점');
      assert(valid(ex.material.text),key+' 제시 자료');
    }else assert(!Object.hasOwn(ex,'material'),key+' 제시 자료 대상 확인');
  }
  skills[id].examples=examples[id];
}
for(const r of refs){
  if(r.schools)assert(r.schools.length&&r.schools.every(s=>schools.includes(s)),r.id);
}
// A delayed passage excerpt and a separate comparison text are distinct supports.
const excerpts=new Map([
  ['chart.primary','table'],['science.primary','firstParagraph'],['dialogue.high','beforeLastSentence']
]);
const supplements=new Set(['science.high','sijo.high']);
const setups=new Set([...excerpts.keys(),...supplements,'manual.middle','chat.middle','review.high']);
function checkLesson(p,school){
  const id=p.id+'.'+school, lesson=p.lessons[school];
  const {focus,setup,reveal,material}=lesson;
  assert(valid(focus)&&focus!==p.focus,id+' 이번에 볼 행동');
  for(const [field,required] of [['setup',setups],['reveal',excerpts],['material',supplements]]){
    assert.equal(Object.hasOwn(lesson,field),required.has(id),id+' '+field);
  }
  if(setups.has(id))assert(valid(setup),id+' 수업 조건');
  if(excerpts.has(id)){
    assert.equal(lesson.key,'inferential',id);
    assert.equal(reveal?.range,excerpts.get(id),id+' 첫 제시 범위');
    assert(valid(reveal.question)&&reveal.question.includes('?')&&reveal.question!==lesson.question,id+' 다음 발문');
    if(reveal.range==='table')assert(p.table?.length>1,id);
    else assert(p.text.includes('\n')&&p.text.split('\n').every(valid),id+' 문단 구분');
  }
  if(supplements.has(id)){
    assert(valid(material?.title)&&Array.isArray(material.lines)&&material.lines.length===3&&
      material.lines.every(valid),id+' 비교 자료');
    if(p.id==='sijo'){
      assert.equal(p.text.split('\n').length,3,id+' 시조 세 장');
      assert(valid(material.source)&&valid(material.url)&&new URL(material.url).protocol==='https:',id+' 시조 출전');
    }else assert(!material.source&&!material.url,id);
  }
}
// Basic reading tasks with a stopping point. These are independent of school-specific prompts.
const readingSetups=new Set([
  'sources/appreciative','chart/inferential','manual/inferential','science/appreciative',
  'fable/appreciative','novel/inferential','novel/appreciative','comments/appreciative'
]);
assert.equal(new Set(passages.map(p=>p.id)).size,passages.length);
for(const passage of passages){
  assert(/^[a-z]+$/.test(passage.id)&&[passage.title,passage.genre,passage.text,passage.focus].every(valid),passage.id);
  if(passage.routes)assert(passage.routes.every(row=>row.length===4&&row.every(valid)),passage.id);
  if(passage.table)assert(passage.table.length>1&&passage.table.every(row=>
    row.length===passage.table[0].length && row.length>1 && row.every(valid)),passage.id);
  checkExamples(passage.lessons,passage.id,(ex,s)=>s&&types.includes(ex.key)&&passage[ex.key].standards.includes(s.code));
  for(const school of schools)checkLesson(passage,school);
  for(const key of types){
    const task=passage[key], label=passage.id+'/'+key;
    assert(task&&[task.name,task.action,task.question,task.voice,task.check].every(valid),label);
    const {answer,partial,distinction,seen,after,setup}=task.evidence??{};
    assert([answer,partial,distinction].every(valid),label+' 학생 답과 비교 기준');
    assert(valid(seen)&&valid(after)&&seen.trim()!==after.trim(),label+' 첫 답과 다시 묻기 뒤의 관찰 메모');
    assert.equal(Object.hasOwn(task.evidence,'setup'),readingSetups.has(label),label+' 읽기 전 안내 대상');
    if(readingSetups.has(label))assert(valid(setup),label+' 읽기 전 안내');
    assert.equal(new Set([partial,answer,task.voice].map(s=>s.trim())).size,3,label+' 학생 답과 교사 시범');
    assert(task.question.includes('?')&&task.check.includes('?')&&task.question!==task.check,label+' 발문과 되묻기');
    // Keep one explanation per standard, including those with a shared judgment.
    for(const code of Object.keys(task.alignment??{})){
      assert(task.standards.includes(code),label+' '+code+' 연결하지 않은 기준의 설명');
    }
    if(task.compareWith)assert(passages.some(p=>p!==passage&&p.id===task.compareWith),label+' 비교 작품');
    assert(!names.has(task.name),label+' '+task.name);
    names.add(task.name);
    for(const list of [task.links,task.standards,task.refs]){
      assert(Array.isArray(list)&&list.length&&new Set(list).size===list.length,label);
    }
    for(const target of task.links){
      const [id,n]=target.split('.');
      assert(/^[A-Z]\d+\.[1-9]\d*$/.test(target)&&skills[id]?.decisions[n-1],label+' '+target);
    }
    // Curriculum citations must point to standards already linked to this activity.
    for(const id of task.refs){
      const ref=refs.find(r=>r.id===id);
      assert(ref,label+' '+id);
      assert(valid(task.refNotes?.[id]),label+' '+id+' 문헌에서 참고한 대목과 적용 범위를 적어 주세요.');
      if(id==='P01'){
        const cited=task.refNotes[id].match(/\d+[가-힣]+(?:\d-)?\d{2}-\d{2}/g);
        assert(cited?.length&&cited.every(code=>task.standards.includes(code)),label+' P01 설명에는 이 활동에 연결한 성취기준 코드를 적어 주세요.');
      }
    }
    assert.deepEqual(Object.keys(task.refNotes),task.refs,label+' 문헌별 설명 순서');
    for(const code of task.standards){
      const t=byCode.get(code);
      assert(t,label+' '+code);
      assert(valid(task.alignment?.[code]),label+' '+code+' 학생 답으로 확인할 근거와 범위를 적어 주세요.');
      t.reading??=[];
      if(Object.hasOwn(branches,key)&&!t.reading.includes('evaluative'))t.reading.push('evaluative');
      if(!t.reading.includes(key))t.reading.push(key);
    }
  }
}
// The diagrams use keyed coordinates, so changes to the catalogue order
// cannot silently attach a point to a different standard.
const connections={
  layout:JSON.parse(read('src/connection-layout.json')),
  examples:file('connection-examples')
};
const data={book,categories,skills,standards,groups,refs,connections,areas,courses,marks,readingTypes,passages,genreGroups,readingFocus,
  guideSources:guideSources.map(({name,url})=>({name,url}))};
const json=JSON.stringify(data).replaceAll('<','\\u003c');
const js=['standard-index','intro','finder','reading','connection-data','connection-map','reader'].map(name=>read('src/'+name+'.js')).join('\n;\n');
new Function(js);
const html=read('src/teacher.html')
  .replace('/*STYLE*/',()=>['reader','finder','reading','intro'].map(name=>read('src/'+name+'.css')).join('\n'))
  .replace('/*MAP_STYLE*/',()=>read('src/connection-map.css'))
  .replace('<!--MAP_LAYOUT-->',()=>read('src/connection-map.html'))
  .replace('/*DATA*/',()=>json)
  .replace('/*APP*/',()=>js);
writeFileSync('index.html',html);
console.log('교사용 도감',Buffer.byteLength(html),'bytes · 세부 판단',Object.values(skills).reduce((n,x)=>n+x.decisions.length,0),'· 구절',standards.reduce((n,x)=>n+x.parts.length,0),'· 기능별 기준',coverage);
