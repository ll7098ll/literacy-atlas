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
assert.equal(refs.length,97);
for(const [prefix,n] of Object.entries({K:51,R:31,P:15})){
  assert.equal(refs.filter(r=>r.id.startsWith(prefix)).length,n);
}
assert.equal(refs.filter(r=>r.level==='본문 일부').length,19);
assert.equal(refs.filter(r=>r.level==='초록').length,65);
assert.equal(refs.filter(r=>r.level==='공식 문서').length,13);
assert.equal(Object.values(skills).flatMap(s=>s.decisions).length,215);
const practiceTargets={
  A1:[3],A2:[4],A3:[3,4],A4:[2,3], B1:[2,3],B2:[4],B3:[3],B4:[4,5],
  C1:[3],C2:[2],C3:[3],C4:[5], E1:[4],E2:[4,6],E3:[5],E4:[5],
  F1:[3,4],F2:[7,8],F3:[2],F4:[4,5], G1:[5],G2:[7],G3:[6],G4:[10],
  H1:[3],H2:[7],H3:[6],H4:[2,4], S1:[4],S2:[3],S3:[10],S4:[5]
};
const practices=Object.entries(skills).filter(([,s])=>s.practice);
assert.equal(practices.length,32);
assert.deepEqual(Object.keys(skills).filter(id=>!skills[id].practice).sort(),['D1','D2','D3','D4']);
assert.deepEqual(Object.fromEntries(practices.map(([k,s])=>[k,s.practice.targets])),practiceTargets);
assert.equal(practices.flatMap(([,s])=>s.practice.targets).length,41);
assert.equal(new Set(practices.flatMap(([,s])=>[s.practice.answer.trim(),s.practice.partial.trim()])).size,64);
for(const [id,{practice:p}] of practices)assert.match(p.followUp,/^[^?]+\?$/,id+' 되묻기 한 가지');
for(const key of ['title','situation','question','distinction','followUp','voice','check']){
  assert.equal(new Set(practices.map(([,s])=>s.practice[key].trim())).size,32,key);
}
for(const [id,targets] of Object.entries({A3:['C1'],A4:['S3'],B4:['H2','E4'],C2:['C3','E1'],S2:['E4']})){
  for(const other of targets)assert(skills[id].related.some(([k])=>k===other),id+'/'+other);
}

const branches=readingTypes.evaluative.branches;
assert.deepEqual(Object.keys(readingTypes),['literal','inferential','evaluative']);
assert.deepEqual(Object.values(readingTypes).map(t=>t.name),['사실적 이해','추론적 이해','평가적 이해']);
assert.deepEqual(Object.keys(branches),['appreciative','critical','creative']);
assert.deepEqual(Object.values(branches).map(t=>t.name),['감상적 읽기','비판적 읽기','창의적 읽기']);
const types=['literal','inferential',...Object.keys(branches)];
const focuses=Object.values(data.readingFocus).flat();
assert.equal(focuses.length,30);
for(const key of types){
  const group=data.readingFocus[key];
  assert.equal(group.length,6);
  assert.deepEqual(group.flatMap(f=>f.passages).sort(),passages.map(p=>p.id).sort());
  for(const f of group)assert(f.name&&f.prompt.endsWith('?')&&f.passages.length>1);
}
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
assert.equal(focuses.flatMap(f=>f.facets).length,80);
const responses=new Set(), distinctions=new Set(), observations=new Set();
for(const task of tasks){
  const {partial,answer,distinction,seen,after}=task.evidence??{};
  assert(partial?.trim()&&answer?.trim()&&distinction?.trim(),task.name);
  for(const response of [partial.trim(),answer.trim()]){
    assert(!responses.has(response)&&response!==task.voice.trim(),task.name+' 학생 답 중복');
    responses.add(response);
  }
  assert(!distinctions.has(distinction.trim()),task.name+' 해설 중복');
  distinctions.add(distinction.trim());
  for(const note of [seen,after]){
    assert.match(note,/\S/,task.name+' 관찰 메모');
    assert(!observations.has(note.trim()),task.name+' 관찰 메모 중복');
    assert(![partial,answer,distinction,task.voice,task.question,task.check].some(s=>s.trim()===note.trim()),
      task.name+' 기존 답이나 발문을 반복한 관찰 메모');
    observations.add(note.trim());
  }
  assert.match(task.check,/^[^?]+\?$/,task.name+' 학생에게 바로 건넬 되묻기 한 가지');
  assert.notEqual(task.question,task.check,task.name);
}
// The teacher's stopping point belongs to the base task, independently of any school lesson.
const stops={
  'sources.appreciative':'운동장에서 봄 공연이 열립니다.',
  'chart.inferential':null, // Show only the table.
  'manual.inferential':'이 책갈피에는 녹음 한 개를 담을 수 있습니다.',
  'science.appreciative':'이 물은 어디에서 왔을까?',
  'fable.appreciative':'다람쥐는 손뼉을 쳤다.',
  'novel.inferential':'마지막으로 창을 닦고 있었다.',
  'novel.appreciative':'입장권 도장을 꺼냈다.',
  'comments.appreciative':'의견을 모으기로 했다.'
};
const setupTexts=new Set();
for(const p of passages)for(const key of types){
  const ref=p.id+'.'+key,evidence=p[key].evidence;
  assert.equal(Object.hasOwn(evidence,'setup'),Object.hasOwn(stops,ref),ref+' 읽기 전 안내 대상');
  if(!Object.hasOwn(stops,ref))continue;
  const stop=stops[ref],setup=evidence.setup;
  assert.match(setup,/\S/,ref+' 읽기 전 안내');
  if(stop)assert(p.text.includes(stop)&&setup.includes(stop),ref+' 본문에서 멈출 대목');
  else assert(p.table&&setup.includes('표'),ref+' 표 먼저 제시');
  setupTexts.add(setup.trim());
}
assert.equal(setupTexts.size,Object.keys(stops).length,'읽기 전 안내 누락 또는 중복');
console.log('학생 답',responses.size,'개 · 답 비교',distinctions.size,'개 · 다시 묻기',tasks.length,
  '개 · 관찰 메모',observations.size,'개 · 읽기 전 안내',setupTexts.size,'개 확인');
