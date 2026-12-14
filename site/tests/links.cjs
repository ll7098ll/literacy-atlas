const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const atlas=JSON.parse(html.split('window.ATLAS=')[1].split(';\n')[0]);
global.window={ATLAS:atlas};
global.document={addEventListener(){}};
for(const script of ['search','ui','curriculum','thinking','evidence','content'])require('../src/'+script+'.js');
const {items,byKey}=window.atlasSearch;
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
        const {entry,standard}=window.atlasSearch.byGoal.get(id);
        assert(page.includes(`data-jump="k/${standard.code}" data-origin="${id}"`),id);
        assert(page.includes(window.UI.esc(entry.action)),id);
      }
      for(const {standard,entries} of window.atlasSearch.bySkill.get(item.id)){
        assert(page.includes('data-jump="k/'+standard.code+'"'));
        for(const m of entries)assert(page.includes(window.UI.esc(m.name)),m.name);
      }
    }
    for(const [,id] of page.matchAll(/data-jump="([^"]+)"/g)){
      assert(byKey.has(id),id);links++;keys.add(id);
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

