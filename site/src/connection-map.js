// The map lives inside the existing reader. Mount the template only on the first
// visit and keep its styles, dialogs and event delegation local to this view.
function createConnectionMap(host, atlas, options){
'use strict';
const {navigate,updateMapRoute,go}=options;
const root=host.attachShadow({mode:'open'});
root.append(document.getElementById('connection-template').content.cloneNode(true));
const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
const shell=$('.map-shell'),db=createConnectionData(atlas);
const {examples:exemplars,layout}=atlas.connections;
const posAll=layout.functions;
const icons={
 search:'M15.5 15.5 21 21 M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 net:'M8 6.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M14 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 6l8-1M6.5 9l3.2 6.3M17.3 7.3 12.5 15',
 local:'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 12h7m6 0h7M12 2v7m0 6v7M5 5l5 5m4 4 5 5M5 19l5-5m4-4 5-5',
 filter:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.2 9a2.9 2.9 0 1 1 4.4 2.4C12.3 12.2 12 12.7 12 14m0 3h.01',
 arr:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',x:'m6 6 12 12M18 6 6 18',out:'M6 18 18 6M8 6h10v10',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',shrink:'M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 compare:'M10 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h6zm4 0h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-6z',
 s:'M12 6C8 3 5 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2zm0 0v15',
 f:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 j:'M12 2 22 12 12 22 2 12ZM8 12l3 3 5-6',
 focus:'M12 2v20M4 7l8-2 8 2M4 7l-3 8a4 4 0 0 0 6 0L4 7m16 0-3 8a4 4 0 0 0 6 0L20 7M7 22h10',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',check:'m5 12 4 4L19 6'
};
function ic(n){return `<svg class="${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`}
$$('[data-i]').forEach(el=>el.outerHTML=ic(el.dataset.i));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uniq=xs=>[...new Set(xs)], labels={s:'성취기준',f:'사고 기능',j:'세부 판단'},S=db.s,F=db.f,J={},types={},names={},keys=Object.keys;
for(const [f,v] of Object.entries(F))v.decisions.forEach(([name,body],i)=>{J[f+'.'+(i+1)]={name,body,f}});
for(const [k,t] of Object.entries({s:S,f:F,j:J}))for(const [x,o]of Object.entries(t)){types[x]=k;names[x]=o.name}
const all=keys(types),Fs=keys(F),Ss=keys(S),Js=keys(J),known=x=>Object.hasOwn(types,x);
const parent=x=>J[x]?.f||x, short=x=>names[x],grade=c=>S[c].grade+' · '+S[c].domain,school=connectionSchool;
const intro='D3.5',infoLinks=new Map();
for(const f of Fs)for(const [t,msg]of F[f].related)infoLinks.set(f+'|'+t,msg);
const outgoing=f=>F[f].related.map(a=>a[0]), incoming=f=>Fs.filter(k=>!outgoing(f).includes(k)&&infoLinks.has(k+'|'+f));
const neighbors=f=>[...outgoing(f),...incoming(f)], judgments=f=>Js.filter(j=>parent(j)===f);
const plot=$('#plot'),world=$('#world'),detail=$('#detail'),filter=$('#filter'),mobile=()=>matchMedia('(max-width:760px)').matches;
const defaults={school:'전체',example:true,context:true,codes:false,relations:true};
const prefs={...defaults};
let current=intro,mode='local',section='',page=0,navStack=[],idx=-1,view,graphCache,relationMap;

const schoolKeys=connectionLevels,schoolNames=['초등','중등','고등'];
const levelIndex=c=>schoolKeys.indexOf(school(c));
const levClass=c=>S[c]?' lev'+levelIndex(c):'';
const dot='<i class="mapDot" aria-hidden="true"></i>';
const distribution=cs=>{
 const bins=[0,0,0];
 for(const c of cs)if(S[c])bins[levelIndex(c)]++;
 return bins
};
const breadth=ns=>ns.filter(Boolean).length;
const visibleSchool=i=>prefs.school==='전체'||prefs.school===schoolKeys[i];
function schoolText(ns,allLevels=false){
 return ns.map((n,i)=>allLevels||visibleSchool(i)?schoolNames[i]+' '+n+'개':'').filter(Boolean).join(', ')
}
function countLine(ns,allLevels=false){
 return '<div class="schoolNums">'+ns.map((n,i)=>allLevels||visibleSchool(i)?`<span class="lev${i}${n?'':' none'}">${dot}${schoolNames[i]} <b>${n}</b></span>`:'').join('')+'</div>'
}
function bySchool(cs){
 const ns=distribution(cs);
 const info=prefs.school==='전체'?['연결 없음','한 학교급','두 학교급','초·중·고 공통'][breadth(ns)]:schoolNames[schoolKeys.indexOf(prefs.school)]+' 필터 적용';
 const strip=cs.length?`<div class="schoolStrip" aria-hidden="true">${ns.map((n,i)=>n?`<i class="lev${i}" style="flex:${n}"></i>`:'').join('')}</div>`:'';
 return `<div class="schoolStats"><div class="bar"><b>연결 성취기준 ${cs.length}개</b>${mode==='atlas'?`<button class="inline" data-level-list aria-label="학교급 비교">${info} ${ic('arr')}</button>`:`<small>${info}</small>`}</div>${strip}${countLine(ns)}</div>`
}
function levelLegend(cs){
 const ns=distribution(cs);
 return '<div class="levelKey">'+ns.map((n,i)=>n?`<span class="lev${i}">${schoolNames[i]} <b>${n}</b></span>`:'').join('')+'</div>'
}
// Each sector shows the presence of a school level, independent of its count.
function skillBands(ns){
 return ns.map((n,i)=>n?' has'+i:'').join('')
}

function raw(c){return S[c].parts}
function eligible(c){return prefs.school==='전체'||school(c)===prefs.school}
function allowed(p){return prefs.example||p[4]!=='example'}
const targets=connectionTargets;
function index(){
 relationMap=createConnectionIndex(S,all,eligible,allowed)
}
index();
const refs=x=>[...relationMap[x].keys()], parts=(c,x)=>relationMap[c].get(x)||[], related=(c,k)=>refs(c).filter(x=>types[x]===k);
const common=(a,b,k)=>related(a,k).filter(x=>relationMap[b].has(x));
function similar(c){
 const score=t=>common(c,t,'j').length*20+common(c,t,'f').length*3+Number(S[c].domain===S[t].domain);
 return uniq(refs(c).flatMap(refs)).filter(t=>t!==c).map(t=>[t,score(t)]).sort((a,b)=>b[1]-a[1]).map(r=>r[0])
}
const examples=(c,x)=>parts(c,x).length&&parts(c,x).every(p=>p[4]==='example');
const badge=(k,x)=>`<span class="badge ${k}${levClass(x)}">${ic(k)}${labels[k]}</span>`;
function readerLink(x,context=false){
 const label=S[x]?'교사용 해설':F[x]?'사고 기능 해설':'세부 판단 해설';
 return `<a class="book" href="#${x.replace('.','/j')}"${context?` aria-label="${x} ${label}"`:''}>${label}${ic('arr')}</a>`
}
function marked(c,ps){
 const s=S[c].statement,h=[...s].map(()=>0);
 for(const p of ps){const i=s.indexOf(p[0]);if(i<0)continue;for(let n=i;n<i+p[0].length;n++)h[n]=Math.max(h[n]||0,p[4]?1:2)}
 let prev=0,r='';for(let i=0;i<s.length;i++){
  if(prev!==h[i]){if(prev)r+='</mark>';if(h[i])r+=h[i]===2?'<mark>':'<mark class="alt">';prev=h[i]}
  r+=esc(s[i])
 }return r+(prev?'</mark>':'')
}
function tag(x,code=true){return `<button class="tag ${types[x]}${levClass(x)}" data-id="${x}">${code?x+' ':''}${esc(short(x))}</button>`}
const tags=xs=>`<div class="tags">${xs.map(t=>tag(t)).join('')}</div>`;
function quick(x,tail=''){return `<button class="quick ${types[x]}" data-id="${x}"><span class="code">${x}</span><strong>${esc(short(x))}</strong>${tail?'<small>'+tail+'</small>':''}${ic('arr')}</button>`}
function standardCard(c,x,full=true){
 const ps=parts(c,x);
 return `<button class="entry${levClass(c)}" data-id="${c}"><span class="row"><strong>${dot}${c}</strong><small>${grade(c)}</small>${ic('arr')}</span>
 ${ps.some(p=>p[4])?'<span class="soft">수업 적용 예</span>':''}<p>${marked(c,ps)}</p>
 ${full?ps.map(p=>'<p class="why">'+esc(p[2])+'</p>').join(''):''}</button>`
}
function allRefs(x){return Ss.filter(c=>raw(c).some(p=>targets(p).includes(x)))}
function empty(x){
 const has=allRefs(x).length;
 return `<div class="blank"><p>${has?'지금 필터에 맞는 성취기준이 없습니다.':'도감이 이 판단을 특정 성취기준 구절에 지정하지 않았습니다.'}</p>${has?'<button class="inline" data-reset>필터 초기화</button>':tag(parent(x))}</div>`
}
function defaultSection(x){return ({j:'standards',f:'functions',s:'clauses'})[types[x]]}
function tabs(arr){return '<div class="tabs">'+arr.map(([value,caption,count])=>`<button data-section="${value}" class="${section===value?'on':''}" aria-pressed="${section===value}">${caption}<span>${count}</span></button>`).join('')+'</div>'}
function linksPanel(f){
 const show=(a,b)=>`<div class="cell"><button class="inline" data-id="${a===f?b:a}">${a===f?b:a} ${names[a===f?b:a]} ${ic('arr')}</button><p class="why">${esc(infoLinks.get(a+'|'+b))}</p></div>`;
 const out=outgoing(f),back=incoming(f);
 let s=`<h3 class="label">이 해설에서 소개한 기능 · ${out.length}</h3><div class="items">${out.map(t=>show(f,t)).join('')}</div>`;
 if(back.length)s+=`<hr><h3 class="label">백링크 · 다른 해설에서만 연결한 기능 ${back.length}개</h3><div class="items">${back.map(t=>show(t,f)).join('')}</div>`;
 const co=Fs.filter(t=>t!==f).map(t=>[t,refs(f).filter(c=>relationMap[t].has(c))]).filter(a=>a[1].length).sort((a,b)=>b[1].length-a[1].length);
 if(co.length)s+=`<hr><h3 class="label">같은 성취기준에 함께 나온 기능</h3><p class="caption">두 기능이 함께 지정된 기준 수입니다. 위 해설과 별도로 집계했습니다.</p><div class="items">${co.map(([t,cs])=>`<details class="cell"><summary style="cursor:pointer;font-size:14px">${names[t]} · ${cs.length}개</summary>${tags([t,...cs])}</details>`).join('')}</div>`;
 return s
}
function renderDetails(){
 if(mode==='atlas'&&!current){
  detail.innerHTML='';$('#actions').innerHTML='';$('#actions').hidden=true;
  document.title='전체 지도 · 성취기준과 사고 기능 | 문해력 도감';return
 }
 const x=current,k=types[x],v=(S[x]||F[x]||J[x]),rs=refs(x);
 let h=`<div class="bar"><div class="meta ${k}${levClass(x)}">${badge(k,x)}<span class="code">${x}</span></div>${readerLink(x)}</div><h1 tabindex="-1">${esc(v.name)}</h1>`;
 let foot='',pair=(a,b,cap)=>`<button class="cmp" data-pair="${a}|${b}">${ic('compare')}${cap}</button>`;
 if(k==='j'){
  const f=v.f,js=judgments(f).filter(t=>t!==x);
  h+=`<button class="go f" data-id="${f}">${ic('f')}${names[f]}${ic('arr')}</button><p class="descr">${x===intro?'면담에서는 답변 중 더 물을 대목을, 요약에서는 글에 남길 정보를 고릅니다. 무엇을 하려는지에 따라 중요한 내용이 달라집니다.':esc(v.body)}</p>`;
  h+=tabs([['standards','연결 성취기준',rs.length],['siblings','같은 기능의 판단',js.length]]);
  if(section==='standards')h+=rs.length?`<div class="items">${rs.map(c=>standardCard(c,x)).join('')}</div>`:empty(x);
  else h+=`<div class="items">${js.map(t=>quick(t,refs(t).length+'개')).join('')}</div>`;
  if(x===intro&&section==='standards')h+=`<details class="readmore"><summary>도감의 판단 예시 읽기</summary><p>${esc(v.body)}</p></details>`;
  if(rs.length>=2)foot=pair(rs[0],rs[1],rs.length===2?'두 성취기준 비교하기':'연결 성취기준 비교하기');
  else foot=`<button class="cmp plain" data-id="${f}">${ic('net')}${names[f]}의 연결 보기</button>`;
 }else if(k==='f'){
  const js=judgments(x);
  h+=`<p class="context">${db.cat[x[0]]} · ${esc(v.title)}</p><p class="descr">${esc(v.definition)}</p>`;
  h+=bySchool(rs);
  h+=`<button class="flowLaunch" data-flow="${x}">${ic('f')}학교급별 심화 보기 ${ic('arr')}</button>`;
  h+=tabs([['functions','관련 기능',neighbors(x).length],['decisions','세부 판단',js.length],['standards','성취기준',rs.length]]);
  if(section==='functions')h+=linksPanel(x);
  else if(section==='decisions')h+=`<div class="items">${js.map(t=>quick(t,refs(t).length+'개')).join('')}</div>`;
  else h+=rs.length?`<div class="items">${rs.map(c=>standardCard(c,x,false)).join('')}</div>`:empty(x);
  if(mode==='global')foot=`<button class="cmp" data-mode="local">${ic('local')}이 기능 주변 보기</button>`;
  else if(section==='standards'&&rs.length>1)foot=pair(rs[0],rs[1],'연결 성취기준 비교하기');
 }else{
  const sim=similar(x);
  h+=`<p class="context">${levelIndex(x)===2?'고등 · ':''}${grade(x)}　·　교육과정 PDF ${v.page}쪽</p><p class="statement">${esc(v.statement)}</p>`;
  h+=`<button class="flowLaunch peerLink" data-peers="${x}">${ic('s')}같은 사고 기능의 기준 보기${ic('arr')}</button>`;
  h+=tabs([['clauses','구절 풀이',v.parts.length],['related','관련 성취기준',sim.length]]);
  if(section==='clauses'){
   if(!rs.length)h+=`<div class="note warn">${!v.parts.some(p=>p[1])?'관심과 흥미를 다루는 기준이라 사고 기능을 지정하지 않았습니다.':'이 기준의 연결은 모두 수업 적용 예입니다. 필터를 바꾸면 다시 볼 수 있습니다.'}</div>`;
   h+='<div class="items">'+v.parts.map(p=>`<div class="cell"><h3>“${esc(p[0])}”</h3><p class="why">${esc(p[2])}</p>${p[4]?'<span class="soft">수업 적용 예</span>':''}${allowed(p)?tags(targets(p)):''}${!p[1]?'<p class="caption">기능 미지정</p>':!p[3].length?'<p class="caption">세부 판단 미지정</p>':''}</div>`).join('')+'</div>';
   h+=`<hr><h3 class="label">학생의 반응에서 살필 점</h3><p class="why">${esc(v.review.evidence)}</p><p class="why">${esc(v.review.caution)}</p>`;
  }else{
   h+=sim.length?'<p class="note">공통 판단이 많은 기준부터 표시합니다.</p>':'<p class="blank">같은 기능을 지정한 다른 기준이 이 범위에 없습니다.</p>';
   h+=sim.map(t=>`<div class="linkbox"><button class="entry${levClass(t)}" data-id="${t}"><span class="row"><strong>${dot}${t}</strong><small>${grade(t)}</small>${ic('arr')}</span><h3>${esc(names[t])}</h3><p class="why">공통 기능 ${common(x,t,'f').join(', ')} · 공통 판단 ${common(x,t,'j').length}개</p></button><button class="inline cmpLink" data-pair="${x}|${t}">${ic('compare')}이 기준과 비교</button></div>`).join('');
  }
  foot=pair(x,sim[0]||Ss.find(t=>t!==x),'다른 성취기준과 비교하기');
 }
 if(mode==='atlas'){
  h=`<button class="mapReturn" data-clear>${ic('back')}전체 지도 보기</button>`+h;
  foot=`<button class="cmp" data-mode="local">${ic('local')}주변 연결 보기</button>`+(S[x]?pair(x,similar(x)[0]||Ss.find(t=>t!==x),'기준 비교').replace('class="cmp"','class="cmp plain"'):'')
 }
 detail.classList.toggle('introView',x===intro);detail.innerHTML=h;detail.scrollTop=0;
 $('#actions').innerHTML=foot;$('#actions').hidden=!foot;
 document.title=names[x]+' · 연결 지도 | 문해력 도감';
}


const courseNames=['초등학교','중학교','고등학교'];
const smallFlow=()=>matchMedia('(max-width:830px)').matches;
const flowGrid=$('#flowGrid'),flowPane=$('#flow'),flowEvidence=$('#flowEvidence');
let flowData;
function schoolJourney(id,picked=[]){
 // A school filter belongs to the map. The comparison spans all schools.
 const groups=[[],[],[]],totals=[0,0,0];
 for(const c of Ss){
  const i=levelIndex(c);
  if(raw(c).some(p=>p[1]===id))totals[i]++;
  if(relationMap[c].has(id))groups[i].push(c)
 }
 return groups.map((cs,i)=>{
  cs.sort((a,b)=>parseInt(a)-parseInt(b)||Ss.indexOf(a)-Ss.indexOf(b));
  const example=exemplars[id][i];
  const main=example&&cs.includes(example[0])?example[0]:cs[0];
  return {i,id,cs,main,total:totals[i],chosen:cs.includes(picked?.[i])?picked[i]:main}
 })
}
function focusParts(stage){
 return stage.chosen?parts(stage.chosen,stage.id):[]
}
function choiceJs(stage){
 return uniq(focusParts(stage).flatMap(p=>p[3].map(n=>stage.id+'.'+n)))
}
function sharedJs(stages){
 const js=stages.filter(s=>s.chosen).map(choiceJs);
 return js.length<2?[]:js[0].filter(j=>js.every(xs=>xs.includes(j)))
}
function journeyQuote(stage){
 const {i,id,chosen:c,total}=stage;
 if(!c)return total?`<strong>수업 적용 예에만 연결됩니다</strong><p>지금은 수업 적용 예를 제외했습니다.</p><button class="inline" data-with-example>수업 적용 예 포함하기</button>`:`<strong>연결된 성취기준이 없습니다</strong><p>도감에서 이 학교급에 ‘${esc(names[id])}’ 기능을 연결한 기준이 없습니다.</p>`;
 const ps=focusParts(stage),example=exemplars[id][i];
 const title=example&&example[0]===c?example[1]:names[c];
 const explanations=example&&example[0]===c&&example[2]?example[2]:ps.map(p=>p[2]).join(' ');
 const task=ps.some(p=>p[4]==='example')?'<span class="soft">수업 적용 예</span>':'';
 const level=grade(c).replace(/^초등 /,'').replace(/^중학교 · /,'');
 return `<div class="flowWork"><h3>${esc(title)}</h3><p>${task}${esc(explanations)}</p></div>
 <button class="flowQuote" data-evidence="${c}" title="이 기준의 구절 풀이와 세부 판단 보기" aria-label="${c} · ${esc(S[c].statement)} · 구절 풀이 보기">
  <span class="row"><span class="code">${c}</span><small>${esc(level)}</small>${ic('arr')}</span>
  <span>${marked(c,ps)}</span>
 </button>`
}
function journeyRow(s,c){
 const active=c===s.chosen;
 return `<button class="flowRow" data-pick="${c}" aria-pressed="${active}" aria-label="${s.main===c?'대표 기준 ':''}${c} ${esc(names[c])}"><span class="code">${c}</span><span>${esc(names[c])}</span><span class="tail">${s.main===c?'<span class="pickMark">대표</span>':''}${active?ic('check'):''}</span></button>`
}
function journeyStage(s){
 const {i,cs}=s,has=!!cs.length;
 return `<section class="flowStage lev${i}${has?'':' missing'}" data-course="${i}" aria-labelledby="course${i}" style="--col:${i+1};--next:${i===0?'var(--mi)':'var(--hi)'}">
  <h2 id="course${i}" class="flowStep" tabindex="-1">${dot}<strong>${courseNames[i]}</strong><span class="qty">${cs.length}개</span>${i<2?'<i class="flowLink" aria-hidden="true"></i>':''}</h2>
  <div class="flowFocus${has?'':' empty'}" aria-live="polite">${journeyQuote(s)}</div>
  ${has?`<details class="flowRefs" ${smallFlow()?'':'open'}>
   <summary>연결 성취기준 <b>${cs.length}</b><small>${i===0?'학년군순':i===1?'영역순':'과목순'}</small>${ic('arr')}</summary>
   <div class="flowList">${cs.map(c=>journeyRow(s,c)).join('')}</div></details>`:''}
 </section>`
}
function comparisonLine(stages){
 const active=stages.filter(s=>s.chosen),shared=sharedJs(stages);
 const common=shared.length?`<strong>함께 쓰는 판단</strong>　${esc(names[shared[0]])}${shared.length>1?' 외 '+(shared.length-1)+'개':''}`:'';
 let line=common||'아래에서 기준을 바꿔 학교급별로 어떤 판단을 하는지 비교해 보세요.';
 if(active.length<2)line=active.length?'이 기능은 현재 한 학교급의 성취기준에만 연결됩니다.':'현재 표시할 연결 성취기준이 없습니다.';
 else if(!shared.length)line='선택한 기준은 같은 사고 기능을 쓰지만 모두에 공통된 세부 판단은 없습니다.';
 const hasChoices=active.some(s=>s.chosen!==s.main);
 return `${ic('j')}<p>${line}</p>
 <button class="inline" data-restore-flow ${hasChoices?'':'disabled'}>${ic('reset')}대표 기준으로</button>
 ${active.some(s=>choiceJs(s).length)?`<button class="inline" data-check-flow>${active.length===1?'세부 판단 보기':'세부 판단 비교'}${ic('arr')}</button>`:''}`
}
function flowOverview(rows){
 return rows.map(({id,i,chosen:c})=>{
  const ex=exemplars[id][i];
  const title=!c?'연결된 기준 없음':ex&&ex[0]===c?ex[1]:names[c];
  return `<button data-jump="${i}" class="lev${i}${c?'':' emptyJump'}"><span class="levName">${dot}${schoolNames[i]}</span><span>${esc(title)}</span>${ic('arr')}</button>`
 }).join('')
}
function renderFlow(){
 const id=current,entry=navStack[idx];
 $('#leaveFlow').innerHTML=ic('back')+(navStack.slice(0,idx).findLast(r=>r.m!=='flow')?.m==='peers'?'이전 기준으로':'지도로 돌아가기');
 const rows=flowData=schoolJourney(id,entry?.picked);
 const counts=rows.map(s=>s.cs.length),n=counts.reduce((a,b)=>a+b,0);
 const ops=Fs.map(t=>`<option value="${t}" ${id===t?'selected':''}>${t}　${esc(names[t])}</option>`).join('');
 $('#flowOverview').innerHTML=flowOverview(rows);
 $('#flowTitle').setAttribute('aria-label',id+' '+names[id]);
 $('#flowTitle').innerHTML=`<label title="다른 사고 기능 선택"><i class="schoolRing${skillBands(counts)}" aria-hidden="true"></i><span class="code">${id}</span>${esc(names[id])}${ic('arr')}<select id="flowSelect" aria-label="다른 사고 기능 선택">${ops}</select></label>`;
 $('#flowSub').innerHTML=`${breadth(counts)>1?'학교급별 심화 예시':'학교급별 연결'}　·　성취기준 <b>${n}개</b>${!prefs.example?'　<em>수업 적용 예 제외</em>':''}`;
 flowGrid.innerHTML=rows.map(journeyStage).join('')+`<div class="flowCompare">${comparisonLine(rows)}</div>`;
 $('#flowNote').textContent=(prefs.school!=='전체'?'지도에서 선택한 학교급과 관계없이 초·중·고를 함께 보여 줍니다. ':'')+'도감 풀이를 바탕으로 대표 기준을 골라 비교한 예시입니다. 학교급은 공식적인 난도나 선수 학습 순서를 뜻하지 않습니다. 원문을 누르면 전체 풀이가 열립니다.';
 document.title=names[id]+' · 학교급별 성취기준 | 문해력 도감';
 flowPane.scrollTop=0;window.scrollTo({top:0,behavior:'instant'});
 $('#flowTitle').focus({preventScroll:true});
 fitFlow();alignPicks();
}
const peerPane=$('#peers'),peerGrid=$('#peerGrid'),peerCompare=$('#peerCompare');
const peerParts=(code,skills)=>raw(code).filter(p=>allowed(p)&&skills.includes(p[1]));
const peerSkill=(id,example)=>`<span class="peerF">${ic('f')}${esc(names[id])}${example?'<em>· 적용 예</em>':''}</span>`;
const peerMeta=c=>grade(c).replace(/^초등 /,'').replace(/^중학교 · /,'');
function peerCard(source,{code:c,shared},focus){
 const active=focus?[focus]:shared;
 const badges=active.map(id=>peerSkill(id,examples(c,id)||examples(source,id))).join('');
 return `<button class="peerCard" data-peer-compare="${c}" aria-haspopup="dialog">
 <span class="peerCardHead"><span class="code">${c}</span><strong>${esc(names[c])}</strong>${ic('arr')}</span>
 <span class="peerClause">${marked(c,peerParts(c,active))}</span>
 <span class="peerFoot">${badges}${focus&&shared.length>1?'<span class="peerF">외 '+(shared.length-1)+'개</span>':''}<small>${esc(peerMeta(c))}</small></span>
 </button>`
}
function peerColumn(m,rows,i,expanded){
 const count=rows.length,more=count>3;
 return `<section class="peerColumn lev${i}${expanded?' expanded':''}" aria-labelledby="peerSchool${i}" style="--i:${i};--next:${i===0?'var(--mi)':'var(--hi)'}">
  <h2 class="flowStep" id="peerSchool${i}" tabindex="-1">${dot}<strong>${courseNames[i]}</strong><span class="qty">${count}개</span>${i<2?'<i class="flowLink" aria-hidden="true"></i>':''}</h2>
  ${count?`<div class="peerResults" tabindex="0" role="group" aria-label="${courseNames[i]} 연결 기준">
   ${rows.map(r=>peerCard(m.code,r,m.focus)).join('')}
   ${more?`<button class="peerMore" data-peer-more="${i}" aria-expanded="${!!expanded}">${expanded?'접기':'나머지 '+(count-3)+'개 펼치기'}${ic('arr')}</button>`:''}
  </div>`:`<div class="peerMissing"><strong>다른 기준이 없습니다</strong>${courseNames[i]}에는 ${m.focus?'‘'+esc(names[m.focus])+'’ 기능을':'같은 사고 기능을'} 공유하는 다른 기준이 없습니다.</div>`}
 </section>`
}
function peerSource(m){
 const {code:c,focus,skills,counts,total}=m;
 const selected=focus?[focus]:skills;
 const chip=(id,title,n)=>`<button class="peerChip" data-peer-filter="${id||'all'}" aria-pressed="${id===focus||skills.length===1}">${id?`<small>${id}</small>`:''}${esc(title)}<b>${n}</b></button>`;
 const label=skills.length>1?'사고 기능별로 보기':'연결된 사고 기능';
 const filters=skills.length?`<div class="peerChips" role="group" aria-label="${label}">
  <span class="filterName">${ic('f')}${label}</span>
  ${skills.length>1?chip('','전체',total):''}
  ${skills.map(id=>chip(id,names[id],counts[id])).join('')}
  ${selected.length===1?`<button class="inline" data-flow="${selected[0]}">${esc(names[selected[0]])} 심화 보기${ic('arr')}</button>`:''}
 </div>`:'';
 return `<section class="peerOrigin lev${levelIndex(c)}" aria-label="선택한 성취기준">
 <div class="peerMeta"><span class="peerCode code">${dot}${c}</span><strong>${esc(names[c])}</strong><small>${esc(grade(c))}</small>
 <button class="inline" data-search="s">${ic('search')}다른 기준 찾기</button>${readerLink(c)}</div>
 <p>${marked(c,peerParts(c,selected))}</p>
 </section>${filters}`
}
function peerEmpty(m){
 const assigned=raw(m.code).some(p=>p[1]);
 const excluded=assigned&&!prefs.example&&raw(m.code).some(p=>p[1]&&p[4]==='example');
 const title=!assigned?'사고 기능을 지정하지 않은 기준입니다':excluded?'수업 적용 예를 제외하면 연결된 기준이 없습니다':'같은 사고 기능을 공유하는 다른 기준이 없습니다';
 const desc=!assigned?'듣기와 말하기에 대한 관심과 흥미를 다루는 기준입니다. 연결망과 해설에서 구절별 풀이를 읽을 수 있습니다.':excluded?'수업 적용 예를 포함하면 연결된 사고 기능과 다른 기준을 볼 수 있습니다.':'도감에서 이 기능을 다른 기준에 연결하지 않았습니다.';
 return `<div class="peerBlank"><h2>${title}</h2><p>${desc}</p>${excluded?'<button class="tool" data-peer-examples>수업 적용 예 포함하기</button>':`<button class="tool" data-standard-map="${m.code}">${ic('s')}구절 풀이 보기</button>`}</div>`
}
function renderPeers(refocus=false){
 const entry=navStack[idx],m=peersFor(current,entry.skill,S,relationMap);
 entry.skill=m.focus;
 const prev=navStack[idx-1];
 $('#peerBack').innerHTML=ic('back')+(prev?.m==='peers'?'이전 기준으로':prev?.m==='flow'?'심화 보기로':'지도로 돌아가기');
 $('#peerSource').innerHTML=peerSource(m);
 const info=m.skills.length>1&&!m.focus?'여러 기능을 공유하는 기준은 한 번만 셉니다.':'학년군·과목 순으로 정리했습니다.';
 $('#peerInfo').innerHTML=`<strong>다른 성취기준 ${m.shown}개</strong>${m.shown?`<span>${info}</span>`:''}
 ${prefs.school==='전체'?'':'<span>모든 학교급을 함께 표시합니다.</span>'}
 ${prefs.example||!m.skills.length?'':'<button class="inline" data-peer-examples>수업 적용 예 포함하기</button>'}
 ${m.shown?`<span class="explain">${ic('compare')}기준을 누르면 두 원문과 풀이를 비교합니다.</span>`:''}`;
 $('#peerJumps').innerHTML=m.skills.length?m.sizes.map((n,i)=>`<button class="peerJump lev${i}" data-peer-jump="${i}">${dot}${schoolNames[i]} ${n}${ic('arr')}</button>`).join(''):'';
 peerGrid.innerHTML=m.skills.length?m.groups.map((rows,i)=>peerColumn(m,rows,i,entry.expanded?.[i])).join(''):peerEmpty(m);
 document.title=current+' '+names[current]+' · 같은 사고 기능 | 문해력 도감';
 if(!refocus){
  $('#peerTitle').focus({preventScroll:true});
  peerPane.scrollTop=entry.paneTop||0;
  window.scrollTo({top:smallFlow()?entry.top||0:0,behavior:'instant'});
  peerGrid.querySelectorAll('.peerResults').forEach((el,i)=>el.scrollTop=entry.offsets?.[i]||0)
 }else{
  const btn=peerPane.querySelector('[data-peer-filter="'+(m.focus||'all')+'"]')||peerPane.querySelector('.peerChip');
  btn?.focus({preventScroll:true})
 }
}
function rememberPeers(){
 if(mode!=='peers'||!shell.isConnected||!navStack[idx])return;
 const entry=navStack[idx];
 entry.top=window.scrollY;entry.paneTop=peerPane.scrollTop;
 entry.offsets=Array.from(peerGrid.querySelectorAll('.peerResults'),el=>el.scrollTop)
}
function openPeers(c){
 if(!S[c])return;
 if(mode==='peers'&&current===c){closeModal();renderPeers();return}
 moveTo(c,'peers')
}
function exitPeers(){
 if(idx>0)recall(idx-1);else moveTo('','atlas')
}
function comparePeers(other,skill){
 const source=current,shared=common(source,other,'f');
 if(!shared.length)return;
 const selected=shared.includes(skill)?skill:shared[0];
 const overlap=common(source,other,'j').filter(j=>parent(j)===selected);
 const getJudgments=c=>related(c,'j').filter(j=>parent(j)===selected);
 const header=(c,cap)=>`<div class="peerPair lev${levelIndex(c)}">
  <div class="peerPairTitle"><strong>${cap} · ${c}</strong>${esc(grade(c))}${readerLink(c,true)}</div>
  <h3>${esc(names[c])}</h3><p>${marked(c,parts(c,selected))}</p></div>`;
 const explain=c=>`<div class="peerPair lev${levelIndex(c)}">
  <div class="peerPairTitle"><strong>${c}</strong>${esc(names[selected])}</div>
  ${parts(c,selected).map(p=>`<p class="peerPhrase">${p[4]==='example'?'수업 적용 예 · ':''}“${esc(p[0])}”</p><p>${esc(p[2])}</p>`).join('')}
  <div class="judgments">${getJudgments(c).map(j=>`<span class="${overlap.includes(j)?'both':''}">${overlap.includes(j)?'공통 · ':''}${esc(names[j])}</span>`).join('')}</div>
 </div>`;
 const buttons=shared.map(id=>`<button class="peerChip" data-peer-path="${id}" data-other="${other}" aria-pressed="${id===selected}"><small>${id}</small>${esc(names[id])}</button>`).join('');
 $('#peerCompareBody').innerHTML=`<div class="peerPairGrid">${header(source,'선택')+header(other,'비교')}</div>
  <div class="peerPaths" role="group" aria-label="공통 사고 기능">${buttons}
   <button class="inline" data-flow="${selected}">학교급별 심화 보기${ic('arr')}</button></div>
  <div class="peerPairGrid">${explain(source)+explain(other)}</div>
  ${overlap.length?`<p class="peerCompareNote">공통 세부 판단　${overlap.map(id=>esc(names[id])).join(' · ')}</p>`:''}
  <div class="peerExtras"><button class="inline" data-standard-map="${other}">${ic('net')}${other} 연결망과 해설</button>
   <button class="cmp" data-peers="${other}">${other}에서 이어 보기${ic('arr')}</button></div>`;
 if(!peerCompare.open){peerCompare.showModal();peerCompare.scrollTop=0}
 else peerCompare.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}

function alignPicks(){
 for(const box of flowGrid.querySelectorAll('.flowList')){
  const selected=box.querySelector('[aria-pressed="true"]');
  if(!selected)continue;
  const y=selected.getBoundingClientRect().top-box.getBoundingClientRect().top;
  if(y<0||y+selected.offsetHeight>box.clientHeight)box.scrollTop+=y-(box.clientHeight-selected.offsetHeight)/2
 }
}
function fitFlow(){
 if(!shell.isConnected||mode!=='flow'||smallFlow())return;
 const list=flowGrid.querySelector('.flowList');if(!list)return;
 const y=list.getBoundingClientRect().top+flowPane.scrollTop;
 flowGrid.style.setProperty('--listTop',Math.round(y)+'px');
}

// The network is laid out once from the 540 standard–skill pairs and 74 skill pairs.
// Reuse its positions while filtering, so a familiar topic stays in the same place.
const mapText=$('#mapText'),peek=$('#mapPeek');
let pendingLabels=0;
const widthCache=new Map();
function mapCoords(g){
 const w=plot.clientWidth,h=plot.clientHeight,touch=mobile();
 const t=touch?77:92, b=touch?87:85, pad=Math.min(62,Math.max(19,w*.049));
 const ww=Math.max(110,w-pad*2),hh=Math.max(115,h-t-b);
 const flip=hh>ww*1.25,ratio=flip?hh/ww:ww/hh;
 const aspect=ratio>1.59?0:1;
 const unit=Math.min(1.27,Math.max(.52,Math.sqrt(ww*hh/603000)));
 view={zoom:1,fit:1,w,h,tx:0,ty:0,BW:w,BH:h};
 for(const n of g.nodes.values())n.near=new Set();
 for(const e of g.edges.values()){
  g.nodes.get(e.a).near.add(e.b);g.nodes.get(e.b).near.add(e.a)
 }
 for(const n of g.nodes.values()){
  const row=layout.points[n.id][aspect],deg=n.near.size;
  let x=flip?row[1]:row[0],y=flip?row[0]:row[1];
  if(n.id==='2국01-05'){x=flip?.945:.035;y=flip?.032:.94}
  n.x=pad+ww*x;n.y=t+hh*y;
  n.d=n.k==='f'?Math.max(10,(15+2.15*Math.sqrt(deg))*unit):Math.max(5.3,(8.6+Math.min(4,deg)*1.2)*unit);
  n.degree=deg
 }
}
function massNode(n){
 const {id,k,x,y,d,degree}=n;
 const ns=k==='f'?distribution(n.near):null;
 const kind=ns?skillBands(ns):levClass(id);
 const hint=ns?schoolText(ns):schoolNames[levelIndex(id)];
 return `<button class="node mass ${k}${kind}${degree?'':' isolated'}${id===current?' current':''}" data-node="${id}" aria-label="${labels[k]} ${id} ${esc(names[id])}, ${hint}" aria-pressed="${id===current}" style="left:${x}px;top:${y-d/2}px;--d:${d}px"><span class="orb"></span></button>`
}
function mapLink(e,i,g){
 const a=g.nodes.get(e.a),b=g.nodes.get(e.b),rel=e.kind==='relation',ex=e.kind==='example';
 e.bend=0;
 const d=lineD(a,b);
 return `<path class="hit" data-hit="${i}" d="${d}"/><path data-line="${i}" class="${rel?'rel':'align'+levClass(S[e.a]?e.a:e.b)}" stroke="${rel?'#9078c1':'var(--solid)'}" opacity="${rel?.55:.24}" stroke-width="${rel?1.12:.98}" ${rel||ex?'stroke-dasharray="3 3"':''} d="${d}"/>`
}
function setupMap(g){
 g.list=[...g.nodes.values()];g.lines=[...g.edges.values()];
 g.list.forEach((n,i)=>n.el=g.buttons[i]);
 g.lines.forEach((e,i)=>e.el=g.paths[i]);
 const count=g.nodes.size-Fs.length,rel=g.lines.filter(e=>e.kind==='relation').length;
 $('#legend').innerHTML=`<span class="total">성취기준 <b>${count}</b></span>${levelLegend(g.nodes.keys())}<span class="f">사고 기능 <b>36</b></span><div class="edgeKey"><span class="nline">기준과 기능 <b>${g.edges.size-rel}</b></span>${rel?'<span class="nline relation">기능 간 <b>'+rel+'</b></span>':''}</div>`;
 $('#plot').setAttribute('aria-label',`성취기준 ${count}개와 사고 기능 36개, 전체 연결 ${g.edges.size}개. 성취기준을 선택하면 같은 사고 기능을 쓰는 다른 기준이, 사고 기능을 선택하면 학교급별 심화 예시가 펼쳐집니다. 선을 누르면 연결 근거를 볼 수 있습니다.`);
 g.spot=null;g.hover=null;
 mapLight(null)
}
function mapLight(id){
 const g=graphCache;
 if(!g?.list)return;
 const focus=g.nodes.get(id)||g.nodes.get(current),spot=focus?.id;
 g.hover=id;
 peek.hidden=true;
 if(g.spot!==spot){
  g.spot=spot;
  for(const n of g.list){
   const isFocus=n.id===spot,connected=focus?.near.has(n.id);
   n.el.classList.toggle('core',isFocus);
   n.el.classList.toggle('selected',!!connected);
   n.el.classList.toggle('off',!!spot&&!connected&&!isFocus)
  }
  for(const e of g.lines){
   const lit=!!spot&&(e.a===spot||e.b===spot);
   e.el.classList.toggle('lit',lit);
   e.el.classList.toggle('dim',!!spot&&!lit)
  }
  queueLabels()
 }
 if(id&&focus&&popup.hidden&&!drag){
  const f=F[id],numF=[...focus.near].filter(t=>F[t]).length;
  const summary=f?'성취기준 '+(focus.degree-numF)+'개 · 관련 기능 '+numF+'개':focus.degree?'연결 기능 '+focus.degree+'개 · '+[...focus.near].map(t=>names[t]).join(', '):'현재 표시된 기능 연결이 없습니다.';
  const others=f?null:peersFor(id,'',S,relationMap);
  const next=f?countLine(distribution(focus.near)):others?.shown?`<p class="peerTip">같은 기능을 공유하는 다른 기준 ${others.shown}개</p>${countLine(others.sizes,true)}`:'';
  peek.innerHTML=`<small class="${levClass(id)}">${f?'':dot}${id}　·　${f?db.cat[id[0]]:(levelIndex(id)===2?'고등 · ':'')+grade(id)}</small><b>${esc(names[id])}</b><p>${esc(summary)}</p>${next}`;
  peek.hidden=false;
  const x=focus.x*view.zoom+view.tx,y=focus.y*view.zoom+view.ty,dy=focus.d*.7+11;
  peek.style.left=Math.max(7,Math.min(view.w-peek.offsetWidth-8,x-peek.offsetWidth/2))+'px';
  peek.style.top=Math.min(view.h-peek.offsetHeight-6,Math.max(5,y-peek.offsetHeight-dy<58?y+dy:y-peek.offsetHeight-dy))+'px'
 }
}
function queueLabels(){
 if(pendingLabels)return;
 pendingLabels=requestAnimationFrame(()=>{pendingLabels=0;if(mode==='atlas')labelMap()})
}
function labelMap(){
 const g=graphCache,z=view.zoom,w=view.w,h=view.h;
 const spot=g.nodes.get(g.spot),compact=w<630,small=w<460;
 const fs=small?11:compact?11.5:w<1000?12:13.3,ss=small?10.5:11.5;
 mapText.style.setProperty('--fz',fs+'px');mapText.style.setProperty('--sz',ss+'px');
 const placed=[],queue=[];
 const top=mobile()?56:74,btm=h-(mobile()?57:65);
 const widthOf=(word,size)=>{const key=word+'|'+size;
  if(!widthCache.has(key)){
   const px=Array.from(word).reduce((n,c)=>n+(/[\uac00-\ud7af]/.test(c)?.97:c===' '?.29:.59),0);
   widthCache.set(key,Math.ceil(px*size)+8)
  }
  return widthCache.get(key)
 };
 for(const n of g.list){
  const x=n.x*z+view.tx,y=n.y*z+view.ty,root=n.id===spot?.id,near=spot?.near.has(n.id);
  if(x<0||x>w||y<0||y>h)continue;
  const radius=n.d*Math.pow(z,.34)/2+(n.k==='f'?2.45:0)+(root?4:0);
  if(!spot||root||near)placed.push([x-radius,y-radius,x+radius,y+radius]);
  const skill=n.k==='f';
  if(spot&&!root&&!near)continue;
  if(!skill&&!root&&!near&&n.degree>0&&!prefs.codes&&z<1.45)continue;
  const label=skill?names[n.id]:n.id==='2국01-05'&&w>560?n.id+' · 기능 미지정':n.id;
  const score=(root?10000:near?2000:0)+(skill?500:0)+(n.degree===0?80:n.degree);
  queue.push({n,x,y,root,near,radius,skill,label,score})
 }
 let out='';
 queue.sort((a,b)=>b.score-a.score);
 for(const {n,x,y,root,near,radius:r,skill,label} of queue){
  const ww=widthOf(label,skill?fs:ss),hh=(skill?fs:ss)*1.3+3;
  const a=ww/2,b=hh/2,dx=r+a+1.25,dy=r+b+1.25;
  const options=[[0,dy],[0,-dy],[dx,0],[-dx,0]];
  if(skill||root||near)for(const side of [1,-1])for(const dir of [1,-1]){
   options.push([side*a*.48,dir*dy],[side*dx,dir*b*.72],[side*dx,dir*dy])
  }
  let choice;
  for(const [mx,my] of options){
   const left=x+mx-a,right=x+mx+a,up=y+my-b,bottom=y+my+b;
   if(left<3||right>w-3||up<top||bottom>btm)continue;
   if(placed.some(box=>box[2]+1>left&&box[0]-1<right&&box[3]+1>up&&box[1]-1<bottom))continue;
   choice=[x+mx,y+my];placed.push([left,up,right,bottom]);break
  }
  if(!choice&&root){
   const cx=Math.max(a+3,Math.min(w-a-3,x)),cy=y+dy+b>btm?y-dy:y+dy;
   choice=[cx,cy];placed.push([cx-a,cy-b,cx+a,cy+b])
  }
  if(!choice)continue;
  const cl=spot?' strong':'';
  out+=`<span class="mapname ${n.k}${levClass(n.id)}${cl}${!n.degree?' isolated':''}" style="left:${choice[0]}px;top:${choice[1]}px">${esc(label)}</span>`
 }
 mapText.innerHTML=out
}

function graph(){
 const x=current,k=types[x],co=prefs.context;
 const nodes=new Map(),edges=new Map();
 const add=(id,level=1)=>{if(!nodes.has(id))nodes.set(id,{id,level,k:types[id]})};
 function edge(a,b,kind){
  if(a===b||!nodes.has(a)||!nodes.has(b))return;
  if(!co&&mode==='local'&&section!=='siblings'&&section!=='related'&&a!==x&&b!==x)return;
  const key=[a,b].sort().join('|');
  if(!edges.has(key))edges.set(key,{a,b,kind,main:a===x||b===x})
 }
 const small=plot.clientWidth<560;let total=0,per=small?6:10;
 function slice(xs,limit=per){
  per=limit;total=xs.length;page=Math.min(page,Math.max(0,Math.ceil(total/per)-1));return xs.slice(page*per,(page+1)*per)
 }
 if(x)add(x,0);
 const hero=mode==='local'&&x===intro&&co&&section==='standards'&&prefs.school==='전체';
 if(mode==='atlas'){
  for(const f of Fs)add(f);
  for(const c of Ss)if(eligible(c))add(c)
 }else if(mode==='global'){
  for(const f of Fs)add(f,neighbors(x).includes(f)?1:2)
 }else if(hero){
  for(const c of refs(x)){add(c);if(!small)for(const t of refs(c))add(t,2)}
  add('H1.1',2);nodes.delete('D3');add('D3',1);
  if(!small)for(const t of ['D2','E3'])add(t,2)
 }else if(k==='s'){
  if(section==='related'){
   const rows=slice(similar(x),small?3:5);
   for(const c of rows){
    const bridge=common(x,c,'j')[0]||common(x,c,'f')[0];add(bridge);add(c,2)
   }
  }else for(const t of slice(refs(x)))add(t)
 }else if(k==='j'){
  const f=parent(x);add(f);
  if(section==='siblings')for(const j of slice(judgments(f).filter(j=>j!==x),per-1))add(j,2);
  else {
   const cs=slice(refs(x),per-1);
   for(const c of cs)add(c);
   if(co&&cs.length&&nodes.size<=per){
    const xs=uniq(cs.flatMap(refs)).filter(t=>!nodes.has(t));
    xs.sort((a,b)=>cs.filter(c=>refs(c).includes(b)).length-cs.filter(c=>refs(c).includes(a)).length);
    for(const t of xs.slice(0,Math.min(4,per+1-nodes.size)))add(t,2)
   }
  }
 }else{
  const xs=section==='functions'?neighbors(x):section==='decisions'?judgments(x):refs(x);
  for(const t of slice(xs))add(t);
 }
 for(const [id,n] of nodes){
  if(n.k==='s')for(const t of refs(id))edge(id,t,examples(id,t)?'example':'text');
  if(n.k==='j')edge(id,parent(id),'parent');
  if(n.k==='f'&&(mode!=='atlas'||prefs.relations))for(const t of outgoing(id))edge(id,t,'relation')
 }
 return {nodes,edges,hero,small,total,per}
}
const opening={'D3.5':[448,225],'6국01-04':[205,207],'9국02-02':[687,234],H1:[304,56],'H1.1':[554,41],'H1.3':[97,75],S3:[92,374],'S3.7':[247,453],D3:[480,437],'D3.8':[757,441],'D3.4':[780,85],D2:[624,510],E3:[365,505]};
const mini={'D3.5':[205,146],'6국01-04':[75,93],'9국02-02':[330,182],'H1.1':[255,24],D3:[125,257]};
const titleMini={'6국01-04':'대상과 매체에 맞는 면담','9국02-02':'목적과 구조에 따른 요약','S3.7':'동의·권리와 공개 범위 판단하기'};
function coords(g){
 if(mode==='atlas'){mapCoords(g);return}
 const w=plot.clientWidth,h=plot.clientHeight,global=mode==='global',tiny=g.small;
 const top=(mobile()?58:81)+(idx>0?29:0),bottom=(mobile()?55:77)+(g.total>g.per?25:0);
 const vh=Math.max(h-top-bottom,180);
 const bw=global?890:tiny?410:g.hero?900:900,bh=global?570:tiny?312:570;
 const fit=Math.min(w/bw,vh/bh,1.2);
 const W=w/fit,H=vh/fit;
 view={zoom:1,fit,w,h,tx:0,ty:top,BW:W,BH:H};
 const nlist=[...g.nodes.values()],rest=nlist.filter(n=>n.id!==current);
 const stageW=global?Math.min(W,1120):Math.min(W,1150),stageH=Math.min(H,global?760:tiny?490:775);
 const place=(a,b)=>[(W-stageW)/2+stageW*a,(H-stageH)/2+stageH*b];
 for(const node of nlist){
  const {id,level,k}=node;
  if(global){
   const [x,y]=posAll[id];[node.x,node.y]=place((x+10)/890,y/570);
   node.d=!level?35:Math.min(29,15+neighbors(id).length*1.5);node.width=114
  }else if(g.hero){
   const [x,y]=(tiny?mini:opening)[id];[node.x,node.y]=place(x/bw,y/bh);
   node.d=tiny?(!level?47:level===1?32:17):!level?64:level===1?(k==='f'?43:49):k==='f'?(id==='S3'||id==='H1'?29:19):20;
   node.width=tiny?(level===0?135:id==='H1.1'?150:108):!level?250:level===1?210:192;
  }else if(!level){
   [node.x,node.y]=place(.5,.445);node.d=tiny?45:60;node.width=tiny?136:230
  }else{
   const i=rest.indexOf(node),n=rest.length;
   let a=-Math.PI/2+(2*Math.PI*i/n);
   if(n===1)a=0;
   if(n===2)a=i*Math.PI;
   const xr=tiny?.34:.363,yr=tiny?.361:.38;
   [node.x,node.y]=place(.5+xr*Math.cos(a),.435+yr*Math.sin(a));
   node.d=tiny?(level===1?26:15):level===1?(k==='f'?38:k==='s'?34:25):18;
   node.width=tiny?109:Math.min(192,Math.max(145,(W/5.6)));
   if(k==='f'&&level===1&&types[current]==='f'&&incoming(current).includes(id))node.rev=true
  }
  if(k==='s'&&types[current]!=='s')node.ex=examples(id,current);
 }
}
function lineD(a,b,bend=0){
 const dx=b.x-a.x,dy=b.y-a.y;
 return 'M'+a.x+','+a.y+' Q'+((a.x+b.x)/2-dy*bend)+','+((a.y+b.y)/2+dx*bend)+' '+b.x+','+b.y
}
function pathEdge(e,i,g){
 if(mode==='atlas')return mapLink(e,i,g);
 let a=g.nodes.get(e.a),b=g.nodes.get(e.b);
 const main=e.main,rel=e.kind==='relation',dashed=rel||e.kind==='example';
 const schoolNode=S[e.a]?e.a:S[e.b]?e.b:null;
 const color=schoolNode?['var(--el)','var(--mi)','var(--hi)'][levelIndex(schoolNode)]:main?(rel?'#9080c3':e.kind==='example'?'#ce8e39':'#619e94'):rel?'#b8afd6':e.kind==='parent'?'#b8b0d4':'#afc3c0';
 const thick=main?(g.hero?2.55:2):1.35;
 e.bend=mode==='global'?0:g.hero?({ 'D3.5|D3':.13,'6국01-04|D3':.1,'9국02-02|D3':-.07,'9국02-02|H1':.08,'H1.1|H1':.04,'6국01-04|H1.1':-.065}[e.a+'|'+e.b]??(main?-.035:.04)):main?0:.045;
 return `<path class="hit" data-hit="${i}" d="${lineD(a,b,e.bend)}"/><path data-line="${i}" d="${lineD(a,b,e.bend)}" stroke="${color}" stroke-width="${thick}" ${dashed&&mode!=='global'?'stroke-dasharray="5 5"':''} opacity="${main?1:'.82'}"/>`
}
function btnNode(n,g){
 if(mode==='atlas')return massNode(n);
 const {id,k,level,d,width}=n,global=mode==='global',tiny=g.small;
 const first=!level, primary=!global&&level===1&&(g.hero||!tiny&&g.nodes.size<=8);
 const cls=global?'tiny':primary?'direct':first?'':'small';
 const label=titleMini[id]||names[id];
 const icon= k==='f'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${F[id].icon.join(' ')}"/></svg>`:ic(id===intro?'focus':k);
 const code=!global&&(first||k==='s'&&level===1||g.hero&&level===1);
 const size=tiny&&!global?(first?'15px':k==='s'?'12px':'13px'):null;
 const long=label.length>(tiny?14:21)&&!first&&!global&&!g.hero;
 return `<button class="node ${k}${levClass(id)} ${cls} ${first?'current':''} ${n.rev?'rev':''} ${n.ex?'example':''}" data-node="${id}" aria-label="${labels[k]} ${id} ${esc(names[id])}" title="${id} · ${esc(names[id])}" style="left:${n.x}px;top:${n.y-d/2}px;--d:${d}px;--w:${width}px">
 <span class="orb">${d>=29&&(!global||first)?icon:''}</span><span class="cap" style="${size?'font-size:'+size:''}">${code?'<span class="nid">'+id+'</span>':''}${esc(long?label.slice(0,tiny?11:19)+'…':label)}</span></button>`
}

const popup=$('#whyLine');
function explainEdge(i,clientX,clientY){
 const e=[...graphCache.edges.values()][i];if(!e)return;
 const {a,b}=e, s=S[a]?a:S[b]?b:null,other=s===a?b:a;
 const focused=a===current?b:a;
 let lines=[];
 if(s){
  lines=parts(s,other).map(p=>`<p>${p[4]?'<span class="soft">수업 적용 예</span> ':''}<strong>“${esc(p[0])}”</strong>　${esc(p[2])}</p>`)
 }else if(e.kind==='parent'){
  const j=J[a]?a:b;
  lines=[`<p>${esc(J[j].body)}</p>`]
 }else{
  for(const [from,to] of [[a,b],[b,a]]){
   const msg=infoLinks.get(from+'|'+to);
   if(msg)lines.push(`<p><strong>${esc(names[from])} 해설</strong>　${esc(msg)}</p>`)
  }
 }
 popup.innerHTML=`<div class="bar"><b>${e.kind==='parent'?'기능과 세부 판단':e.kind==='relation'?'해설에서 설명한 관계':'성취기준의 연결 근거'}</b><button class="icon" data-tip-close aria-label="연결 근거 닫기">${ic('x')}</button></div>${tags([a,b])}${lines.join('')}`;
 popup.hidden=false;
 const box=plot.getBoundingClientRect(),x=clientX-box.left,y=clientY-box.top;
 popup.style.left=Math.max(10,Math.min(box.width-popup.offsetWidth-10,x-popup.offsetWidth/2))+'px';
 popup.style.top=Math.max(10,Math.min(box.height-popup.offsetHeight-10,y+14))+'px';popup.scrollTop=0
}
plot.addEventListener('click',e=>{
 const i=e.target.getAttribute('data-hit');
 if(i!==null&&performance.now()>ignoreUntil)explainEdge(+i,e.clientX,e.clientY)
});
root.addEventListener('pointerdown',e=>{if(!e.target.closest('#whyLine'))popup.hidden=true});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!popup.hidden){popup.hidden=true;e.stopImmediatePropagation()}
});
function draw(){
 if(!shell.isConnected||mode==='flow'||mode==='peers')return;
 peek.hidden=true;mapText.innerHTML='';
 popup.hidden=true;if(!plot.clientWidth)return;
 const g=graphCache=graph();coords(g);
 const dots=[...g.nodes.values()];
 world.innerHTML=`<svg id="edges" aria-hidden="true">${[...g.edges.values()].map((e,i)=>pathEdge(e,i,g)).join('')}</svg>`+dots.map(n=>btnNode(n,g)).join('');
 g.buttons=Array.from(world.querySelectorAll('.node'));
 g.paths=Array.from(world.querySelectorAll('[data-line]'));
 g.hit=Array.from(world.querySelectorAll('[data-hit]'));
 if(mode==='atlas'){$('#pages').innerHTML='';setupMap(g);transform();return}
 plot.setAttribute('aria-label','관계 그래프. 점을 선택해 이동하고 빈 곳을 끌어 움직일 수 있습니다.');
 const simple=types[current]==='f'&&section==='functions';
 $('#legend').innerHTML=mode==='global'?'<span class="f">사고 기능 36개</span><span class="sample">해설 연결 74쌍</span>':simple?'<span class="f">직접 소개</span>'+(incoming(current).length?'<span class="dashed">백링크로만 연결</span>':''):(dots.some(n=>n.k==='s')?levelLegend(g.nodes.keys()):'')+'<span class="f">사고 기능</span><span class="j">세부 판단</span>';
 if(plot.clientWidth>842&&g.edges.size)$('#legend').innerHTML+='<small>선을 누르면 연결 근거가 보입니다</small>';
 $('#pages').innerHTML=g.total>g.per?`<span>${g.total}개 중 ${page*g.per+1}–${Math.min(g.total,page*g.per+g.per)}</span><div class="pager"><button class="icon" aria-label="이전 묶음" data-pg="-1" ${page===0?'disabled':''}>${ic('back')}</button><button class="icon" aria-label="다음 묶음" data-pg="1" ${(page+1)*g.per>=g.total?'disabled':''}>${ic('arr')}</button></div>`:'';
 transform();
}
function transform(){
 const {fit,zoom,tx,ty}=view;
 if(mode==='atlas'){
  world.style.setProperty('--dotk',Math.pow(zoom,-.66));world.style.setProperty('--linek',1/zoom);
  peek.hidden=true;popup.hidden=true;queueLabels()
 }
 world.style.transform=`translate(${tx}px,${ty}px) scale(${fit*zoom})`;
 $('#scale').textContent=Math.round(zoom*100)+'%';$('#minus').disabled=zoom<=.5;$('#plus').disabled=zoom>=(mode==='atlas'?7:3.5)
}
function zoomBy(f,x=view.w/2,y=view.h/2){
 const z=Math.max(.5,Math.min(mode==='atlas'?7:3.5,view.zoom*f)),m=z/view.zoom;
 view.tx=x-(x-view.tx)*m;view.ty=y-(y-view.ty)*m;view.zoom=z;transform()
}
function light(id){
 if(mode==='atlas'){mapLight(id);return}
 const around=new Set([id]);
 [...graphCache.edges.values()].forEach((e,i)=>{
  const yes=e.a===id||e.b===id;
  if(yes){around.add(e.a);around.add(e.b)}
  const el=graphCache.paths[i];
  el.style.opacity=id?(yes?1:.13):'';el.style.stroke=yes&&!S[e.a]&&!S[e.b]?'#398d84':''
 });
 graphCache.buttons.forEach(node=>{
  node.classList.toggle('off',!!id&&!around.has(node.dataset.node));
  node.classList.toggle('selected',!!id&&around.has(node.dataset.node))
 })
}
let drag=null,ignoreUntil=0;
plot.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 const btn=e.target.closest('[data-node]'),n=btn&&graphCache.nodes.get(btn.dataset.node);
 drag={btn,n,sx:e.clientX,sy:e.clientY,tx:view.tx,ty:view.ty,x:n?.x,y:n?.y,moved:false,p:e.pointerId};
});
plot.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.p)return;
 const d=drag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;
 if(!d.moved&&Math.hypot(dx,dy)<5)return;
 if(!d.moved){plot.setPointerCapture(e.pointerId);plot.classList.add('moving');d.moved=true;light(null)}
 if(d.n){
  const n=d.n,m=view.fit*view.zoom;
  n.x=d.x+dx/m;n.y=d.y+dy/m;d.btn.style.left=n.x+'px';d.btn.style.top=(n.y-n.d/2)+'px';
  [...graphCache.edges.values()].forEach((edge,i)=>{if(edge.a===n.id||edge.b===n.id)[graphCache.paths[i],graphCache.hit[i]].forEach(el=>el.setAttribute('d',lineD(graphCache.nodes.get(edge.a),graphCache.nodes.get(edge.b),edge.bend)))});
  if(mode==='atlas')queueLabels()
 }else{view.tx=d.tx+dx;view.ty=d.ty+dy;transform()}
});
function release(e){if(!drag||drag.p!==e.pointerId)return;if(drag.moved)ignoreUntil=performance.now()+160;drag=null;plot.classList.remove('moving')}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
plot.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();const rect=plot.getBoundingClientRect();zoomBy(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.00165),e.clientX-rect.left,e.clientY-rect.top)
},{passive:false});
world.addEventListener('pointerover',e=>{
 if(mode==='atlas')return;
 const t=e.target.closest('[data-node]');
 if(!drag&&t&&e.pointerType==='mouse'&&!t.contains(e.relatedTarget))light(t.dataset.node)
});
// On selection the inspector resizes the graph. Wait for intentional pointer motion.
world.addEventListener('pointermove',e=>{
 if(mode!=='atlas'||drag||!popup.hidden||e.pointerType!=='mouse'||(!e.movementX&&!e.movementY))return;
 const id=e.target.closest('[data-node]')?.dataset.node;
 if(id&&id!==graphCache.hover)mapLight(id)
});
world.addEventListener('pointerout',e=>{const t=e.target.closest('[data-node]');if(t&&!t.contains(e.relatedTarget))light(null)});
world.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))light(e.target.dataset.node)});
world.addEventListener('focusout',()=>light(null));
plot.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
 const by={ArrowLeft:[42,0],ArrowRight:[-42,0],ArrowUp:[0,42],ArrowDown:[0,-42]}[e.key];
 if(by){e.preventDefault();view.tx+=by[0];view.ty+=by[1];transform()}
 if(['+','=','-'].includes(e.key))zoomBy(e.key==='-'?.8:1.25);
 if(e.key==='0')draw()
};