const noted=tasks.filter(t=>t.alignment);
assert.equal(noted.length,15);
assert.equal(noted.flatMap(t=>Object.values(t.alignment)).length,29);
for(const t of noted)assert.deepEqual(Object.keys(t.alignment).sort(),t.standards.slice().sort(),t.name);
const guide=read('읽기-이해-세부기능-근거와-적용.md');
for(const f of focuses)assert(guide.includes('| '+f.name+' | '+f.prompt+' |'),f.name);
for(const field of ['name','action','question','voice','check']){
  assert.equal(new Set(tasks.map(t=>t[field])).size,tasks.length,field);
}
for(const p of passages){
  assert(!Object.hasOwn(p,'evaluative'),p.id);
  for(const key of types){
    const task=p[key];
    assert.match(task.question,/\?/,p.id+'/'+key);
    const route='#reading/'+key+'/'+p.id;
    assert(guide.includes('['+task.name+'](https://ll7098ll.github.io/literacy-atlas/'+route+')'),route);
    for(const code of task.standards)assert(standards.some(t=>t.code===code),code);
    for(const ref of task.refs)assert(refs.some(r=>r.id===ref),ref);
    // A task can use supporting judgments beyond the scope of a single standard.
    const linkedSkills=new Set(task.links.map(target=>target.split('.')[0]));
    const related=standards.filter(s=>task.standards.includes(s.code));
    const joint=related.some(s=>s.parts.some(([,id,,nums])=>
      nums?.some(n=>task.links.includes(id+'.'+n))));
    assert(joint||task.alignment,route+' 구절과 세부 판단이 다르면 기준별로 연결 근거를 쓰세요.');
    assert(standards.some(t=>task.standards.includes(t.code)&&t.ids.some(id=>linkedSkills.has(id))),route+' 기준과 공통 기능');
    assert(refs.some(r=>task.refs.includes(r.id)&&r.codes.some(id=>id==='전체'||linkedSkills.has(id))),route+' 문헌과 공통 기능');
    for(const target of task.links){
      const [id,n]=target.split('.');
      assert(skills[id].decisions[n-1],target);
    }
  }
}
// Quantities, units and stop order must agree with the worked examples.
const sample=id=>passages.find(p=>p.id===id);
// Valid numbers alone cannot detect a neighboring but unrelated judgment.
for(const [id,key,focus,target,meaning] of [
  ['survey','literal','detail','D1.5','조사 대상'],
  ['survey','inferential','assumption','G1.3','숨은 전제'],
  ['survey','appreciative','memory','S2.2','경험과 현재 해석'],
  ['survey','critical','support','G1.7','대표성'],
  ['survey','creative','alternative','G2.4','조건에 맞게'],
  ['story','inferential','intention','D2.8','행동의 동기'],
  ['story','appreciative','shift','S2.6','반응을 바꾼 단서'],
  ['novel','appreciative','shift','S2.6','반응을 바꾼 단서'],
  ['novel','critical','interpretation','D4.6','해석의 범위'],
  ['poem','critical','expression','D4.7','비유의 효과'],
  ['science','critical','expression','D4.7','비유의 효과'],
  ['manual','inferential','prediction','D2.10','예측 바꾸기'],
  ['film','creative','perspective','S4.7','시점의 효과']
]){
  const [skill,n]=target.split('.');
  assert(data.readingFocus[key].find(f=>f.id===focus).passages.includes(id),id+'/'+key);
  assert(sample(id)[key].links.includes(target)&&skills[skill].decisions[n-1][0].includes(meaning),id+'/'+key+' '+target);
}
assert(skills.S2.decisions[6][1].includes('동생')&&sample('story').text.includes('동생'));
assert(sample('story').inferential.links.includes('S2.7'));
assert.match(sample('survey').critical.voice,/응답자의 80%/);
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
const schools=['primary','middle','high'];
const schoolOf=t=>ix.byGrade.get(t.grade).school;
const examples=Object.values(skills).flatMap(s=>Object.values(s.examples));
const lessons=passages.flatMap(p=>Object.entries(p.lessons).map(([school,v])=>({
  ...v,ref:p.id+'.'+school,task:p.id+'.'+v.key,school
})));
assert.equal(lessons.length,90);
for(const field of ['focus','question','check']){
  assert(lessons.every(e=>typeof e[field]==='string'&&e[field].trim()),field);
  assert.equal(new Set(lessons.map(e=>e[field])).size,90,field);
}
const questions=[...lessons,...examples].map(e=>e.question);
assert.equal(new Set(questions).size,198);
assert(questions.every(q=>q.includes('?')));
assert.equal(new Set(lessons.map(e=>e.task)).size,81);
assert.equal(new Set(lessons.map(e=>e.code)).size,62);
assert.deepEqual(schools.map(l=>new Set(lessons.filter(e=>e.school===l).map(e=>e.code)).size),[21,19,22]);
assert.deepEqual(['literal','inferential','appreciative','critical','creative'].map(k=>lessons.filter(e=>e.key===k).length),[16,20,17,18,19]);
const supported=key=>lessons.filter(e=>e[key]).map(e=>e.ref).sort();
assert.deepEqual(supported('setup'),['chart.primary','chat.middle','dialogue.high','manual.middle',
  'review.high','science.high','science.primary','sijo.high']);
