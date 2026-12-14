const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const read=file=>readFileSync(resolve(__dirname,'../..',file),'utf8');
const html=read('index.html');
const db=JSON.parse(html.split('<script id="atlas-data" type="application/json">')[1].split('</script>')[0]);
const official=JSON.parse(read('site/curriculum/official.json'));
const source=read('site/src/standard-index.js');
assert(html.includes(source.trim()),'index.html에 최신 성취기준 색인이 없습니다.');
const index=new Function(source+'\nreturn StandardIndex;')()(db);
const codes=rows=>rows.map(k=>k.code);
const results=(scope,term)=>codes(index.find(scope,term));

for(const [school,n] of Object.entries({all:257,primary:87,middle:51,high:119})){
  assert.equal(index.sum(index.atSchool(school)),n,school);
  assert.equal(results({school}).length,n,school);
}
for(const [track,n] of Object.entries({'일반 선택':42,'진로 선택':27,'융합 선택':21})){
  const expected=results({track});
  assert.equal(expected.length,n,track);
  assert.deepEqual(results({},'고등학교 '+track),expected);
  assert.deepEqual(results({},'고2 '+track),expected);
}

for(const [school,aliases] of Object.entries({
  primary:['초','초등','초등학교'],middle:['중','중등','중학교'],high:['고','고등','고등학교']
})){
  for(const alias of aliases){
    assert.deepEqual(results({},alias),results({school}),alias);
    for(const area of official.areas){
      const q=alias+' '+area+' 영역';
      assert.deepEqual(results({},q),results({school,area}),q);
    }
  }
}
for(const [year,grade] of Object.entries({'초1':'2국','초2':'2국','초3':'4국','초4':'4국','초5':'6국','초6':'6국',
    '중1':'9국','중2':'9국','중3':'9국'})){
  for(const area of official.areas){
    const q=year+' 국어 '+area;
    assert.deepEqual(results({},q),results({grade,area}),q);
  }
}
const common=results({kind:'common'}), electives=results({kind:'elective'});
assert.equal(common.length,29);
assert.equal(electives.length,90);
assert.deepEqual([...common,...electives],results({school:'high'}));
assert.deepEqual(results({},'공통국어'),common);
assert.deepEqual(results({},'공통국어 1·2'),common);
assert.deepEqual(results({},'고1 공통'),common);
assert.deepEqual(results({},'고등학교 선택 과목'),electives);
assert.deepEqual(results({},'고3 선택'),electives);
assert.deepEqual(results({},'고등학교 일반 선택 과목 문학'),results({grade:'12문학'}));
for(const [term,grade] of [['초2','2국'],['중1','9국'],['공통국어 2','10공국2-']]){
  for(const part of ['듣기','말하기'])assert.deepEqual(results({},term+' '+part),results({grade,area:'듣기·말하기'}));
}
assert.equal(index.scopeText({kind:'common'}),'고등학교 › 공통 과목');
assert.equal(index.scopeText({kind:'elective'}),'고등학교 › 선택 과목');
for(const year of ['고1','고2','고3','고등 2학년','고등학교 3학년']){
  assert(index.isHighYear(year));
  assert.deepEqual(results({},year),results({school:'high'}),year);
  assert.deepEqual(results({},year+' 공통 과목'),common);
  assert.deepEqual(results({kind:'elective'},year),electives);
  for(const c of index.atSchool('high')){
    const q=year+' '+c.grade+(c.elective?' 과목':'');
    assert.deepEqual(results({},q),results({grade:c.prefix}),q);
    if(!c.elective)for(const area of official.areas){
      assert.deepEqual(results({},q+' '+area),results({grade:c.prefix,area}),q+' '+area);
    }
  }
}
assert.deepEqual(results({},'고1 문학'),[...results({school:'high',area:'문학'}),...results({grade:'12문학'})]);
assert.deepEqual(results({},'공통국어 읽기'),results({kind:'common',area:'읽기'}));
assert.deepEqual(results({school:'middle'},'고1'),[]);
assert.deepEqual(results({kind:'common'},'독서와 작문'),[]);
for(const query of ['초7','중4','고4','고등학교 4','고등학교 0'])assert.deepEqual(results({},query),[]);
for(const word of ['초점','중심','고려']){
  assert.deepEqual(results({},word),codes(official.standards.filter(t=>t.statement.includes(word))),word);
}

// Concatenating the 36 cells and 9 electives must reproduce the official order.
const collected=[];
for(const {prefix:grade,counts} of official.courses){
  const row=counts.flatMap((n,i)=>{
    const area=counts.length===1?'':official.areas[i];
    const cell=results({grade,area});
    assert.equal(cell.length,n,grade+' '+area);
    return cell;
  });
  assert.deepEqual(results({grade}),row,grade);
  collected.push(...row);
}
assert.deepEqual(collected,codes(official.standards));
assert.equal(new Set(collected).size,257);
assert.equal(new Set(Object.values(db.marks)).size,257);
for(const {code,statement} of official.standards){
  assert.match(db.marks[code],/^<svg\b/,code);
  for(const q of ['['+code+']',code.replaceAll('-',''),code.normalize('NFD')]){
    assert.equal(index.exactCode(q),code);
    assert.deepEqual(results({},q),[code]);
  }
  assert(results({},statement).includes(code),code);
}
for(const [q,scope] of [
  ['초5 읽기',{grade:'6국',area:'읽기'}],['초등학교 5~6학년',{grade:'6국'}],
  ['중2 매체',{grade:'9국',area:'매체'}],['중학교 듣기⋅말하기',{grade:'9국',area:'듣기·말하기'}],
  ['공통국어 1 읽기',{grade:'10공국1-',area:'읽기'}],['독서와 작문',{grade:'12독작'}],
  ['일반 선택 문학',{grade:'12문학'}],['문학과 영상',{grade:'12문영'}]
])assert.deepEqual(results({},q),results(scope),q);
assert.equal(results({area:'문학'},'문학').length,29);
assert.equal(results({grade:'12문학'},'문학').length,12);
assert.deepEqual(results({area:'읽기'},'요약'),['6국02-01','9국02-02']);
assert.deepEqual(results({},'초등 5학년 읽기 요약'),['6국02-01']);
assert.deepEqual(results({grade:'6국'},'9국0202'),[]);
assert.deepEqual(results({},'[]'),[]);
assert.equal(index.exactCode('6국02'),'');
assert.deepEqual(index.normalizeScope({school:'invalid',area:'invalid'}),index.normalizeScope({}));
assert.deepEqual(index.normalizeScope({school:'high',grade:'6국',area:'읽기',track:'일반 선택'}),
  {school:'primary',grade:'6국',area:'읽기',track:'',kind:''});
assert.deepEqual(index.normalizeScope({grade:'12문학',area:'문학'}),
  {school:'high',grade:'12문학',area:'',track:'',kind:''});
assert.deepEqual(index.normalizeScope({kind:'elective',school:'middle',area:'문학'}),
  {school:'high',grade:'',area:'',track:'',kind:'elective'});
console.log('성취기준 색인 257개 · 학년군·과목·영역별 분류와 검색 검증 완료');