function setFlowPick(s,c){
 if(!s.cs.includes(c))return;
 const el=flowGrid.querySelector(`[data-course="${s.i}"]`);
 const old=s.chosen;
 s.chosen=c;
 navStack[idx].picked=flowData.map(v=>v.chosen);
 el.querySelector('.flowFocus').innerHTML=journeyQuote(s);
 for(const a of uniq([old,c])){
  const btn=el.querySelector(`[data-pick="${a}"]`),active=c===a;
  btn.setAttribute('aria-pressed',String(active));
  btn.querySelector('.tail').innerHTML=(s.main===a?'<span class="pickMark">대표</span>':'')+(active?ic('check'):'')
 }
 $('#flowOverview').innerHTML=flowOverview(flowData);
 flowGrid.querySelector('.flowCompare').innerHTML=comparisonLine(flowData);
 fitFlow()
}
function showFlowDialog(heading,html){
 $('#evidenceHeading').textContent=heading;
 $('#evidenceBody').innerHTML=html;
 flowEvidence.showModal();flowEvidence.scrollTop=0
}
function compareFlow(){
 const active=flowData.filter(s=>s.chosen);
 const js=active.map(choiceJs);
 const shown=judgments(current).filter(j=>js.some(ids=>ids.includes(j)));
 const title=active.length===1?'세부 판단':'세부 판단 비교';
 const head=active.map(s=>`<th class="lev${s.i}" scope="col">${dot}${schoolNames[s.i]}<small>${s.chosen}</small></th>`).join('');
 const body=shown.map(j=>`<tr><th scope="row"><details><summary>${esc(names[j])}</summary><p>${esc(J[j].body)}</p></details></th>
 ${active.map((s,k)=>`<td class="lev${s.i}" aria-label="${js[k].includes(j)?'연결됨':'연결 없음'}">${js[k].includes(j)?ic('check'):'<span>–</span>'}</td>`).join('')}</tr>`).join('');
 const choices=active.map(s=>schoolNames[s.i]+' '+s.chosen).join('　·　');
 showFlowDialog(names[current]+' · '+title,`<p class="caption">${choices}</p><p class="caption">각 기준에서 이 사고 기능과 연결된 세부 판단에 표시했습니다. 판단을 누르면 해설을 읽을 수 있습니다.</p>
 <table class="flowMatch"><thead><tr><th scope="col">세부 판단</th>${head}</tr></thead><tbody>${body}</tbody></table>`)
}
function showFlowEvidence(c){
 const ps=parts(c,current),i=levelIndex(c),v=S[c];
 const text=ps.map(p=>`<div class="flowWork"><div class="evidenceTag">${p[4]?'수업 적용 예 · ':''}“${esc(p[0])}”</div>
 <p>${esc(p[2])}</p>${p[3].length?tags(p[3].map(n=>current+'.'+n)):''}</div>`).join('');
 showFlowDialog(c+' · '+names[c],`<div class="lev${i}"><div class="bar caption"><span>${grade(c)} · 교육과정 PDF ${v.page}쪽</span>${readerLink(c)}</div>
 <p class="statement">${marked(c,ps)}</p><h3>${esc(names[current])} · 구절 풀이</h3>${text}
 <h3>학생의 반응에서 살필 점</h3><p>${esc(v.review.evidence)}</p><p>${esc(v.review.caution)}</p>
 <button class="cmp" data-peers="${c}">${ic('s')}같은 사고 기능의 다른 기준 보기</button>
 <button class="inline peerLink" data-standard-map="${c}">${ic('net')}이 기준의 연결망과 해설</button></div>`)
}
function openFlow(id){
 if(!F[id])return;
 wide(false);
 if(mode==='flow'&&current===id){closeModal();renderFlow();return}
 moveTo(id,'flow','standards')
}
function exitFlow(){
 const prior=navStack.slice(0,idx).findLastIndex(r=>r.m!=='flow');
 if(prior>=0)recall(prior);else moveTo('','atlas')
}
$('#flowOverview').onclick=e=>{
 const btn=e.target.closest('[data-jump]');if(!btn)return;
 const target=$('#course'+btn.dataset.jump);
 target.scrollIntoView({block:'start'});target.focus({preventScroll:true})
};
$('#leaveFlow').onclick=exitFlow;
$('#seeLinks').onclick=()=>moveTo(current,'atlas','standards');
$('#flowTitle').onchange=e=>{
 if(e.target.id!=='flowSelect'||!F[e.target.value])return;
 const entry=navStack[idx];current=entry.x=e.target.value;entry.picked=[];
 navStack.length=idx+1;siteHistory();renderFlow()
};
flowGrid.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if(d.pick){
  const i=levelIndex(d.pick);
  setFlowPick(flowData[i],d.pick);
  if(smallFlow()){
   const stage=btn.closest('.flowStage');
   stage.querySelector('details').open=false;
   stage.querySelector('h2').scrollIntoView({block:'start'});
   stage.querySelector('.flowQuote').focus({preventScroll:true})
  }else if(flowPane.scrollTop>30)flowPane.scrollTop=0
 }else if('restoreFlow'in d){
  for(const s of flowData)if(s.chosen!==s.main)setFlowPick(s,s.main);
  alignPicks();
  flowPane.scrollTop=0;if(smallFlow())window.scrollTo(0,0)
 }else if('checkFlow'in d)compareFlow();
 else if('withExample'in d){prefs.example=true;index();renderFlow()}
 else if(d.evidence)showFlowEvidence(d.evidence)
});
window.addEventListener('resize',fitFlow);
matchMedia('(max-width:830px)').addEventListener('change',()=>{
 if(!shell.isConnected||mode!=='flow')return;
 for(const d of flowGrid.querySelectorAll('.flowRefs'))d.open=!smallFlow();
 fitFlow();alignPicks()
});