assert.deepEqual(supported('reveal'),['chart.primary','dialogue.high','science.primary']);
assert.deepEqual(supported('material'),['science.high','sijo.high']);
const lessonFacets=new Set(),lessonFocuses=new Set();
for(const p of passages)for(const {key} of Object.values(p.lessons)){
  const focus=data.readingFocus[key].find(f=>f.passages.includes(p.id));
  lessonFocuses.add(focus);
  lessonFacets.add(focus.facets.find(f=>f.passages.includes(p.id)));
}
assert(!lessonFacets.has(undefined));
assert.equal(lessonFocuses.size,30);
assert.equal(lessonFacets.size,61);
assert(sample('sijo').lessons.high.material.source.includes('청구영언'));
console.log('후속 발문 90개 · 수업 조건 8개 · 단계별 공개 3개 · 비교 자료 2개 · 연결된 세부 초점 61개 확인');
assert.equal(examples.length,108);
const coded=examples.filter(e=>e.code),exampleOnly=[];
assert.equal(coded.length,96);
assert.equal(new Set(coded.map(e=>e.code)).size,85);
assert.equal(examples.filter(e=>!Object.hasOwn(e,'code')).length,12);
const materials=examples.filter(e=>e.material);
assert.equal(materials.length,18);
assert.equal(materials.filter(e=>e.material.stage==='initial').length,16);
assert.deepEqual(materials.filter(e=>e.material.stage==='afterChoice'),
  [skills.F1.examples.primary,skills.G3.examples.middle]);
