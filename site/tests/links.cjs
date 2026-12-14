const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const atlas=JSON.parse(html.split('window.ATLAS=')[1].split(';\n')[0]);
global.window={ATLAS:atlas};
global.document={addEventListener(){}};
global.history={state:null};
for(const script of ['search','thinking-csv','ui','curriculum','thinking','inquiry','evidence','content'])require('../src/'+script+'.js');
const {items,byKey,aligned}=window.atlasSearch;
const csv=fs.readFileSync('outputs/사고기능-성취기준.csv','utf8');
assert(window.thinkingCSV(atlas)===csv,'빌드와 브라우저의 사고 기능 연결표가 다릅니다.');
const sheet=fs.readFileSync('outputs/성취기준-수업질문.csv','utf8');
assert.equal(window.thinkingCSV.questions(atlas),sheet);
for(const k of atlas.curriculum.standards)assert(sheet.includes('"'+k.code+'"'),k.code);
const keys=new Set(), books=new Set();
let states=0,links=0;
for(const item of items){
  const count={k:1,s:3,o:5,r:4,w:6,t:3,l:4,p:4,i:5}[item.kind]||0;
  for(let n=0;n<=count;n++){
    const page=window.AtlasContent.render(item,n);
    assert(!/undefined|\[object Object\]|\bnull\b/.test(page),item.key);
    if(item.kind==='k'){
      const k=item.raw;
      for(const text of [k.statement,k.material,k.prompt,k.check,k.explanation].filter(Boolean))
        assert(page.includes(window.UI.esc(text)),k.code);
      assert(page.includes('data-class="k/'+k.code+'"'));
      assert(page.includes(atlas.books.national[0]+'#page='+k.page+'"'));
      assert(page.includes(atlas.books.activities[0]+'#page='+k.guidePage+'"'));
      for(const m of k.thinking){
        for(const field of ['phrase','name','action'])assert(page.includes(window.UI.esc(m[field])),k.code+' '+field);
        const step=m.goal?byKey.get('s/'+m.skill).raw.subgoals.indexOf(m.goal)+1:0;
        assert(page.includes(`data-jump="s/${m.skill}" data-to="${step}" data-origin="${k.code}"`),k.code);
      }
    }
    if(item.kind==='s'){
      const id=item.raw.subgoals[n-1];
      if(id){
        const goal=window.atlasSearch.byGoal.get(id);
        assert(page.includes(window.UI.esc(goal.name)),id);
        for(const {entry,standard} of goal.links){
          assert(page.includes(`data-jump="k/${standard.code}" data-origin="${id}"`),id);
          assert(page.includes(window.UI.esc(entry.action)),id);
        }
      }
      for(const {standard,entries} of window.atlasSearch.bySkill.get(item.id)){
        assert(page.includes('data-jump="k/'+standard.code+'"'));
        for(const m of entries)assert(page.includes(window.UI.esc(m.name)),m.name);
      }
    }
    for(const [,id] of page.matchAll(/data-jump="([^"]+)"/g)){
      assert(byKey.has(id),id);links++;keys.add(id);
    }
    for(const [,id] of page.matchAll(/data-align="([^"]+)"/g)){
      assert(aligned(id).length,item.key+' '+id);
    }
    for(const [,file,number] of page.matchAll(/href="([^"]+\.pdf)#page=(\d+)"/g)){
      if(file.startsWith('http'))continue;
      const b=Object.values(atlas.books).find(b=>b[0]===file);
      assert(b&&number>0&&number<=b[2],file+' page '+number);books.add(file);
    }
    states++;
  }
}
assert.equal(books.size,10);
console.log(states,'개 화면 조합, 내부 링크',links,'건, PDF',books.size,'권 검증 완료');

// Exercise the full navigation matrix, including multiple clauses of a
// single skill, a practice-only example and all 108 goal shortcuts.
const {Inquiry,UI}=window;
let lessons=0;
const coverage=new Set();
assert.equal(Object.keys(atlas.pilots).length,12);
assert.equal(Object.keys(atlas.checks).length,245);
assert(!Object.keys(atlas.pilots).some(code=>atlas.checks[code]));
function explore(input){
  const state=Inquiry.normalize(input);
  const page=Inquiry.render(state);
  assert(!/undefined|\[object Object\]|\bnull\b/.test(page),JSON.stringify(state));
  assert(page.includes(UI.esc(atlas.questions[state.skill])),state.skill);
  for(const [,key] of page.matchAll(/data-jump="([^"]+)"/g))assert(byKey.has(key),key);
  return page;
}
for(const {id,subgoals} of atlas.d.skills){
  const goals=explore({skill:id,pane:'goals'});
  for(const goal of subgoals){
    const info=window.atlasSearch.byGoal.get(goal);
    assert(goals.includes(UI.esc(info.name)) && goals.includes(info.standard.code)&&goals.includes(UI.esc(info.entry.phrase))&&goals.includes(UI.esc(info.entry.action)),goal);
  }
  const practice=explore({skill:id,pane:'practice'});
  assert(practice.includes(UI.esc(byKey.get('s/'+id).raw.material)),id);
  for(const {standard:k,entries} of aligned(id)){
    const code=k.code, parts=Inquiry.parts(k);
    coverage.add(code);
    const indices=parts.flatMap((part,i)=>part.skill===id?[i]:[]);
    if(!indices.length){
      assert(entries.every(m=>m.goal),id+' '+code);
      indices.push(-1);
    }
    for(const part of indices){
      const page=explore({skill:id,code,part});
      assert(page.includes(UI.esc(k.statement)),code);
      if(part===-1){
        assert(page.includes(UI.esc(byKey.get('s/'+id).raw.material)),id+' '+code);
      }else{
        const m=parts[part], pilot=atlas.pilots[code], check=pilot||atlas.checks[code];
        const evidence=[k.material,m.prompt||k.prompt,m.answer||m.action,check.ask,check.limit];
        if(pilot)evidence.push(pilot.say,pilot.yes,pilot.no,m.decision);
        for(const text of evidence)
          assert(text && page.includes(UI.esc(text)),code+' '+id+' '+text);
      }
      lessons++;
    }
  }
}
assert.equal(coverage.size,257);
console.log('사고 기능별 기준과 구절',lessons,'개 화면, 36개 기능의 수업 연습과 세부 목표 확인');