const searchDialog=$('#searchDialog'),query=$('#query'),compare=$('#compare');
const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/[\s·⋅\[\].,~\-–‘’“”]/g,'');
const findIndex=all.map(x=>[x,norm(x),norm(names[x]),norm(S[x]?grade(x)+S[x].statement:F[x]?F[x].title+' '+db.cat[x[0]]:names[parent(x)])]);
let kind='all';
function showSearch(k){
 kind=k;query.value='';searchDialog.showModal();results();query.focus()
}
function results(){
 const q=norm(query.value);
 let xs=findIndex.filter(([x])=>kind==='all'||types[x]===kind);
 if(q){
  const score=([x,c,n,txt])=>x.toLowerCase()===query.value.trim().toLowerCase()||c===q||n===q?6:n.startsWith(q)?5:c.startsWith(q)?4:n.includes(q)?3:txt.includes(q)||norm(x+names[x]).includes(q)?2:0;
  xs=xs.map(row=>[row[0],score(row)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).map(v=>v[0]);
 }else xs=kind==='all'?['6국01-04','D3.5','D3.8','D2','9국02-06','6국02-01','6국02-05','G1','D4']:xs.map(r=>r[0]);
 $('#kinds').innerHTML=Object.entries({all:'전체',...labels}).map(([t,v])=>`<button class="chip ${kind===t?'on':''}" data-kind="${t}" aria-pressed="${kind===t}">${v}</button>`).join('');
 const box=$('#results');
 box.innerHTML=`<p class="caption">${kind==='all'&&!q?'추천 출발점':xs.length+'개 항목'}</p>`+(xs.length?xs.map(x=>`<button class="searchitem ${types[x]}${levClass(x)}" data-id="${x}">${badge(types[x],x)}<span><span class="code">${x}</span><strong>${esc(names[x])}</strong><small>${S[x]?grade(x)+' · '+esc(S[x].statement):F[x]?db.cat[x[0]]+' · '+F[x].title:names[parent(x)]+' · 연결 기준 '+refs(x).length+'개'}</small></span>${ic('arr')}</button>`).join(''):'<p class="blank">일치하는 항목이 없습니다. 코드나 짧은 낱말로 찾아보세요.</p>');
 box.scrollTop=0
}
query.oninput=results;
query.onkeydown=e=>{
 if(e.isComposing)return;
 const first=$('#results button');
 if(e.key==='Enter')first?.click();
 if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
};
$('#results').onkeydown=e=>{
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();let t=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
  if(t?.matches('button'))t.focus();else if(e.key==='ArrowUp')query.focus()
 }
};
function pair(a,b){
 const fs=common(a,b,'f'),js=common(a,b,'j'),focus=js.length?js:fs;
 const ranges=(c)=>raw(c).filter(p=>allowed(p)&&targets(p).some(item=>focus.includes(item)));
 const col=(c,t)=>`<div class="col"><select aria-label="${c===a?'첫 번째':'두 번째'} 성취기준" data-other="${t}" data-side="${c===a?'a':'b'}">
 ${uniq([c,...similar(t),...Ss]).filter(i=>i!==t).map(i=>`<option value="${i}" ${i===c?'selected':''}>${i}　${esc(names[i])}</option>`).join('')}</select><div class="caption">${grade(c)}</div>
 <p class="statement">${marked(c,ranges(c))}</p>
 ${ranges(c).map(p=>`<p class="why"><b>${p[4]?'수업 적용 예 · ':''}${esc(p[0])}</b>　${esc(p[2])}</p>`).join('')}
 <h3>이 기준에서 살필 점</h3><p>${esc(S[c].review.evidence)}</p>
 <h3>이쪽에만 연결된 판단</h3>${related(c,'j').some(j=>!js.includes(j))?tags(related(c,'j').filter(j=>!js.includes(j))):'<p class="why">별도의 판단이 없습니다.</p>'}
 <button class="inline" data-standard-map="${c}">${ic('local')}이 기준의 연결 보기${ic('arr')}</button></div>`;
 compare.innerHTML=`<div class="dhead"><h2>성취기준 비교</h2><button data-close class="icon" aria-label="닫기">${ic('x')}</button></div><div class="dbody">
 <div class="shared"><h3>공통 사고 기능 ${fs.length}개 · 공통 세부 판단 ${js.length}개</h3>${tags([...fs,...js])}
 <p>${js.length?'같은 세부 판단을 연결한 구절을 표시했습니다.':fs.length?'같은 기능을 지정한 구절입니다. 공통으로 지정된 세부 판단은 없습니다.':'두 기준에 공통으로 지정된 사고 기능이 없습니다.'}${prefs.example?' 수업 적용 예는 황토색으로 표시합니다.':' 수업 적용 예는 제외했습니다.'}</p></div>
 <div class="cols">${col(a,b)}${col(b,a)}</div><div class="source">도감의 구절 해석을 대조한 결과입니다. 기능과 판단을 지정한 방식이 학습 순서나 학생의 수준을 의미하지는 않습니다.</div></div>`;
 if(!compare.open)compare.showModal();compare.scrollTop=0
}
compare.onchange=e=>{let el=e.target;if(el.matches('select')){let {other,side}=el.dataset;side==='a'?pair(el.value,other):pair(other,el.value);compare.querySelector('[data-side="'+side+'"]').focus()}};

