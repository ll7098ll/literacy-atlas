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
assert.equal(Object.values(skills).flatMap(s=>s.decisions).length,206);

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
const responses=new Set(), distinctions=new Set();
for(const task of tasks){
  const {partial,answer,distinction}=task.evidence??{};
  assert(partial?.trim()&&answer?.trim()&&distinction?.trim(),task.name);
  for(const response of [partial.trim(),answer.trim()]){
    assert(!responses.has(response)&&response!==task.voice.trim(),task.name+' 학생 답 중복');
    responses.add(response);
  }
  assert(!distinctions.has(distinction.trim()),task.name+' 해설 중복');
  distinctions.add(distinction.trim());
  assert.match(task.check,/^[^?]+\?$/,task.name+' 학생에게 바로 건넬 되묻기 한 가지');
  assert.notEqual(task.question,task.check,task.name);
}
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
for(const field of ['question','voice','hint','check']){
  assert.equal(new Set(examples.map(e=>e[field])).size,108,field);
}
for(const school of schools){
  const courses=new Set();
  for(const [id,s] of Object.entries(skills)){
    const ex=s.examples[school], matches=standards.filter(t=>schoolOf(t)===school&&t.ids.includes(id));
    if(matches.length){
      const standard=matches.find(t=>t.code===ex.code);
      assert(standard,school+' '+id);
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
assert.equal(links,981);
assert.equal(applications,15);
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
for(const forbidden of ['자료/','지도서.pdf','활동지','활동집','수업 활동','성장 지도','worksheet_page','genre_cases','view=classroom','id="classroom"','class="classroom','<iframe','<script src=','fetch('])
  assert(!html.includes(forbidden),forbidden);
console.log('공식 원문 일치 · 세부 판단에 연결한 구절',mapped,'· 연결',links,'· 보류',pending,'· 예문',passages.length,'· 읽기 세부 기능',tasks.length,'검증 완료');