assert(materials.every(e=>e.material.text.trim().length));
for(const field of ['question','voice','hint','check','focus','retry']){
  assert(examples.every(e=>typeof e[field]==='string'&&e[field].trim()),field);
  assert.equal(new Set(examples.map(e=>e[field])).size,108,field);
}
for(const school of schools){
  const courses=new Set();
  for(const [id,s] of Object.entries(skills)){
    const ex=s.examples[school], matches=standards.filter(t=>schoolOf(t)===school&&t.ids.includes(id));
    if(matches.length){
      const standard=matches.find(t=>t.code===ex.code);
      assert(standard,school+' '+id);
      const parts=standard.parts.filter(p=>p[1]===id);
      assert(parts.length,school+' '+id+' '+standard.code);
      if(parts.every(p=>p[4]==='example'))exampleOnly.push(id+'.'+school);
      courses.add(standard.grade);
    }else assert(!ex.code,id);
  }
  assert.deepEqual(courses,new Set(ix.atSchool(school).map(c=>c.grade)),school);
  for(const group of Object.keys(genreGroups)){
    for(const key of types){
      assert(passages.some(p=>p.group===group&&p.lessons[school].key===key),school+' '+group+' '+key);
    }
  }
  assert(refs.some(r=>r.schools?.includes(school)),school);
}
assert.deepEqual(exampleOnly.sort(),['C4.high','H4.primary','S1.primary']);
console.log('학교급별 관찰 초점과 재확인 과제 각 108개 · 제시 자료 16개와 선택 뒤 자료 2개 확인');
console.log('학교급별 사고 기능 108개 · 읽기 후속 질문 90개 · 갈래와 읽기 방식 60개 조합 확인');
console.log('학생 답 %d개 · 답 비교 %d개 · 기준 연결 설명 29건 확인',responses.size,distinctions.size);
for(const [key,type] of Object.entries({...readingTypes,...branches})){
  const expected=standards.filter(t=>t.reading?.includes(key));
  assert(expected.length>0,key);
  if(Object.hasOwn(readingTypes,key)){
    const short=type.name.replace(/ 이해$/,'');
    assert.deepEqual(ix.find({},short),expected,short);
    assert.equal(ix.search({},'초5 읽기 '+short).process,key);
  }
  for(const label of [type.name,...type.aliases.filter(s=>/(이해|읽기|독해)$/.test(s))]){
    assert.deepEqual(ix.find({},label),expected,label);
    assert.deepEqual(ix.find({},'초5 읽기 '+label),expected.filter(t=>t.grade==='초등 5~6학년'&&t.domain==='읽기'),label);
  }
  assert.deepEqual(ix.find({school:'middle'},type.name),expected.filter(t=>t.grade==='중학교'),key);
}
let mapped=0, links=0, pending=0, applications=0;
const guideFields=['meaning','knowledge','thinking','teaching','attainment'];
const guidePairs={'‘':'’','“':'”','(':')','[':']'};
const sections=standards.flatMap(t=>Object.values(t.guide));
assert.deepEqual(data.guideSources.map((src,i)=>standards.filter(t=>t.levelRef.source===i).length),[23,30,34,51,29,90]);
assert.equal(new Set(data.guideSources.map(s=>s.url)).size,6);
assert.equal(new Set(sections).size,standards.length*guideFields.length,'교사용 해설 중복');
for(const t of standards){
  assert.deepEqual(Object.keys(t.guide),guideFields,t.code);
  assert(Number.isInteger(t.levelRef.page) && t.levelRef.page>0,t.code);
  assert.equal(t.levelRef.source,['2국','4국','6국','9국','10','12'].findIndex(prefix=>t.code.startsWith(prefix)),t.code);
  const previous=new Set([t.statement,t.explanation,t.desc,t.scope,...Object.values(t.review),...t.parts.map(p=>p[2])]);
  for(const [key,paragraph] of Object.entries(t.guide)){
    assert(!previous.has(paragraph) && paragraph.endsWith('.') && paragraph.length>=30,t.code+' '+key);
    // Quoted classroom dialogue can contain another speaker's words.
    const closing=[];
    for(const mark of paragraph.match(/[‘’“”()\[\]]/gu)||[]){
      if(guidePairs[mark])closing.push(guidePairs[mark]);
      else assert.equal(mark,closing.pop(),t.code+' '+key+' 인용 부호 또는 괄호의 짝 확인');
    }
    assert.equal(closing.length,0,t.code+' '+key+' 닫지 않은 인용 부호 또는 괄호');
  }
}
console.log('교사용 해설',standards.length,'개 · 다섯 항목',sections.length,'문단 확인');
assert.deepEqual(standards.filter(t=>!t.ids.length).map(t=>t.code),['2국01-05']);
for(const key of ['evidence','caution']){
  assert.equal(new Set(standards.map(t=>t.review[key])).size,257);
  assert(standards.every(t=>t.review[key].length>=15));
}
for(const [i,t] of standards.entries()){
  for(const [key,value] of Object.entries(official.standards[i])) assert.equal(t[key],value,t.code);
  assert(!['material','prompt','answer','ask','question','check','related_skills','title'].some(key=>key in t));
  assert(t.parts.length>=2 && t.scope && t.name);
  assert.deepEqual(t.ids,[...new Set(t.parts.map(p=>p[1]).filter(Boolean))],t.code);
  let offset=-1;
  for(const [phrase,skill,interpretation,nums,kind] of t.parts){
    assert(t.statement.includes(phrase)&&interpretation.length>=8,t.code);
    assert(t.statement.indexOf(phrase)>=offset,t.code);
    offset=t.statement.indexOf(phrase);
    if(kind){
      assert.equal(kind,'example');
      assert(nums.length);
      applications+=nums.length;
    }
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
assert.equal(mapped,599);
assert.equal(pending,24);
assert.equal(links,989);
assert.equal(applications,15);
for(const [std,id,ns] of [
  ['9국01-04','S3',[6,10]],['9국01-11','H3',[1,5,6]],['9국03-08','E4',[1,2,3,4,5]],
  ['10공국2-01-02','G2',[4,5,7]],['10공국2-03-01','H2',[3,5,7]],
  ['12화언01-11','G2',[5,6]],['12매의01-04','F2',[1,3,4,5,7,8]]
]){
  assert(by(std).parts.some(([,k,,nums,kind])=>k===id&&!kind&&nums.join()===ns.join()),std);
}
for(const [id,n] of [['G3',6],['G4',10]]){
  assert(skills[id].decisions[n-1]&&!standards.some(t=>t.parts.some(([,k,,ns])=>k===id&&ns.includes(n))));
}
// A changed interpretation (H3.3) and the effect of changing strategy (H3.5)
// are distinct, even when a task involves both checking and revising.
for(const code of ['6국06-01','9국01-11','9국03-08','10공국2-01-01']){
  const nums=by(code).parts.find(p=>p[1]==='H3')[3];
  assert(nums.includes(5)&&!nums.includes(3),code);
}
for(const code of ['9국02-08','10공국2-04-02']){
  assert(by(code).parts.some(p=>p[1]==='H3'&&p[3].includes(3)),code);
}
for(const [id,key,code,decision] of [
  ['survey','literal','12독작01-03','D1.5'],['survey','inferential','9국02-05','G1.3'],
  ['survey','appreciative','9국03-05','S2.1'],['survey','critical','6국02-03','G1.7'],
  ['survey','creative','10공국1-02-01','G2.4'],
  ['editorial','inferential','6국02-01','D3.8'],['argument','literal','9국02-02','D3.8'],
  ['notice','critical','12독작01-02','F1.3'],['route','creative','6국06-03','E4.1'],
  ['story','inferential','9국05-02','A4.6'],['essay','appreciative','9국05-07','F3.5'],
  ['play','appreciative','12문학01-02','D2.3'],['sijo','critical','12문학01-03','F3.5']
]){
  const task=sample(id)[key];
  assert(task.standards.includes(code)&&task.links.includes(decision),id+' '+code);
  assert(by(code).parts.some(([,skill,,ns])=>ns.some(n=>skill+'.'+n===decision)),decision);
}
for(const [code,id,n] of [
  ['12문영01-09','G4',8],['12문영01-09','G4',9],['2국02-01','A2',3],['12화언01-06','D1',4],
  ['2국02-04','D2',8],['4국02-03','D2',10],['4국02-05','F2',6],['6국02-02','D2',11],['9국02-03','D2',9],['9국06-06','G1',8],
  ['9국05-01','D4',5],['12문학01-07','D4',6],['9국01-07','G2',5],['12문학01-08','G4',6],
  ['12문영01-04','G4',7],['12문학01-08','G4',8],['6국03-03','S2',6],['12독토01-04','S2',6],
  ['9국06-02','S4',6],['9국06-03','S4',7],
  ['2국02-04','S2',7],['2국04-03','E1',6],['4국04-04','E1',5],['4국06-03','S3',7],
  ['6국04-05','E1',8],['6국05-02','D4',7],['6국05-05','G4',9],
  ['9국01-01','D2',9],['9국01-04','A4',5],['9국01-04','S3',6],['9국04-03','C1',6],
  ['9국04-05','D1',6],['9국05-02','A4',6],['9국06-04','H2',5],['9국06-04','S3',7],
  ['10공국1-05-02','D4',2],['10공국2-02-02','F3',5],['10공국2-02-02','F4',5],
  ['12화언01-10','G1',9],['12화언01-12','G1',8],['12독작01-03','D3',4],
  ['12문학01-07','G4',8],['12주탐01-05','F4',5],['12문영01-10','S3',8],
  ['12직의01-04','F1',5],['12독토01-01','H1',3],['12매의01-04','F2',5],['12언탐01-03','D4',2]
]){
  assert(by(code).parts.some(([,k,,ns])=>id===k&&ns.includes(n)),code);
}
const note=code=>groups[by(code).groupKey].pages[by(code).focus-1][0];
for(const [code,id] of [['2국02-03','D1'],['6국05-02','D2'],['9국01-04','D2'],['9국04-03','C3'],['9국06-04','H3']]){
  assert(!by(code).ids.includes(id),code);
}
assert(by('12직의01-07').parts.some(p=>p[1]==='C4'&&p[4]==='example'));
for(const id of ['essay','novel','play','sijo']){
  assert(types.some(key=>sample(id)[key].standards.includes('10공국1-05-02')&&sample(id)[key].links.includes('D4.2')),id);
}
for(const [code,focus] of [['4국05-03',2],['4국05-05',4],['9국04-03',4],['12언탐01-02',3],['12언탐01-03',4]]){
  assert.equal(by(code).focus,focus,code);
}
assert.equal(note('9국02-02'),53);assert.equal(note('4국02-02'),29);
assert.equal(by('4국04-04').ids.includes('C4'),false);
assert.deepEqual(by('6국02-01').parts[0][3],[4]);
assert.equal(by('6국02-01').parts.length,3);
for(const id of Object.keys(skills)){
  assert(standards.some(t=>t.ids.includes(id)),id);
  assert(refs.some(r=>r.codes.includes(id)),id);
}
console.log('학생 수행 비교',practices.length,'묶음 · 판단 연결',practices.flatMap(([,s])=>s.practice.targets).length,'건 · 문헌',refs.length,'건 확인');
// Compare the dated snapshots only when preparing a matching edition.
if(process.argv.includes('--review')){
  function reviewTable(file){
    const rows=[...read('docs/'+file+'.html').matchAll(/<script\b[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)];
    assert.equal(rows.length,1,file);
    return JSON.parse(rows[0][1]);
  }
  const overview=reviewTable('성취기준-갈래별-사고기능-점검');
  const review=reviewTable('성취기준-연결-검토표');
  assert.deepEqual(overview.pp,passages,'갈래별 점검표의 읽기 예문과 활동');
  assert.deepEqual(overview.focus,data.readingFocus,'갈래별 점검표의 세부 초점');
  for(const [id,s] of Object.entries(skills)){
    const row=overview.sk[id];
    assert.deepEqual(row.ex,s.examples,id+' 학교급별 수업 예시');
    assert.deepEqual(row.d,s.decisions.map(([name])=>name),id+' 판단 이름');
    assert.deepEqual(row.descriptions,s.decisions.map(([,desc])=>desc),id+' 판단 설명');
    s.decisions.forEach(([name],i)=>assert.equal(review.names[id+'.'+(i+1)],name,id));
  }
  assert.deepEqual(review.rows.map(r=>r.c),standards.map(t=>t.code));
  standards.forEach((t,i)=>{
    assert.deepEqual(overview.ss[t.code].parts,t.parts,t.code+' 갈래별 점검표');
    assert.deepEqual(review.rows[i].parts,t.parts,t.code+' 연결 검토표');
  });
  console.log('보조 검토표 2개 대조 완료');
}
for(const forbidden of ['자료/','지도서.pdf','활동지','활동집','수업 활동','성장 지도','worksheet_page','genre_cases','view=classroom','id="classroom"','class="classroom','<iframe','<script src=','fetch('])
  assert(!html.includes(forbidden),forbidden);
console.log('공식 원문 일치 · 세부 판단에 연결한 구절',mapped,'· 연결',links,'· 보류',pending,'· 예문',passages.length,'· 읽기 세부 기능',tasks.length,'검증 완료');