const levelDialog=$('#levelDialog'),levelTabs=$('#levelTabs'),levelGrid=$('#levelGrid');
function compareLevels(group='all'){
 // Use each standard once per skill. Keep the example setting, compare all levels.
 const rows=Fs.map(id=>{
  const cs=Ss.filter(c=>relationMap[c].has(id)),ns=distribution(cs);
  return {id,ns,total:cs.length,span:breadth(ns)}
 }).sort((a,b)=>b.span-a.span||b.total-a.total||a.id.localeCompare(b.id));
 const titles={all:'전체',3:'초·중·고 공통',2:'두 학교급',1:'한 학교급',0:'연결 없음'};
 const subset=key=>key==='all'?rows:rows.filter(r=>r.span===Number(key));
 const filtered=subset(group);
 const across=rows.filter(r=>r.span>=2).length;
 $('#levelIntro').innerHTML=`사고 기능 ${rows.length}개 중 <b>${across}개</b>가 두 학교급 이상에 연결됩니다. 기능을 선택하면 학교급별 기준과 풀이가 펼쳐집니다.${prefs.example?'':' 수업 적용 예는 제외했습니다.'}`;
 levelTabs.innerHTML=['all','3','2','1','0'].map(key=>{
  const num=subset(key).length;
  return num?`<button data-count="${key}" aria-pressed="${group===key}" class="chip${group===key?' on':''}">${titles[key]} <b>${num}</b></button>`:''
 }).join('');
 const head='<div class="levelRow head"><span class="skillTitle">사고 기능</span>'+schoolNames.map((title,i)=>`<span class="lev${i}">${dot}${title}</span>`).join('')+'</div>';
 const compact=filtered.length<=6;
 levelDialog.classList.toggle('compact',compact);
 const columns=compact||matchMedia('(max-width:625px)').matches?1:matchMedia('(max-width:920px)').matches?2:3;
 const size=Math.ceil(filtered.length/columns);
 let html='';
 for(let from=0;from<filtered.length;from+=size){
  html+='<section>'+head+filtered.slice(from,from+size).map(({id,ns})=>
   `<button class="levelRow" data-skill="${id}" aria-label="${id} ${esc(names[id])}, ${schoolText(ns,true)}"><span class="skillTitle"><small>${id}</small>${esc(names[id])}</span>${ns.map((n,i)=>`<span class="cellCount lev${i}${n?'':' none'}">${n||'–'}</span>`).join('')}</button>`
  ).join('')+'</section>'
 }
 levelGrid.innerHTML=html;levelGrid.scrollTop=0;
 if(!levelDialog.open)levelDialog.showModal()
}
$('#levelBtn').onclick=()=>{setFilter(false);compareLevels()};
levelTabs.addEventListener('click',e=>{
 const button=e.target.closest('[data-count]');if(!button)return;
 compareLevels(button.dataset.count);
 levelTabs.querySelector('.on').focus({preventScroll:true})
});
levelGrid.addEventListener('click',e=>{
 const id=e.target.closest('[data-skill]')?.dataset.skill;if(!id)return;
 openFlow(id)
});

