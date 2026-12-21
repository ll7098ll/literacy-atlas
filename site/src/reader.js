(() => {
'use strict';
const db = JSON.parse(document.querySelector('#atlas-data').textContent);
const {skills, categories, standards, refs, groups}=db;
const ids=Object.keys(skills), records=Object.fromEntries(standards.map(t=>[t.code,t]));
const linked=id=>standards.filter(t=>t.ids.includes(id));
const $=s=>document.querySelector(s);
const catalog=$('#catalog'), article=$('#article'), search=$('#search'), modal=$('#modal'), query=$('#query');
const mobile=matchMedia('(max-width: 960px)');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/[\s·⋅.‧\[\]‘’“”\-–~∼,]/g,'');
const pad=n=>String(n).padStart(2,'0');
const svg=d=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const icon=id=>`<svg viewBox="0 0 24 24" class="mark" aria-hidden="true"><path d="${skills[id].icon[0]}"/><path class="gold" d="${skills[id].icon[1]}"/></svg>`;
const right=svg('m9 5 7 7-7 7'),back=svg('m15 5-7 7 7 7'),external=svg('M6 18 18 6M7 6h11v11');
const pdf=(n,end=n)=>`<a class="pdf" target="_blank" rel="noopener" href="${encodeURIComponent(db.book)}#page=${n}">PDF ${n}${end>n?'–'+end:''}쪽${external}</a>`;
const current=b=>b?' aria-current="page"':'';
const select=(name,label,options,chosen='',placeholder='')=>`<select aria-label="${label}" id="${name}">${placeholder?'<option value="">'+placeholder+'</option>':''}${options.map(o=>{const [value,text]=Array.isArray(o)?o:[o,o];return `<option value="${esc(value)}"${value===chosen?' selected':''}>${esc(text)}</option>`}).join('')}</select>`;
const mapIcon=svg('M9 6h6M7 8l4 8m6-8-4 8M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0m12 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0m-6 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0');
const mapLink=(target,label)=>`<a class="map-link" href="#map/${target}">${mapIcon}${label}</a>`;
const small=(id,label=skills[id].name)=>`<a class="small-link" href="${skillUrl(id)}">${icon(id)}${label}${right}</a>`;
const finder=createFinder(db,{$,esc,svg,icon,right,select,records,mobile,navigate});
const {schools,schoolOf}=finder;
const levels=Object.keys(schools).filter(k=>k!=='all');
let school='';
const inSchool=t=>!school||schoolOf(t)===school;
const scopedSkills=id=>linked(id).filter(inSchool);
function skillUrl(id,key='',level=school){
  return '#'+id+(key&&key!=='core'?'/'+key:'')+(level?'?school='+level:'');
}
const reading=createReading(db,{esc,norm,icon,right,current,pad,shortBar,pdf,records,modal,dialogHeader,select,schools,schoolOf,exampleFields});
$('#curriculum-book').href=encodeURIComponent(db.book);
$('#curriculum-book').innerHTML='2022 개정 국어과 교육과정 '+external;
let selectedDecision=0, selectedPractice=false;
let active='D3', code='', section='core', mode='functions', isList=true;
let oldItem=false,lastResult='',noticeTimer;
const series=['2국02-03','4국02-02','6국02-01','9국02-02','12독작01-05'];
const pages={core:'핵심 판단',voice:'사고구술',growth:'형성과 적용',links:'성취기준',research:'연구 근거'};
function skillsIndex(){
  catalog.dataset.school=school;
  catalog.innerHTML=`<div class="index-title"><h2>읽기 이해로 찾기</h2><span>세부 기능 ${reading.count}개</span></div>
    ${reading.menu('',null,{school})}
    <div class="index-title"><h2>전체 사고 기능</h2><span>9개 영역 <i>·</i> 36개 기능</span></div>
    ${schoolNav('functions','',false)}
    <div class="matrix">${Object.keys(categories).map(a=>`<section class="skill-group" aria-label="${categories[a]}">
    <h3><span>${a}</span>${categories[a]}</h3>${ids.filter(id=>id[0]===a).map(id=>`<a id="tile-${id}" href="${skillUrl(id)}" title="${id}　${skills[id].title}"${current(id===active)}>${icon(id)}<span>${skills[id].name}</span></a>`).join('')}</section>`).join('')}</div>
    <p class="index-note">영역과 번호는 도감의 분류이며 학습 순서를 뜻하지 않습니다.</p>`;
}
function revealSelected(){
  const el=catalog.querySelector('.skill-group [aria-current],.row[aria-current]');
  if(!el)return;
  const box=catalog, eb=el.getBoundingClientRect(), bb=box.getBoundingClientRect();
  if(eb.top<bb.top || eb.bottom>bb.bottom){
    const offset=eb.height*Math.floor(Math.max(0,(bb.height/eb.height-1)/2));
    box.scrollTop+=eb.top-bb.top-offset;
  }
}
function titleRow(title,desc=''){
  return `<div class="section-title"><h2>${title}</h2>${desc?'<span>'+desc+'</span>':''}</div>`;
}
function schoolNav(id,key,counts=false){
  const items=counts?linked(id):[];
  return `<nav class="school-nav" aria-label="${counts?'연결 기준':'수업 질문'} 학교급">${['',...levels].map(level=>{
    const n=counts?items.filter(t=>!level||schoolOf(t)===level).length:0;
    return `<a href="${skillUrl(id,key,level)}"${current(school===level)}>${schools[level||'all']}${counts?'<small>'+n+'</small>':''}</a>`;
  }).join('')}</nav>`;
}
function schoolTask(ex,tab,compact=false){
  const {focus,material,question,check,voice,hint,retry}=ex;
  const later=material?.stage==='afterChoice';
  const source=material?`<p class="task-source">${esc(material.text)}</p>`:'';
  const support=tab==='growth'?`<p class="task-note"><b>한 걸음씩 되묻기</b> “${esc(hint)}”</p>`:'';
  const observation=tab==='voice'
    ?`<p class="task-note"><b>생각을 말로 보여 주기</b> “${esc(voice)}”</p>`
    :`<p class="task-note"><b>답에서 살필 점</b> ${esc(check)}</p>`;
  return `<section class="school-task">
    <p class="task-focus"><b>이번에 볼 행동</b> ${esc(focus)}</p>
    ${material&&!later?`<details class="task-material"${compact?'':' open'}><summary>제시 자료</summary>${source}</details>`:''}
    <p class="task-question">“${esc(question)}”</p>
    ${support}
    ${later?`<details class="task-material after-choice"><summary>선택 뒤 자료 보기</summary>${source}${observation}</details>`:observation}
    ${tab==='growth'?`<details class="task-retry"${compact?'':' open'}><summary>도움 없이 다시 확인</summary><p>${esc(retry)}</p></details>`:''}
  </section>`;
}
function schoolExamples(s){
  const headings={core:'학교급별 수업 질문',voice:'학교급별 교사 사고구술',growth:'학생이 막힐 때 건넬 질문'};
  const examples=(school?[school]:levels).map(level=>{
    const {code}=s.examples[level];
    const label=code?`<a class="flat" href="#${code}">${code} · ${esc(records[code].name)} ${right}</a>`:'<span class="meta">교사 응용 예시 · 직접 연결한 기준 없음</span>';
    return `<section class="school-example" data-school="${level}">
      <div><h3>${schools[level]}</h3>${label}</div>
      ${schoolTask(s.examples[level],section,!school)}
    </section>`;
  }).join('');
  return `<section class="school-examples"><h2>${headings[section]}</h2>
    ${schoolNav(active,section)}${examples}</section>`;
}
function shortBar(s,backUrl='#functions',backLabel='기능 색인',action=''){
  const isStandard=mode==='standards';
  const goBack=isStandard?`<a class="back" id="back" data-keep href="${esc(finder.listUrl())}">${back}목록으로</a>`:
    `<a class="back" href="${backUrl}">${back}${backLabel}</a>`;
  return `<div class="crumb">${goBack}<span>${s}</span>${action}
    <button class="copy" data-copy title="이 해설의 주소 복사" aria-label="이 해설의 주소 복사">${svg('M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2')}</button></div>`;
}
function practiceExample(s){
  const p=s.practice;
  if(!p)return '';
  return `<details class="skill-practice"${selectedPractice?' open':''}>
    <summary><span><small>학생 수행 비교</small>${esc(p.title)}</span></summary>
    <div class="practice-body">
      <p>${esc(p.situation)}</p>
      <p class="practice-question">${esc(p.question)}</p>
      <div class="answer-pair">
        <div><h3>첫 수행</h3><p>${esc(p.partial)}</p></div>
        <div><h3>비교할 수행</h3><p>${esc(p.answer)}</p></div>
      </div>
      <p><b>두 수행의 차이</b> ${esc(p.distinction)}</p>
      <p class="practice-prompt"><b>한 걸음 더 묻기</b> ${esc(p.followUp)}</p>
      <p><b>교사 사고구술</b> ${esc(p.voice)}</p>
      <p><b>다른 상황에서 확인하기</b> ${esc(p.check)}</p>
      <p class="fine">수업을 위해 구성한 예시입니다. 도움을 받은 뒤의 수행과 혼자 해낸 수행을 구분해 살펴보세요.</p>
      ${p.targets.map(n=>`<a class="practice-link" href="${skillUrl(active,'j'+n)}">세부 판단 ${active}.${n} · ${esc(s.decisions[n-1][0])}${right}</a>`).join('')}
    </div>
  </details>`;
}
function decisionRow(id,pair,i){
  const [label,detail]=pair;
  const practice=skills[id].practice;
  const rows=scopedSkills(id).filter(t=>t.parts.some(([,k,,ns])=>k===id&&ns.includes(i+1)));
  return `<div class="decision" id="judge-${i+1}" tabindex="-1"><span>${pad(i+1)}</span>
    <div><h3>${label}</h3><p>${detail}</p>${reading.forDecision(id,i+1,school)}
    ${practice?.targets.includes(i+1)?`<a class="practice-link" href="${skillUrl(id,'practice')}">학생 수행 비교 · ${esc(practice.title)}${right}</a>`:''}
    ${rows.length?`<details class="decision-links"><summary>${school?schools[school]+' ':''}연결 기준 ${rows.length}개</summary>
    ${rows.map(t=>{
      const direct=t.parts.some(([,k,,ns,kind])=>k===id&&ns.includes(i+1)&&!kind);
      return `<a href="#${t.code}"><b>${t.code}</b>${esc(t.name)}${direct?'':' · 적용 예'}${right}</a>`;
    }).join('')}</details>`:''}
    <a class="decision-map" href="#map/${id}.${i+1}" aria-label="${esc(label)} 주변 연결 보기">${mapIcon} 주변 연결 보기</a></div></div>`;
}
function core(s){
  return `<div class="knowledge"><h2>바탕이 되는 지식</h2><p>${s.knowledge}</p></div>
  ${practiceExample(s)}
  ${schoolExamples(s)}
  ${reading.forSkill(active,school)}
  ${titleRow('세부 판단',s.decisions.length+'가지')}
  <div class="decisions">${s.decisions.map((pair,i)=>decisionRow(active,pair,i)).join('')}</div>
  ${titleRow('가까운 기능과의 차이')}
  <div class="relations">${s.related.map(([id,text])=>`<div>${small(id)}<p>${text}</p></div>`).join('')}</div>
  ${nextLink('voice','교사는 어떻게 생각을 말로 보여 줄까?')}`;
}
const nextLink=(key,title)=>`<a class="next" href="${skillUrl(active,key)}">${title} <b>${pages[key]}${right}</b></a>`;
function thinkAloud(s){
  return `${school?schoolExamples(s):''}
    ${titleRow('판단을 소리 내어 보여 주기','교사 시범')}
    <p class="scene">${s.scene}</p>
    <div class="voices">${[s.voice,s.shift].map((v,i)=>`<section><h3>${i?'조건이 달라졌을 때':'처음 판단할 때'}</h3><blockquote>“${v}”</blockquote></section>`).join('')}</div>
    <p class="fine">판단의 근거를 보여 주기 위해 구성한 교사 발화입니다. 실제 학생의 구술 기록이나 모든 학생이 따라야 할 순서를 뜻하지 않습니다.</p>
    <details class="fold"><summary>구술로 확인할 수 있는 범위</summary>
    <p>학생이 읽는 동안 떠오른 생각을 말하면 그 순간 의식한 내용을 들을 수 있습니다. 말하지 않은 판단까지 없었다고 단정하기는 어렵습니다.</p>
    <p>이유를 묻고 나서 나온 자기 설명에는 질문의 도움으로 새로 형성된 연결도 담길 수 있습니다. 읽은 뒤의 면담은 기억을 되짚으며 정리한 설명입니다. 낭독에서는 발음, 쉼, 오독과 자기수정을 살필 수 있습니다.</p>
    <a href="#${active}/research?all=1&amp;q=사고구술${school?'&amp;school='+school:''}" class="flat">사고구술 연구 보기 ${right}</a></details>
    ${school?'':schoolExamples(s)}
    ${nextLink('growth','어떤 판단을 스스로 하게 될까?')}`;
}
function growth(s){
  return `${school?schoolExamples(s):''}
    ${titleRow('도움이 줄어들면서 달라지는 판단')}
    <ol class="growth">${s.growth.map((t,i)=>`<li><h3>${['교사가 기준을 보여 줄 때','도움을 줄여 갈 때','스스로 판단할 때'][i]}</h3><p>${t}</p></li>`).join('')}</ol>
    <p class="fine">도움의 정도를 달리한 설명입니다. 글의 난도나 배경지식에 따라 익숙한 판단에도 지원이 다시 필요할 수 있습니다.</p>
    ${titleRow('어디에서 어려움이 생길까?')}
    ${s.errors.map(([k,v])=>`<div class="error"><h3>${k}</h3><p>${v}</p></div>`).join('')}
    <div class="knowledge"><h2>다른 상황에 적용할 때</h2><p>${s.transfer}</p></div>
    ${school?'':schoolExamples(s)}
    ${nextLink('links','국어과에서는 어떻게 요구할까?')}`;
}
function links(id){
  const matches=scopedSkills(id);
  const items=id==='D3'?[...series.map(c=>records[c]).filter(inSchool),...matches.filter(t=>!series.includes(t.code))]:matches;
  return `${titleRow('기능과 연결한 성취기준',items.length+'개')}
    ${schoolNav(id,'links',true)}
    <p class="fine">${id==='D3'&&!school?'초등의 중심 내용과 글 구조, 중학교의 읽기 목적, 고등학교 독서와 작문의 글 조직 전략을 견주어 보세요. ':''}인용은 원문 구절이며 연결 이유는 도감의 해석입니다.</p>
    ${items.length===0?`<p class="empty">${schools[school]}에 직접 연결한 기준이 없습니다.<br><a class="flat" href="#${id}/links">전체 학교급의 기준 보기 ${right}</a></p>`:''}
    <div class="standards-for">${items.map(t=>`<a href="#${t.code}"><span class="row-info"><b>${t.code}</b> ${finder.meta(t)}${right}</span>
     ${t.parts.filter(p=>p[1]===id).map(([phrase,,why,ns,kind])=>`<h3>“${esc(phrase)}”${kind?' · 적용 예':ns.length?'':' · 관련 기능'}</h3><p>${esc(why)}</p>`).join('')}</a>`).join('')}</div>`;
}

function research(params){
  const seriesCount=prefix=>refs.filter(r=>r.id.startsWith(prefix)).length;
  const levelCount=level=>refs.filter(r=>r.level===level).length;
  return `${titleRow('해설에 참고한 연구와 문서')}
    <p class="fine">연구 대상이나 교재, 지침에서 학교급을 확인할 수 있는 문헌만 학교급별로 분류했습니다. 여러 학교급이 겹칠 수 있습니다.${school?' '+schools[school]+' 관련 문헌을 먼저 보여 줍니다.':''}</p>
    <div class="ref-tools">
    ${select('source-set','문헌 범위',[['skill','이 기능 관련'],['all','전체 '+refs.length+'건']],params.get('all')==='1'?'all':'skill')}
    ${select('level','확인 범위',['초록','본문 일부','공식 문서'],'','확인 범위 전체')}
    ${select('ref-school','연구 대상·자료의 학교급',levels.map(k=>[k,schools[k]]),'','학교급 전체')}
    <input type="search" aria-label="문헌 검색" id="ref-query" placeholder="주제, 저자, 문헌 번호" value="${esc(params.get('q'))}"></div>
    <div class="ref-count" role="status"></div><div id="sources"></div>
    <p class="fine">국내 연구 ${seriesCount('K')}건, 해외 연구 ${seriesCount('R')}건, 참조 문서 ${seriesCount('P')}건을 주제별로 선별했습니다. 초록·요약 ${levelCount('초록')}건, 본문 일부 ${levelCount('본문 일부')}건, 공식 문서의 관련 부분 ${levelCount('공식 문서')}건을 확인했습니다. 외부 링크는 인터넷 연결이 필요하며 제공처에 따라 열람 범위가 다릅니다.</p>`;
}
function showSources(){
  const q=$('#ref-query').value.trim().split(/\s+/).map(norm), level=$('#level').value;
  // A reference number in a citation must not match another entry's notes or URL.
  const exact=q.length===1&&refs.find(r=>norm(r.id)===q[0]);
  const rows=refs.filter(r=>($('#source-set').value==='all'||r.codes.includes(active)||r.id==='P01')&&
    (!level||level===r.level)&&(!$('#ref-school').value||r.schools?.includes($('#ref-school').value))&&
    (exact?r===exact:q.every(x=>norm(Object.values(r).join(' ')).includes(x))));
  $('.ref-count').textContent=rows.length+'건'+(rows.length?'':' · 검색어나 확인 범위를 바꿔 보세요.');
  const rank=r=>r.schools?.includes(school)?0:r.id==='P01'?2:1;
  const refLink=(url,title)=>`<a class="flat" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title} ${external}</a>`;
  $('#sources').innerHTML=rows.sort((a,b)=>rank(a)-rank(b)).map((r,i)=>`<details class="source fold"${i===0?' open':''}><summary>
    <span><span class="row-info"><b>${r.id} · ${esc(r.topic)}</b> ${r.level} ${r.schools?.map(k=>schools[k]).join(' · ')||''}</span><strong>${esc(r.title)}</strong><span class="meta">${esc(r.who)}</span></span></summary>
    <dl><dt>대상과 방법</dt><dd>${esc(r.method)}</dd><dt>확인한 내용</dt><dd>${esc(r.result)}</dd><dt>해석의 한계</dt><dd>${esc(r.limit)}</dd></dl>
    <div class="out">${refLink(r.url,'출처 열기')}${r.second?refLink(r.second,r.id==='P01'?'읽기 내용 체계 · 14쪽':'추가 출처'):''}</div>
    <div class="ref-links">${r.codes.filter(id=>ids.includes(id)).map(id=>small(id)).join('')}</div></details>`).join('');
}
function skillBody(params){
  const s=skills[active], n=scopedSkills(active).length;
  const pane={core:()=>core(s),voice:()=>thinkAloud(s),growth:()=>growth(s),links:()=>links(active),research:()=>research(params)};
  article.innerHTML=`<article>${shortBar(categories[active[0]]+' <i>/</i> '+active+(school?' · '+schools[school]:''),skillUrl('functions'))}
    <div class="headline">${icon(active)}<h1>${s.title}</h1>${mapLink('flow/'+active,'학교급별 심화')}</div>
    <p class="lead">${s.definition}</p>
    <nav class="tabs" aria-label="기능 해설 항목">${Object.entries(pages).map(([key,title])=>`<a href="${skillUrl(active,key)}"${current(section===key)}>${title}${key==='links'?'<em>'+n+'</em>':''}</a>`).join('')}</nav>
    <section class="bodycopy">${pane[section]()}</section></article>`;
  if(section==='research')showSources();
}
function notes(t){
  const g=groups[t.groupKey];
  const block=i=>`<div class="note-block"><div class="row-info"><b>공통 문단 ${i+1}</b>${pdf(...g.pages[i])}</div><p>${esc(g.notes[i])}</p></div>`;
  return `<section class="official" aria-label="교육과정 공식 근거">
    ${t.explanation?`<details open class="fold explanation"><summary>교육과정 개별 해설</summary><p>${esc(t.explanation)}</p>${pdf(t.explanationPage)}</details>`:
      '<p class="no-explain">교육과정에 별도 개별 해설이 없습니다. 공통 고려 사항과 아래 교사용 해설을 함께 보세요.</p>'}
    <details class="fold"><summary>적용 시 고려 사항 · ${t.grade}${db.areas.includes(t.domain)?' '+t.domain:''}<span>${g.notes.length}개 문단</span></summary>
    <p class="fine">${finder.meta(t)}에 함께 적용되는 공식 문구입니다.${t.focus?' 이 기준과 관련해 도감이 고른 문단을 먼저 실었습니다.':''}</p>
    ${t.focus?block(t.focus-1):''}${g.notes.map((n,i)=>t.focus===i+1?'':block(i)).join('')}</details>
    <p class="fine">교육부 고시 제2022-33호 [별책 5] 국어과 교육과정 · PDF 파일 기준</p>
    </section>`;
}
const guideHeadings={
  meaning:'성취기준의 의미',knowledge:'관련 지식',thinking:'사고 과정과 기능',
  teaching:'어떻게 가르칠까',attainment:'도달한 모습과 확인 근거'
};
function teacherGuide(t){
  const course=db.courses.find(c=>c.grade===t.grade);
  const {source,page}=t.levelRef;
  const level=db.guideSources[source];
  return `<section class="interpret" aria-labelledby="guide-title">
    <div class="kicker">도감의 해석 · 교사용 해설</div>
    <h2 id="guide-title" tabindex="-1">${esc(t.name)}</h2>
    ${Object.entries(guideHeadings).map(([key,label],i)=>`
      <section class="guide-item" data-guide="${key}">
        <h3 id="guide-${key}" tabindex="-1"><span aria-hidden="true">${pad(i+1)}</span>${label}</h3>
        <p>${esc(t.guide[key])}</p>
      </section>`).join('')}
    <p class="fine">지도 장면과 도달 모습은 교사가 참고할 예시입니다. 학생의 등급이나 최소 성취수준을 정하는 기준으로 사용하지 마세요.</p>
    <details class="fold guide-scope"><summary>해석 범위와 교육과정 근거</summary>
      ${t.desc?`<p>${esc(t.desc)}</p>`:''}<p>${esc(t.scope)}</p>
      <div class="guide-sources">${[['내용 체계',groups[t.groupKey].structure],['교수·학습',course.teaching],['평가',course.assessment]].map(([label,n])=>`<span>${label} ${pdf(n)}</span>`).join('')}</div>
      <div class="level-source">국가교육과정정보센터 · <a class="pdf" target="_blank" rel="noopener" href="${esc(level.url)}#page=${page}">${esc(level.name)} · 외부 PDF ${page}쪽${external}</a>
        ${t.code==='9국05-07'?'<p>성취수준 자료 35쪽에는 같은 문장이 [6국05-07]로 표기되어 있습니다. 도감은 교육과정 원문의 [9국05-07]을 따릅니다.</p>':''}
      </div>
    </details>
  </section>`;
}
function standardBody(){
  const t=records[code];
  const examples=t.ids.filter(id=>skills[id].examples[school].code===code);
  article.innerHTML=`<article>${shortBar(finder.meta(t))}
    <div class="std-head"><h1>${code}</h1>${mapLink('peers/'+code,'연결 지도')}<button id="compare">${svg('M3 4h7v16H3zM14 4h7v16h-7z')}기준 비교</button></div>
    <div class="statement"><div class="row-info"><b>성취기준 원문</b>${pdf(t.page)}</div><p>${esc(t.statement)}</p></div>
    <nav class="guide-jumps" aria-label="성취기준 상세 바로가기">
      <button data-jump="guide-title">교사용 해설</button>
      <button data-jump="guide-thinking">사고 과정</button>
      <button data-jump="guide-teaching">지도 방법</button>
      <button data-jump="guide-attainment">도달 모습</button>
      <button data-jump="guide-parts">구절 풀이</button>
      <button data-jump="guide-review">학생 반응</button>
    </nav>
    ${notes(t)}
    ${teacherGuide(t)}
    ${reading.forStandard(code,finder.readingType(),schoolOf(t))}
    <div class="section-title"><h2 id="guide-parts" tabindex="-1">구절별 사고 기능</h2></div>
    <div class="parts">${t.parts.map(([phrase,id,why,ns,kind])=>{
      const base=`#${id}/j${ns[0]}?from=${code}`;
      const heading=ns.length?`<a href="${base}">“${esc(phrase)}”</a>`:`“${esc(phrase)}”`;
      const relation=id?small(id,(kind?'적용 예 · ':ns.length?'':'관련 기능 · ')+skills[id].name):'<span class="meta">구절 해석만</span>';
      return `<div><div class="phrase"><h3>${heading}</h3>${relation}</div><p>${esc(why)}</p>
       ${ns.length?`<div class="go-to">${ns.map(n=>`<a href="#${id}/j${n}?from=${code}"><span>${id} · ${pad(n)}</span>${skills[id].decisions[n-1][0]} ${right}</a>`).join('')}</div>`:''}</div>`;
    }).join('')}</div>
    <section class="knowledge review"><h2 id="guide-review" tabindex="-1">학생의 반응에서 확인할 점</h2><p>${esc(t.review.evidence)}</p>
      <h2>해석할 때 유의할 점</h2><p>${esc(t.review.caution)}</p></section>
    <p class="fine">구절과 기능의 연결은 도감의 해석입니다. ${!t.ids.length?'참여 태도가 중심이어서 특정 사고 기능을 지정하지 않았습니다.':''}${t.parts.some(p=>p[4])?'‘적용 예’는 수업에서 활용할 수 있는 한 가지 방법으로, 반드시 수행해야 하는 절차는 아닙니다.':''}${t.parts.some(p=>p[1]&&!p[3].length)?'‘관련 기능’은 특정 판단으로 좁히기 어려워 기능만 연결한 구절입니다.':''}</p>
    ${examples.map(id=>{
      const ex=skills[id].examples[school];
      return `<details class="fold"><summary>${schools[school]} 수업 질문 · ${skills[id].name}</summary>
        ${schoolTask(ex,'core')}
        <div class="same-skill"><a class="flat" href="${skillUrl(id,'voice')}">교사 사고구술 ${right}</a>
        <a class="flat" href="${skillUrl(id,'growth')}">학생이 막힐 때 ${right}</a></div></details>`;
    }).join('')}
    ${t.ids.length?titleRow('같은 기능을 다루는 기준')+`<div class="same-skill">${t.ids.map(id=>`<a class="flat" href="${skillUrl(id,'links')}">${icon(id)}${skills[id].name} · ${schools[school]} ${scopedSkills(id).length}개${right}</a>`).join('')}</div>`:''}
    </article>`;
}
function dialogHeader(title){
  return `<div class="modal-title"><h2 id="modal-title">${title}</h2><button class="close" data-close>닫기</button></div>`;
}
function compareStandards(){
  const t=records[code];
  const rest=standards.filter(k=>k.code!==code);
  const shared=k=>k.ids.filter(i=>t.ids.includes(i));
  // Use the same area and shared decisions to find comparisons across schools.
  // For electives the domain names a track, not an area.
  const preferred={
    '6국02-01':'9국02-02','9국02-02':'12독작01-05','12독작01-05':'9국02-02',
    '9국02-06':'10공국2-02-02','10공국2-02-02':'9국02-06',
    '10공국1-02-01':'9국02-05','9국02-05':'10공국1-02-01'
  };
  const target=schoolOf(t)==='middle'?'high':'middle';
  const weight=k=>{
    const overlap=shared(k).length;
    const sameArea=db.areas.includes(t.domain)&&t.domain===k.domain;
    if(!overlap)return sameArea ? (schoolOf(k)===target?0.75:0.5) : 0;
    const decision=k.parts.some(([,id,,nums])=>t.parts.some(([,other,,ns])=>id===other&&ns.some(n=>nums.includes(n))));
    return (sameArea?10:0)+(schoolOf(t)!==schoolOf(k)?8:0)+(decision?4:0)+overlap+(schoolOf(k)===target?1:0);
  };
  const scores=new Map(rest.map(k=>[k,weight(k)]));
  rest.sort((a,b)=>scores.get(b)-scores.get(a));
  const chosen=preferred[code]||(series.includes(code)?'9국02-02':rest[0].code);
  const options=rows=>rows.map(k=>[k.code,k.code+'　'+k.name+' · '+k.grade]);
  modal.className='compare';
  modal.innerHTML=dialogHeader('성취기준 비교')+`<div class="modal-inner"><div class="partner-tools">
    <label>비교할 학교급${select('partner-school','비교할 학교급',levels.map(k=>[k,schools[k]]),'','전체 학교급')}</label>
    <label>함께 읽을 기준${select('partner','함께 읽을 기준',options(rest),chosen)}</label></div>
    <div id="comparison"></div></div>`;
  const draw=()=>{
    const other=records[$('#partner').value], common=shared(other);
    $('#comparison').innerHTML=`<p class="fine">${common.length?'두 기준에서 함께 보는 기능　'+common.map(id=>skills[id].name).join(' · '):'도감에서 직접 연결한 공통 기능이 없습니다.'} <br>강조한 구절은 공통 기능과 연결되는 부분입니다.</p>
    <div class="columns">${[t,other].map(k=>`<div><span class="meta">${finder.meta(k)}</span><h3><a class="flat" href="#${k.code}">${k.code} ${right}</a></h3>
      <p class="compare-text">${esc(k.statement)}</p><p>${esc(k.guide.meaning)}</p>
      <section><b>도달한 모습과 확인 근거</b><p>${esc(k.guide.attainment)}</p></section>
      ${k.parts.map(([phrase,id,why])=>`<section><b class="${common.includes(id)?'emphasis':''}">${esc(phrase)}</b><p>${esc(why)}</p></section>`).join('')}
      <section><b>학생의 반응에서 확인할 점</b><p>${esc(k.review.evidence)}</p></section>${pdf(k.page)}</div>`).join('')}</div>`;
  };
  const partner=$('#partner');
  $('#partner-school').onchange=({target})=>{
    const rows=rest.filter(k=>!target.value||schoolOf(k)===target.value);
    partner.replaceChildren(...options(rows).map(([value,label])=>new Option(label,value)));
    if(rows.some(k=>k.code===chosen))partner.value=chosen;
    draw();
  };
  draw();partner.onchange=draw;modal.showModal();
}
function about(){
  modal.className='';
  modal.innerHTML=dialogHeader('문해력 도감 안내')+`<div class="modal-inner explain">
    <h3>오프라인에서 도감 열기</h3>
    <p class="fine">ZIP 파일의 압축을 모두 풀고 <strong>index.html</strong>을 열면 인터넷 없이 도감과 교육과정 PDF를 볼 수 있습니다.</p>
    <p class="ref-links">
      <a class="flat" href="https://github.com/ll7098ll/literacy-atlas/releases/tag/v2.0.0" target="_blank" rel="noopener">v2.0.0 정식 릴리스 ${external}</a>
      <a class="flat" href="https://github.com/ll7098ll/literacy-atlas/releases/download/v2.0.0/literacy-atlas-v2.0.0.zip">오프라인 ZIP 다운로드 ${svg('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}</a>
    </p>
    <h3>국어 성취기준 찾기</h3>
    <p>‘초5 읽기’, ‘중2 매체’, ‘공통국어 1 읽기’, ‘고등 문학 과목’처럼 검색하세요. 중학교 1~3학년은 한 학년군이고 고등학교는 과목별로 나뉩니다. ‘고2’는 고등학교 전체에서 찾습니다.</p>
    <h3>교사용 자료</h3>
    <p class="fine">인터넷에 연결하면 검토표와 인쇄용 수업 예시를 새 창에서 열 수 있습니다.</p>
    <p class="ref-links">
      <a class="flat" href="https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html" target="_blank" rel="noopener">성취기준별 검토표 ${external}</a>
      <a class="flat" href="https://ll7098ll.github.io/literacy-atlas/docs/성취기준-갈래별-사고기능-점검.html" target="_blank" rel="noopener">갈래별 점검표 ${external}</a>
      <a class="flat" href="https://ll7098ll.github.io/literacy-atlas/docs/lesson-notes.pdf" target="_blank" rel="noopener">수업 예시 PDF ${external}</a>
    </p>
    <h3>성취기준 한 편으로 수업 준비하기</h3>
    <p>모든 성취기준에 의미, 관련 지식, 사고 과정과 기능, 지도 방법, 도달 모습과 확인 근거를 담았습니다. 원문 아래 바로가기로 원하는 대목을 열어 보세요. ‘해석 범위와 교육과정 근거’에서 내용 체계, 교수·학습, 평가의 해당 쪽을 확인할 수 있습니다. 국가교육과정정보센터의 성취수준 자료는 인터넷 연결이 필요합니다.</p>
    <h3>연결 지도에서 학교급별로 비교하기</h3>
    <p><a class="flat" href="#map">연결 지도</a>에서 보라색 사고 기능을 고르면 초등학교, 중학교, 고등학교의 성취기준이 펼쳐집니다. 기준을 바꿔 가며 원문과 세부 판단을 비교하세요. <a class="flat" href="#map/flow/D2">추론 예시 보기</a></p>
    <p>성취기준을 누르면 같은 사고 기능을 쓰는 다른 기준이 학교급 순으로 펼쳐집니다. <a class="flat" href="#map/peers/6국01-04">면담 기준</a>에서 ‘구조와 요지’를 고른 뒤 중학교 ‘9국02-02’를 눌러 두 기준의 원문과 풀이를 비교하세요.</p>
    <h3>사고 기능으로 성취기준 읽기</h3>
    <p>36개 기능에서 학교급별 질문과 답에서 살필 점을 확인하세요. 직접 연결한 기준이 없는 경우에는 교사 응용 예시로 표시했습니다. 예문과 발문은 학년별 수준을 판정하는 자료로 검증되지 않았습니다.</p>
    <h3>같은 글을 다섯 가지 질문으로 읽으려면</h3>
    <p>‘사고 기능’에서 사실적·추론적·평가적 이해를 고르세요. 평가적 이해에서는 감상·비판·창의 중 하나를 고를 수 있습니다. 세부 기능을 열고 질문을 바꾸면 교사의 설명과 되묻기가 달라집니다. ‘갈래 비교’로 두 글을 나란히 읽어 보세요.</p>
    <p>글 위에 ‘읽기 전 안내’가 있으면 학생에게 보여 줄 대목을 먼저 확인하세요. ‘학생의 두 답 비교하기’에서 ‘교사용 관찰 메모’를 펼치면 첫 답에서 확인한 점과 다시 물은 뒤 살필 점을 볼 수 있습니다.</p>
    ${reading.menu('',null,{school})}${reading.rationale(school)}
    <h3>한 기능을 깊이 읽으려면</h3>
    <p>아이콘을 고르면 판단에 필요한 지식과 가까운 기능의 차이를 볼 수 있습니다. ‘사고구술’에서는 조건에 따라 판단이 달라지는 교사의 말을, ‘형성과 적용’에서는 도움의 변화와 오류를 해석할 단서를 살펴보세요.</p>
    <h3>교육과정과 나란히 읽으려면</h3>
    <p>초등 87개, 중학교 51개, 고등학교 119개 기준에 개별 해설 153개와 공통 고려 사항 45묶음을 담았습니다. 번호가 붙은 구절을 선택하면 해당 기능의 세부 판단으로 이동합니다. ‘기준 비교’에서 학교급을 고르면 다른 학년군이나 과목의 기준과 견주어 볼 수 있습니다.</p>
    <p>첨부한 2022 개정 국어과 교육과정 판본을 사용했습니다. ${pdf(1)}</p>
    <h3>해설의 근거와 한계</h3>
    <p>주제별로 선별한 문헌 ${refs.length}건의 대상, 확인 범위, 주요 결과와 한계를 기록했습니다. 도감의 해석과 시범은 편집 초안이며 교사 현장 검증은 거치지 않았습니다.</p>
    <a class="flat" href="#${active}/research?all=1${school?'&amp;school='+school:''}">연구 문헌 ${refs.length}건 ${right}</a>
    <p class="fine">/ 키로 현재 화면의 검색을 시작합니다. 성취기준 화면에서는 선택한 범위 안에서 찾고 사고 기능 화면에서는 통합 검색을 엽니다. PDF를 열려면 index.html과 별책 5 파일을 같은 폴더에 보관하세요.</p></div>`;
  modal.showModal();
}

const partsOf=o=>Object.values(o).flat(3).join(' ');
const practiceRows=ids.filter(id=>skills[id].practice).map(id=>{
  const s=skills[id], p=s.practice, sub='학생 수행 비교 · '+id+' · '+s.name;
  return {id:id+'/practice',mark:id,practice:true,label:p.title,sub,main:norm(sub+p.title),
    text:norm([sub,...p.targets.map(n=>id+'.'+n+' '+s.decisions[n-1][0]),...Object.values(p).filter(v=>typeof v==='string')].join(' '))};
});
function exampleFields(examples){
  return Object.fromEntries(Object.entries(examples).map(([level,ex])=>[level,{
    core:[schools[level],ex.focus,ex.setup,ex.material?.text,ex.material?.title,...(ex.material?.lines||[]),
      ex.material?.source,ex.question,ex.reveal?.question,ex.check].filter(Boolean).map(norm),
    voice:[ex.voice].filter(Boolean).map(norm),
    growth:[ex.hint,ex.retry].filter(Boolean).map(norm)
  }]));
}
function exampleMatch(row,q,words){
  if(!row.examples||row.main.includes(q)||norm(row.id).startsWith(q))return;
  let best;
  for(const [level,fields] of Object.entries(row.examples)){
    for(const [key,values] of Object.entries(fields)){
      if(values.includes(q))return {level,key};
      if(!best&&values.some(value=>value.includes(q)))best={level,key};
    }
  }
  if(best)return best;
  // Multi-word searches can include the school name and fragments from different fields.
  for(const [level,fields] of Object.entries(row.examples)){
    const all=Object.values(fields).flat().join('');
    if(!words.every(w=>all.includes(w)))continue;
    const key=['voice','growth'].find(k=>words.some(w=>fields[k].some(x=>x.includes(w))&&!fields.core.some(x=>x.includes(w))));
    return {level,key:key||'core'};
  }
}
// A hit in a teacher note belongs to the basic activity at every school level.
function readingFold(row,q,words){
  if(!row.folds||row.base.includes(q))return;
  const keys=Object.keys(row.folds);
  if(row.text.includes(q))return keys.find(k=>row.folds[k].includes(q));
  const extra=words.filter(w=>!row.base.includes(w));
  if(extra.length)return keys.find(k=>extra.every(w=>row.folds[k].includes(w)));
}
const index=[...reading.searchRows,...practiceRows,...ids.map(id=>{
  const s=skills[id], fields={
    core:[s.knowledge,...s.decisions.flat(),...s.related.flat()].join(' '),
    voice:[s.scene,s.voice,s.shift].join(' '),
    growth:[...s.growth,...s.errors.flat(),s.transfer].join(' ')
  };
  const examples=exampleFields(s.examples);
  const prompts=Object.values(examples).flatMap(fields=>Object.values(fields).flat());
  return {id,label:s.title,sub:id+' · '+categories[id[0]],main:norm([s.name,s.title,categories[id[0]]].join(' ')),fields,examples,
    text:norm(id+s.name+s.title+categories[id[0]]+s.definition+partsOf(fields)+prompts.join(' '))};
}),...standards.map(t=>({id:t.code,label:t.name,sub:t.code+' · '+finder.meta(t),main:norm(t.name+t.statement),text:norm([t.code,t.name,t.grade,t.domain,t.statement,t.explanation,t.desc,t.scope,...Object.values(t.guide),t.review.evidence,t.review.caution,...t.parts.flatMap(p=>p.slice(0,3))].join(' '))}))];
const queries=['학생 수행 비교','사실적 이해','추론적 이해','평가적 이해','감상적 읽기','비판적 읽기','창의적 읽기','초5 읽기','중2 매체','공통국어 1 읽기'];
function find(){
  const raw=query.value.trim(), q=norm(raw), words=raw.split(/\s+/).map(norm);
  if(!q){
    $('#results').innerHTML=`<div class="suggest"><strong>바로 찾기</strong>${queries.map(k=>`<button data-term="${k}">${k}</button>`).join('')}</div><p class="fine">읽기 세부 기능 ${reading.count}개와 사고 기능 36개, 성취기준 257개를 검색합니다. 기준 코드는 ‘6국0201’처럼 붙여 써도 됩니다.</p>`;
    return;
  }
  const matches=new Set(finder.findStandards(raw).map(t=>t.code));
  const score=r=>norm(r.id)===q?0:norm(r.id).startsWith(q)?1:norm(r.label)===q?2:r.main.includes(q)||matches.has(r.id)?3:r.text.includes(q)?4:5;
  const found=index.filter(r=>matches.has(r.id)||r.text.includes(q)||words.every(x=>r.text.includes(x))).sort((a,b)=>score(a)-score(b));
  $('#results').innerHTML=`<p class="result-count" role="status">${found.length?found.length+'개 항목':'일치하는 항목이 없습니다. 낱말이나 기준 코드를 확인하세요.'}</p>
    ${found.map(row=>{
      const detail=score(row)>3&&readingFold(row,q,words);
      const match=score(row)>3&&!detail&&!row.base?.includes(q)&&exampleMatch(row,q,words);
      const example=match?.level;
      const key=example?(match.key==='core'?'':match.key):
        row.fields&&!row.main.includes(q)&&score(row)>1?Object.keys(row.fields).find(k=>norm(row.fields[k]).includes(q)):'';
      const href=row.practice?skillUrl(row.mark,'practice'):row.examples?skillUrl(row.id,key,example||school):'#'+row.id;
      const note=detail==='notes'?' · 교사용 관찰 메모':detail==='setup'?' · 읽기 전 안내':'';
      return `<a href="${href}" class="hit"${detail?` data-reading-hit="${detail}"`:''}>${row.mark?icon(row.mark):row.fields?icon(row.id):svg('M4 4h16v17H4zM8 9h8m-8 4h8m-8 4h4')}
      <span><b>${esc(row.label)}</b><small>${esc(row.sub)}${example?' · '+schools[example]:''}${key?' · '+pages[key]:example?' 질문':note}</small></span>${right}</a>`;
    }).join('')}`;
  $('#results').scrollTop=0;
}
function openSearch(){
  query.value='';find();search.showModal();query.focus();
}
query.addEventListener('input',find);
$('.search-field').onsubmit=e=>{e.preventDefault();$('#results a')?.click()};
$('#open-search').onclick=()=>mode==='map'?connectionMap.search():openSearch();
$('#about').onclick=()=>mode==='map'?connectionMap.help():about();
document.addEventListener('keydown',e=>{
  if(mode==='map'){connectionMap.keydown(e);return}
  if(e.isComposing || e.ctrlKey || e.altKey || e.metaKey || document.body.classList.contains('first-view'))return;
  if(!search.open && !modal.open && e.key==='/' && !e.target.matches('input,select,textarea')){
    e.preventDefault();
    if(mode==='standards'&&finder.input.getClientRects().length){
      finder.input.focus();finder.input.select();
    }else openSearch();
    return;
  }
  if(search.open && ['ArrowUp','ArrowDown'].includes(e.key)){
    const entries=[query,...$('#results').querySelectorAll('a,button')],i=entries.indexOf(document.activeElement);
    e.preventDefault();entries[(i+(e.key==='ArrowDown'?1:-1)+entries.length)%entries.length].focus();
  }
});
function notify(msg){
  clearTimeout(noticeTimer);$('#notice').textContent=msg;
  noticeTimer=setTimeout(()=>$('#notice').textContent='',3500);
}
async function copyLink(button){
  const first=button.dataset.copyFirst;
  const key=$('.skill-practice[open]')?'practice':selectedDecision?'j'+selectedDecision:section;
  const anchor=first||(mode==='standards'?finder.detailUrl(code):mode==='reading'?$('.reading-questions [aria-current]').getAttribute('href'):skillUrl(active,key));
  const url=location.href.split('#')[0]+anchor;
  const label=first?'처음 읽기 주소':'해설 주소';
  try{
    await navigator.clipboard.writeText(url);
    if(!button.isConnected)return;
    const message=location.protocol==='file:'?'이 기기에서 열 수 있는 주소를 복사했습니다.':label+'를 복사했습니다.';
    if(modal.open){
      const status=button.parentElement.querySelector('[role=status]')||document.createElement('span');
      status.setAttribute('role','status');
      button.after(status);
      status.textContent=message;
    }else notify(message);
  }
  catch{
    if(!button.isConnected)return;
    const input=`<input aria-label="${label} 복사" readonly value="${esc(url)}">`;
    if(modal.open){
      // A comparison is already open. Keep both texts and the selected genre in place.
      if(!button.parentElement.querySelector('input'))button.insertAdjacentHTML('afterend',input);
      button.parentElement.querySelector('input').select();
      return;
    }
    modal.className='';modal.innerHTML=dialogHeader(label)+`<div class="modal-inner">${input}</div>`;
    modal.showModal();modal.querySelector('input').select();
  }
}
// Keep previous code bookmarks and the old query-style URLs usable.
function readLocation(){
  const raw=location.hash.slice(1);
  const [path,args='']=raw.split('?');
  let route;
  try{route=decodeURIComponent(path)}catch{route='standards'}
  let [id,key,passageId]=route.split('/');
  let params=new URLSearchParams(args);
  oldItem=false;
  if(path.includes('=')){
    const p=new URLSearchParams(path);
    const requested=p.get('code') || (p.get('item')||'').split('/').pop();
    const skill=(p.get('skill')||p.get('goal')||'').slice(0,2).toUpperCase();
    if(Object.hasOwn(records,requested)||ids.includes(requested)) id=requested;
    else if(ids.includes(skill)) id=skill;
    else if(p.get('view')==='map'||p.get('view')==='skills') id='functions';
    else if(p.get('kind')==='k'||p.get('view')==='curriculum'||['grade','area','track','school','list'].some(k=>p.has(k))){
      id='standards';params=p;
      const course=db.courses.find(c=>c.grade===p.get('grade'));
      if(course)params.set('grade',course.prefix);
      if(db.courses.some(c=>c.counts.length===1&&c.track===p.get('area'))) params.set('track',p.get('area'));
    }else {id='standards';oldItem=true}
  }
  if(!id||id==='home'){
    mode='standards';
    const sample=params.get('sample');
    return {id:'home',params:new URLSearchParams(levels.includes(sample)?{sample}:{})};
  }
  if(id==='map'){
    mode='map';isList=false;
    return {id,params,mapPath:route.slice(4)};
  }
  if(id==='reading'){
    const view=reading.resolve(key,passageId,params);
    mode='reading';
    isList=view.isList;
    return {id,params,...view};
  }
  if(!Object.hasOwn(records,id)&&!ids.includes(id)&&!['functions','standards'].includes(id)){
    oldItem=true;id='standards';
  }
  isList=id==='functions'||id==='standards';
  mode=id==='standards'||Object.hasOwn(records,id)?'standards':'functions';
  if(ids.includes(id))active=id;
  section=Object.hasOwn(pages,key)?key:'core';
  selectedPractice=ids.includes(id)&&key==='practice'&&!!skills[id].practice;
  selectedDecision=ids.includes(id)&&/^j\d+$/.test(key)&&skills[id].decisions[Number(key.slice(1))-1]?Number(key.slice(1)):0;
  return {id,params};
}

function renderSkill(params,focus){
  if(!catalog.querySelector('.matrix')||catalog.dataset.school!==school)skillsIndex();
  catalog.querySelectorAll('.school-nav a').forEach((link,i)=>{
    const level=['',...levels][i];
    link.href=mobile.matches?skillUrl('functions','',level):skillUrl(active,section,level);
  });
  for(const link of catalog.querySelectorAll('.skill-group a')){
    if(link.id==='tile-'+active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  skillBody(params);
  const listOnly=mobile.matches&&isList;
  document.title=(listOnly?'사고 기능':skills[active].title+' · '+pages[section])+' | 문해력 도감';
  if(focus){
    if(listOnly)catalog.focus({preventScroll:true});
    else if(lastResult===active&&!isList)article.querySelector('.tabs [aria-current]')?.focus({preventScroll:true});
    else if(!catalog.contains(document.activeElement)||mobile.matches)article.focus({preventScroll:true});
  }
  article.scrollTop=0;
  if(selectedPractice && !listOnly){
    const example=$('.skill-practice');
    example.scrollIntoView({block:'start'});
    example.querySelector('summary').focus({preventScroll:true});
  }
  if(selectedDecision && !listOnly){
    const target=$('#judge-'+selectedDecision);
    target.classList.add('highlight');
    const from=records[params.get('from')];
    if(from?.parts?.some(([,id,,ns])=>id===active&&ns.includes(selectedDecision))){
      target.querySelector('h3').insertAdjacentHTML('beforebegin',`<a class="return" href="#${from.code}">${back}${from.code} 해설로 돌아가기</a>`);
    }
    target.scrollIntoView({block:'start'});
    target.focus({preventScroll:true});
  }
  if(isList)catalog.scrollTop=0;
  else if(!mobile.matches)revealSelected();
  lastResult=active;
}

function showFirstReading(p,level,revealed=false){
  article.innerHTML=reading.firstReading(p,level,revealed);
  document.title=(revealed?'전체 글 읽기':'처음 읽기')+' | 문해력 도감';
  article.scrollTop=0;
  article.querySelector('h1').focus({preventScroll:true});
  article.querySelector(revealed?'#show-first':'#show-next').onclick=()=>showFirstReading(p,level,!revealed);
}
let lastUrl='';
const mapHost=$('#connection-map');
let connectionMap, mapVisit, visits=0;
function updateMapRoute(hash,mapIndex,push){
  const state={...(push?{}:history.state),mapVisit,mapIndex};
  if(push)history.pushState(state,'',hash);
  else history.replaceState(state,'',hash);
  lastUrl=location.href;
}
function render({focus=false,restore=false,offset=0}={}){
  connectionMap?.rememberPeers();
  lastUrl=location.href;
  const {id,params,key,passage,scope,first,mapPath}=readLocation(), sMode=mode==='standards', inMap=mode==='map';
  const from=records[params.get('from')];
  const requested=params.get('school');
  school=levels.includes(requested)?requested:from?.ids?.includes(active)?schoolOf(from):'';
  let menuSchool=school;
  for(const d of [modal,search])if(d.open)d.close();
  const intro=id==='home';
  for(const [selector,yes] of [['.brand',intro],['#nav-f',!sMode&&!inMap],['#nav-s',sMode&&!intro],['#nav-map',inMap]]){
    if(yes)$(selector).setAttribute('aria-current','page');else $(selector).removeAttribute('aria-current');
  }
  const hist=history.state||{};
  $('#finder').hidden=!sMode;
  catalog.hidden=article.hidden=false;
  window.scrollTo(0,0);
  const mapHelp=inMap?'연결 지도 사용법':'도감 안내';
  $('#open-search').setAttribute('aria-label',inMap?'지도 검색':'통합 검색');
  $('#about').setAttribute('aria-label',mapHelp);
  $('#about span').textContent=mapHelp;
  if(inMap){
    document.body.className='by-map';
    catalog.hidden=article.hidden=true;
    mapHost.hidden=false;
    $('.brand').href='#home';
    $('#nav-s').href='#standards';$('#nav-f').href='#functions';
    $('.skip').href='#connection-map';
    connectionMap??=createConnectionMap(mapHost,db,{navigate,updateMapRoute,go:delta=>history.go(delta)});
    // Map controls can only traverse contiguous entries from this visit.
    const resume=mapVisit && hist.mapVisit===mapVisit;
    if(!resume)mapVisit=performance.timeOrigin+'-'+(++visits);
    connectionMap.show(mapPath,resume?hist.mapIndex:undefined,focus);
    return;
  }
  if(!mapHost.hidden){connectionMap?.hide();mapHost.hidden=true}
  if(first){
    document.body.className='first-view';
    $('.skip').href='#article';
    catalog.hidden=true;
    for(const el of [catalog,modal,$('#results'),$('#announce'),$('#notice')])el.replaceChildren();
    showFirstReading(passage,scope.school);
    return;
  }
  if(sMode){
    const view=finder.read(id,params,intro?'':hist.term||'');
    code=view.current?.code||'';
    school=code?schoolOf(view.current):intro?view.introSchool:view.scope.school==='all'?'':view.scope.school;
    // The first preview in a mixed list is not a choice of school.
    menuSchool=view.selected||view.rows.every(t=>schoolOf(t)===school)?school:'';
    isList=!view.selected;
    document.body.className='by-standard'+(view.home?' home':'')+(intro?' intro':'')+(isList?' is-list':'');
    catalog.hidden=article.hidden=!code;
    catalog.setAttribute('aria-label','성취기준 목록');
    finder.render();
    if(intro&&school){
      for(const a of $('#choices').querySelectorAll('.comprehension-link,a[href="#functions"]')){
        a.href=a.getAttribute('href')+'?school='+school;
      }
    }
    if(oldItem)$('#choices').insertAdjacentHTML('afterbegin','<p class="legacy">이전 자료 주소에서 성취기준 색인으로 이동했습니다.</p>');
    if(code)standardBody();else article.replaceChildren();
    const showingStandard=code&&(!isList||!mobile.matches);
    document.title=intro?'문해력 도감 | 국어 성취기준과 사고 기능':
      (showingStandard?code+' '+records[code].name:'성취기준 찾기')+' | 문해력 도감';
    article.scrollTop=0;
    catalog.scrollTop=offset;
    if(!mobile.matches&&code&&!restore)revealSelected();
    if(focus)(view.selected?article:view.home?$('#finder'):$('#choices')).focus({preventScroll:true});
    lastResult=code;
  }else{
    document.body.className='by-function'+(isList?' is-list':'');
    catalog.setAttribute('aria-label','사고 기능 색인');
    $('#choices').replaceChildren();
    $('#intro-book').replaceChildren();
    $('#intro-examples').replaceChildren();
    $('#finder-title').replaceChildren();
    if(mode==='reading'){
      const listOnly=isList&&mobile.matches;
      const type=reading.modes[key];
      catalog.setAttribute('aria-label',type.name+' 세부 기능');
      catalog.innerHTML=reading.catalog(key,listOnly?null:passage,scope);
      article.innerHTML=reading.body(key,passage,scope);
      document.title=(listOnly?'':passage[key].name+' · ')+type.name+' | 문해력 도감';
      article.scrollTop=catalog.scrollTop=0;
      if(!listOnly&&!mobile.matches){
        const selected=catalog.querySelector('.reading-list [aria-current]');
        if(selected.getBoundingClientRect().bottom>catalog.getBoundingClientRect().bottom)
          selected.scrollIntoView({block:'nearest'});
      }
      if(focus)(listOnly?catalog:article).focus({preventScroll:true});
      lastResult='';
    }else renderSkill(params,focus);
  }
  $('.brand').href=menuSchool?'#home?sample='+menuSchool:'#home';
  $('#nav-f').href=skillUrl('functions','',menuSchool);
  $('#nav-s').href=sMode?'#standards':skillUrl('standards');
  const skipTarget=sMode&&(!code||isList)?(code?'catalog':'finder'):(mobile.matches&&isList?'catalog':'article');
  $('.skip').href='#'+skipTarget;
  if(restore&&hist.position)restorePosition(hist.position);
}

function rememberPosition(sender){
  const details=Array.from(document.querySelectorAll('main details'));
  const position={
    y:window.scrollY, list:catalog.scrollTop, examples:$('.reading-list')?.scrollTop, article:article.scrollTop,
    id:sender?.id, href:sender?.getAttribute('href'),
    open:details.flatMap((el,i)=>el.open?[i]:[])
  };
  history.replaceState({...history.state,position},'');
}
function restorePosition(pos){
  document.querySelectorAll('main details').forEach((d,i)=>{d.open=pos.open.includes(i)});
  const el=(pos.id&&document.getElementById(pos.id))||
    (pos.href&&Array.from(document.querySelectorAll('main a')).find(a=>a.getAttribute('href')===pos.href&&a.getClientRects().length));
  catalog.scrollTop=pos.list;
  if(pos.examples!==undefined&&$('.reading-list'))$('.reading-list').scrollTop=pos.examples;
  article.scrollTop=pos.article;
  window.scrollTo(0,pos.y);
  if(el)el.focus({preventScroll:true});
}
function navigate(hash,sender,{term=''}={}){
  const pick=sender?.closest('.school-nav,.lesson-schools');
  const target=pick?(catalog.contains(pick)?'#catalog .school-nav':pick.matches('.lesson-schools')?'.reading-lesson .lesson-schools':'#article .school-nav'):'';
  const questionTop=sender?.closest('.reading-questions')?.getBoundingClientRect().top;
  const fromList=!!sender?.dataset.code && isList;
  const offset=sender?.dataset.code?catalog.scrollTop:0;
  const fromStandard=mode==='standards'&&sender?.closest('.parts')?code:'';
  if(mode!=='map'&&!document.body.classList.contains('first-view'))rememberPosition(sender);
  history.pushState({term,fromList,fromStandard,fromReading:sender?.matches('.first-link')},'',hash);
  render({focus:true,offset});
  if(sender?.dataset.readingHit){
    const detail=article.querySelector('.reading-'+sender.dataset.readingHit);
    detail.open=true;
    detail.scrollIntoView({block:'center'});
    detail.querySelector('summary').focus({preventScroll:true});
  }
  if(target){
    const selected=$(target+' [aria-current]');
    selected?.focus({preventScroll:true});
    (selected?.closest('.reading-lesson,.school-examples')||selected)?.scrollIntoView({block:'nearest'});
  }
  if(questionTop!==undefined){
    const question=$('.reading-questions [aria-current]');
    const questions=question.parentElement;
    // Keep the questions in view with enough room to start reading the new example.
    const start=article.getBoundingClientRect().top;
    const maxTop=start+Math.max(0,article.clientHeight-questions.offsetHeight-185);
    const top=Math.max(start,Math.min(questionTop,maxTop));
    article.scrollTop+=questions.getBoundingClientRect().top-top;
    const hidden=question.getBoundingClientRect().bottom-article.getBoundingClientRect().bottom;
    if(hidden>0)article.scrollTop+=hidden+65;
    question.focus({preventScroll:true});
    $('#announce').textContent=$('.reading-page h1').textContent+' · 교사 사고구술이 바뀌었습니다.';
  }
}
document.addEventListener('change',e=>{
  if(e.target.id==='reading-focus'){
    navigate('#'+e.target.value,e.target);
    $('#reading-focus').focus({preventScroll:true});
  }
  if(e.target.matches('.ref-tools select'))showSources();
});
document.addEventListener('input',e=>{if(e.target.id==='ref-query')showSources()});
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a,dialog');if(!el)return;
  if(el.tagName==='DIALOG' && e.target===el){
    const rect=el.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)el.close();
  }
  if(el.matches('[data-close]'))el.closest('dialog').close();
  if(el.matches('[data-copy],[data-copy-first]'))copyLink(el);
  if(el.matches('[data-jump]')){
    const heading=document.getElementById(el.dataset.jump);
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start'});
  }
  if(el.matches('[data-term]')){query.value=el.dataset.term;find();query.focus()}
  if(el.id==='compare')compareStandards();
  if(el.id==='compare-genre')reading.compare(el.dataset.mode,el.dataset.passage,el.dataset.school);
  if(el.matches('[data-sample]')){
    const y=window.scrollY, term=finder.input.value;
    history.replaceState(history.state,'','#home?sample='+el.dataset.sample);
    render();
    finder.input.value=term;
    $('#clear').hidden=!term;
    $('.sample-picker [aria-pressed=true]').focus({preventScroll:true});
    $('#announce').textContent=schools[school]+' 예시 · '+$('.sample-left strong').textContent+' · '+$('.sample-right strong').textContent;
    window.scrollTo(0,y);
  }
  if(!el.matches('a[href^="#"]')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const href=el.getAttribute('href');
  if(el.matches('.skip')){$(href).focus();return}
  if(search.open)search.close();if(modal.open)modal.close();
  if((el.id==='back'&&history.state?.fromList)||
     (el.matches('.teacher-return')&&history.state?.fromReading)||
     (el.matches('.return')&&history.state?.fromStandard===href.slice(1))){
    history.back();return;
  }
  const term=el.hasAttribute('data-keep')?history.state?.term||'':'';
  navigate(href,el,{term});
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>render({restore:true}));
window.addEventListener('hashchange',()=>{if(location.href!==lastUrl)render({focus:true})});
// Resizing a projected page should keep its current step. Reopening it starts over.
mobile.addEventListener('change',()=>{
  if(mode!=='map'&&!document.body.classList.contains('first-view'))render({offset:catalog.scrollTop});
});
window.addEventListener('pageshow',e=>{
  if(e.persisted&&document.body.classList.contains('first-view'))render();
});
render();
})();