function closeModal(){root.querySelector('dialog[open]')?.close()}
for(const d of $$('dialog'))d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}};
function setFilter(on){filter.hidden=!on;$('#filterBtn').setAttribute('aria-expanded',String(on))}
function showFilter(){
 $('#school').innerHTML=['전체',...schoolKeys].map((t,i)=>`<button class="${i?'lev'+(i-1):''}${t===prefs.school?' on':''}" data-school="${t}" aria-pressed="${t===prefs.school}">${i?dot+schoolNames[i-1]:t}</button>`).join('');
 $('#example').checked=prefs.example;$('#context').checked=prefs.context;
 const on=prefs.school!=='전체'||!prefs.example||(mode==='atlas'?prefs.codes||!prefs.relations:!prefs.context);
 $('#atlasOptions').hidden=mode!=='atlas';$('#contextRow').hidden=mode==='atlas';
 $('#relations').checked=prefs.relations;$('#codes').checked=prefs.codes;
 $('#filterBtn').classList.toggle('on',on);$('#filterBtn').querySelector('span').textContent=prefs.school==='전체'?'필터':schoolNames[schoolKeys.indexOf(prefs.school)];
 $('#filterBtn').hidden=mode==='global'
}
function syncFilter(){
 index();page=0;
 if(mode==='atlas'&&S[current]&&!eligible(current)){current='';section='';navStack[idx].x='';navStack[idx].s='';siteHistory();shell.classList.add('idle');wide(false)}
 showFilter();renderDetails();draw()
}
$('#relations').onchange=e=>{prefs.relations=e.target.checked;syncFilter()};
$('#codes').onchange=e=>{prefs.codes=e.target.checked;showFilter();queueLabels()};
function resetFilter(){Object.assign(prefs,defaults);syncFilter()}
$('#filterBtn').onclick=e=>{
 setFilter(filter.hidden);
 if(!filter.hidden&&e.detail===0)$('#school .on').focus()
};
$('#example').onchange=e=>{prefs.example=e.target.checked;syncFilter()};
$('#context').onchange=e=>{prefs.context=e.target.checked;syncFilter()};
$('#resetFilter').onclick=resetFilter;
$('#minus').onclick=()=>zoomBy(.8);$('#plus').onclick=()=>zoomBy(1.25);$('#fit').onclick=draw;
function wide(value){
 shell.classList.toggle('wide',value);
 const t=$('#wide');t.innerHTML=ic(value?'shrink':'expand');t.title=value?'해설과 함께 보기':'지도 넓게 보기';t.setAttribute('aria-label',t.title)
}
$('#wide').onclick=()=>wide(!shell.classList.contains('wide'));
function render(){
 setFilter(false);
 const reading=mode==='flow'||mode==='peers';
 shell.classList.toggle('inFlow',reading);
 flowPane.hidden=mode!=='flow';
 peerPane.hidden=mode!=='peers';
 if(reading){
  peek.hidden=true;popup.hidden=true;
  shell.classList.remove('atlas','idle','wide');
  if(mode==='peers')renderPeers();else renderFlow();
  return
 }
 shell.classList.toggle('atlas',mode==='atlas');
 shell.classList.toggle('idle',mode==='atlas'&&!current);
 if(mode==='atlas'&&S[current]&&!eligible(current)){prefs.school='전체';index()}
 if(mode==='atlas'&&!current)wide(false);
 for(const t of ['atlas','global','local']){const btn=$(t==='atlas'?'#combined':'#'+t);btn.classList.toggle('picked',mode===t);btn.setAttribute('aria-pressed',String(mode===t))}
 $('#prev').disabled=idx<=0;$('#next').disabled=idx>=navStack.length-1;
 $('#trail').innerHTML=idx>0&&mode!=='atlas'?navStack.slice(Math.max(0,idx-2),idx).map((r,i)=>`<button title="${esc(names[r.x]||'전체 지도')}" data-step="${Math.max(0,idx-2)+i}">${r.m==='global'?'기능만':!r.x?'전체 지도':mobile()?r.x:esc(names[r.x])}</button>${ic('arr')}`).join('')+'<b>'+esc(names[current])+'</b>':'';
 showFilter();renderDetails();draw();
 if(mobile())window.scrollTo({top:0,behavior:'instant'})
}
function urlFor(x,m){
 if(!x)return '#map';
 const prefix={atlas:'all/',flow:'flow/',peers:'peers/',global:'functions/',local:''};
 return '#map/'+prefix[m]+encodeURIComponent(x)
}
function siteHistory(push=false){
 updateMapRoute(urlFor(current,mode),idx,push)
}
function moveTo(x,m='local',s=defaultSection(x)){
 if(!known(x)&&!(m==='atlas'&&x===''))return;
 if((m==='flow'&&!F[x])||(m==='peers'&&!S[x]))m='local';
 rememberPeers();
 closeModal();
 if(m==='atlas'&&J[x]){m='local';s=defaultSection(x)}
 if(navStack[idx]?.x===x&&mode===m&&section===s){draw();detail.scrollTop=0;return}
 navStack=navStack.slice(0,idx+1);
 navStack.push({x,m,s});idx++;current=x;mode=m;section=s;page=0;
 siteHistory(true);render()
}
function recall(i){
 if(navStack[i]&&i!==idx)go(i-idx)
}
function toggleMode(m){
 if(m==='atlas'){
  if(mode==='atlas'&&!current){draw();setFilter(false);return}
  moveTo(mode==='atlas'||J[current]?'':current,'atlas');return
 }
 if(m===mode)return;
 const f=F[current]?current:J[current]?parent(current):S[current]?related(current,'f')[0]:'';
 moveTo(m==='global'?(f||'D3'):(current||intro),m)
}
$('#combined').onclick=()=>toggleMode('atlas');
plot.addEventListener('click',e=>{
 if(mode==='atlas'&&current&&performance.now()>ignoreUntil&&!e.target.closest('button,[data-hit]'))moveTo('','atlas')
});
$('#prev').onclick=()=>recall(idx-1);$('#next').onclick=()=>recall(idx+1);
$('#local').onclick=()=>toggleMode('local');$('#global').onclick=()=>toggleMode('global');

root.addEventListener('pointerdown',e=>{if(!filter.hidden&&!e.target.closest('#filter,#filterBtn'))setFilter(false)});
root.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  closeModal();navigate(link.getAttribute('href'),link);return
 }
 const el=e.target.closest('button');if(!el||el.disabled)return;
 const d=el.dataset;
 if('tipClose'in d){popup.hidden=true;return}
 if('close'in d){closeModal();return}
 if('levelList'in d){setFilter(false);compareLevels();return}

 if('clear'in d){moveTo('','atlas');return}
 if(d.flow){openFlow(d.flow);return}
 if(d.standardMap){moveTo(d.standardMap,'atlas');return}
 if(d.peers){openPeers(d.peers);return}
 if(el.id==='peerBack'){exitPeers();return}
 if(el.id==='peerMap'){moveTo(current,'atlas');return}
 if(d.peerFilter||'peerExamples'in d){
  const entry=navStack[idx];
  if('peerExamples'in d){prefs.example=true;index()}
  else entry.skill=d.peerFilter==='all'?'':d.peerFilter;
  entry.paneTop=entry.top=0;entry.expanded={};entry.offsets=[];renderPeers(true);return
 }
 if(d.peerCompare){comparePeers(d.peerCompare,navStack[idx].skill);return}
 if(d.peerPath){comparePeers(d.other,d.peerPath);return}
 if(d.peerJump!==undefined){
  const target=$('#peerSchool'+d.peerJump);target.scrollIntoView({block:'start'});target.focus({preventScroll:true});return
 }
 if(d.peerMore!==undefined){
  const column=el.closest('.peerColumn'),on=column.classList.toggle('expanded');
  (navStack[idx].expanded??={})[d.peerMore]=on;
  el.setAttribute('aria-expanded',String(on));
  el.innerHTML=(on?'접기':'나머지 '+(column.querySelectorAll('.peerCard').length-3)+'개 펼치기')+ic('arr');
  if(!on)column.querySelector('h2').scrollIntoView({block:'start'});
  else if(e.detail===0)column.querySelectorAll('.peerCard')[3].focus();
  return
 }
 if(d.node){
  if(performance.now()<ignoreUntil)return;
  if(F[d.node]){openFlow(d.node);return}
  if(S[d.node]){openPeers(d.node);return}
  if(d.node===current){if(shell.classList.contains('wide'))wide(false);if(mode==='global'||mode==='atlas')toggleMode('local');else if(mobile())$('#detail').scrollIntoView({block:'start'});else detail.scrollTop=0;return}
  if(mode==='atlas')wide(false);
  moveTo(d.node,mode);
  if(e.detail===0)world.querySelector('.current')?.focus({preventScroll:true});return
 }
 if(d.id){
  popup.hidden=true;
  if(F[d.id]){openFlow(d.id);return}
  if(S[d.id]){openPeers(d.id);return}
  if(mode==='atlas'&&!J[d.id]&&!el.closest('#help')){
   wide(false);moveTo(d.id,'atlas')
  }else{wide(false);moveTo(d.id)}
  return
 }
 if(d.mode){toggleMode(d.mode);return}
 if(d.step!==undefined){recall(+d.step);return}
 if(d.search){showSearch(d.search);return}
 if(d.kind){kind=d.kind;results();query.focus();return}
 if(d.school){prefs.school=d.school;syncFilter();if(e.detail===0)$('#school .on').focus();return}
 if(d.reset!==undefined){resetFilter();return}
 if(d.pair){pair(...d.pair.split('|'));return}
 if(d.pg){page+=Number(d.pg);draw();return}
 if(d.section){
  if(mode==='global'&&d.section!=='functions'){moveTo(current,'local',d.section);return}
  section=d.section;navStack[idx].s=section;page=0;
  const saved=detail.scrollTop;renderDetails();detail.scrollTop=saved;draw();
  if(e.detail===0)detail.querySelector('.tabs .on')?.focus({preventScroll:true})
 }
});
function keydown(e){
 if(root.querySelector('dialog[open]')||e.isComposing||e.defaultPrevented)return;
 if(e.key==='Escape'&&mode==='flow'){exitFlow();return}
 if(e.key==='Escape'&&mode==='peers'){exitPeers();return}
 if(e.key==='Escape'){if(!filter.hidden){setFilter(false);$('#filterBtn').focus()}else if(shell.classList.contains('wide'))wide(false);else if(mode==='atlas'&&current)moveTo('','atlas')}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.composedPath()[0]?.matches?.('input,select,textarea')){e.preventDefault();showSearch('all')}
}
// The app owns browser history. In-map back/forward controls use the same
// entries, including the standards a teacher picked in each school column.
function show(path,position,focus){
 if(!shell.isConnected)root.append(shell);
 closeModal();wide(false);
 const [part,arg]=path.split('/');
 const type={all:'atlas',flow:'flow',peers:'peers',functions:'global'};
 let m=Object.hasOwn(type,part)?type[part]:'local', x=arg||part;
 if(!known(x)){m='atlas';x=''}
 else if(((m==='flow'||m==='global')&&!F[x])||(m==='atlas'&&J[x])||(m==='peers'&&!S[x]))m='local';
 const previous=navStack[position];
 if(previous&&previous.x===x&&previous.m===m){
  idx=position
 }else{
  Object.assign(prefs,defaults);index();
  // A newly opened deep link must not inherit another map's history.
  navStack=[{x,m,s:defaultSection(x)}];idx=0;
 }
 current=x;mode=m;section=navStack[idx].s;page=0;
 siteHistory();render();
 if(focus&&mode!=='flow'&&mode!=='peers')plot.focus({preventScroll:true})
}
function hide(){
 closeModal();drag=null;
 if(pendingLabels){cancelAnimationFrame(pendingLabels);pendingLabels=0}
 shell.remove()
}
new ResizeObserver(()=>{
 if(shell.isConnected&&(!view||view.w!==plot.clientWidth||view.h!==plot.clientHeight))draw()
}).observe(plot);
return {show,hide,keydown,rememberPeers,search:()=>showSearch('all'),help:()=>$('#help').showModal()};
}
