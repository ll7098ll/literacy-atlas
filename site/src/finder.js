// The overview, list and detail share the same filters. Free text only lives
// in the current tab's history, never in a copied URL.
function createFinder(db, { $, esc, svg, icon, right, select, records, mobile, navigate }) {
  const {areas, skills, marks, readingTypes} = db;
  const readingFilters = {...readingTypes,...readingTypes.evaluative.branches};
  const filtersById = {...readingFilters,...skills};
  const relatedIds = k=>[...(k.reading||[]),...k.ids];
  const ix = StandardIndex(db);
  const {schools, tracks, byGrade, total, sum, atSchool, gradeLabel, nameOf, meta, scopeText} = ix;
  const areaIcons = ['A4','S1','B4','C3','D4','S4'];
  const arrow = svg('M3 12h17m-7-7 7 7-7 7');
  const input = $('#q'), clear = $('#clear'), choices = $('#choices');
  const intro = createIntro(db, ix, {esc, svg, icon, right, records});
  let view;

  function url({scope={}, skill='', code='', list=false} = {}) {
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries(scope)) {
      if (value && value !== 'all') p.set(key, value);
    }
    if (skill) p.set('skill', skill);
    if (list && !scope.area && !scope.grade && !scope.track && !scope.kind && !skill) p.set('list','1');
    return '#'+(code || 'standards')+(p.size ? '?'+p : '');
  }
  const link = (scope, text, label='', list=false) =>
    `<a href="${esc(url({scope,list}))}"${label ? ' aria-label="'+esc(label)+'"' : ''}>${text}</a>`;
  const schoolScope = school => school === 'all' ? {} : {school};

  function read(id, params, term) {
    let scope = ix.normalizeScope(Object.fromEntries(params));
    let skill = Object.hasOwn(filtersById,params.get('skill')) ? params.get('skill') : '';
    const requested = records[id];
    // A bare code from a bookmark or a concept page opens its natural group.
    if (requested && (!params.size || !ix.within(requested,scope) || (skill&&!relatedIds(requested).includes(skill)))) {
      const c = byGrade.get(requested.grade);
      scope = ix.normalizeScope({grade:c.prefix, area:requested.domain});
      term = ''; skill = '';
    }
    const home = !requested && !params.has('list') && !scope.grade && !scope.track && !scope.kind && !scope.area && !skill && !term;
    const {matches,process} = home ? {matches:[]} : ix.search(scope,term);
    const rows = skill ? matches.filter(k=>relatedIds(k).includes(skill)) : matches;
    const selected = requested && rows.includes(requested) ? requested : null;
    view = {intro:id==='home', introSchool:params.get('sample')||'', home, scope, skill, term, process, matches, rows, selected, current:selected || rows[0]};
    return view;
  }

  function overview(school) {
    const ranged = atSchool(school), base = ranged.filter(c=>!c.elective);
    const electives = ranged.filter(c=>c.elective), scope = schoolScope(school);
    const schoolHelp = {
      primary:'1~2학년, 3~4학년, 5~6학년으로 나누어 기준을 살펴보세요.',
      middle:'중학교 1~3학년은 한 학년군입니다. 수업할 영역을 골라 보세요.',
      high:'고등학교는 학년 대신 공통국어 1·2와 선택 과목으로 기준을 찾습니다.'
    };
    const teaching = school==='all'?'':`<div class="school-tools">
      <p>${schoolHelp[school]}</p>
      <nav aria-label="${schools[school]} 수업 예시">
        <a href="#reading/literal?school=${school}">읽기 이해 ${right}</a>
        <a href="#functions?school=${school}">사고 기능 ${right}</a>
      </nav></div>`;
    const tabs = Object.entries(schools).map(([key,label])=>
      `<a href="${url({scope:schoolScope(key)})}"${key===school?' aria-current="page"':''}>${label} <small>${sum(atSchool(key))}</small></a>`
    ).join('');
    const areaTotal = i => base.reduce((n,c)=>n+c.counts[i],0);
    const areaName = (a,i) => icon(areaIcons[i])+a;
    const head = areas.map((area,i)=>`<th scope="col">${link({...scope,area},areaName(area,i),schools[school]+' '+area+' 영역 '+areaTotal(i)+'개')}</th>`).join('');
    const cellName = (c,area,i) => nameOf(c)+' '+area+' 성취기준 '+c.counts[i]+'개';
    const matrix = [...new Set(base.map(c=>c.school))].map(level=>{
      const courses=base.filter(c=>c.school===level);
      const rows=courses.map((c,j)=>{
        const row={grade:c.prefix};
        return `<tr>
          ${j?'':'<th scope="rowgroup" rowspan="'+courses.length+'">'+link({school:level},schools[level],schools[level]+' 색인')+'</th>'}
          <th scope="row">${link(row,gradeLabel(c),nameOf(c)+' 전체 '+total(c)+'개')}</th>
          ${areas.map((area,i)=>`<td>${link({...row,area},c.counts[i],cellName(c,area,i))}</td>`).join('')}
          <td>${link(row,total(c),nameOf(c)+' 합계 '+total(c)+'개')}</td>
        </tr>`;
      });
      return '<tbody>'+rows.join('')+'</tbody>';
    }).join('');

    const tiles = c=>`<div class="tilegrid">${areas.map((area,i)=>{
      const n=c?c.counts[i]:areaTotal(i);
      return link(c?{grade:c.prefix,area}:{...scope,area},areaName(area,i)+'<b>'+n+'</b>',
        c?cellName(c,area,i):schools[school]+' '+area+' 영역 '+n+'개');
    }).join('')}</div>`;
    const mobileGroups=base.map(c=>`<section class="tiles">
      <h3>${link({grade:c.prefix},nameOf(c)+'<small>전체 '+total(c)+'개</small>'+right)}</h3>${tiles(c)}
    </section>`).join('');
    const kindLink=(kind,count)=>link({school:'high',kind},'전체 '+count+'개 '+right, '고등학교 '+(kind==='common'?'공통':'선택')+' 과목 전체 '+count+'개');
    const tracksHtml=electives.length?`<div class="sectitle"><h2>고등학교 선택 과목</h2>${kindLink('elective',sum(electives))}</div>
      <div class="trackgrid">${tracks.map(track=>{
        const cs=electives.filter(c=>c.track===track);
        return `<section class="track">
          <h3>${link({track},track+' <small>'+sum(cs)+'</small>'+arrow,track+' 전체 '+sum(cs)+'개')}</h3>
          ${cs.map(c=>link({grade:c.prefix},c.grade+' <b>'+total(c)+'</b>'+right,track+' '+c.grade+' '+total(c)+'개')).join('')}
        </section>`;
      }).join('')}</div>`:'';
    return `<div class="school-line">
      <nav class="tabs" aria-label="학교급">${tabs}</nav>
      ${link(scope,(school==='all'?'전체':schools[school])+' 목록 '+arrow,'',true)}
    </div>
    ${teaching}
    <div class="sectitle">${school==='high'
      ?'<h2>고등학교 공통 과목</h2>'+kindLink('common',sum(base))
      :'<h2>학년(군)·영역별 찾기</h2><p class="matrix-help">학년군과 영역이 만나는 숫자를 누르면 해당 기준이 열립니다.</p>'}</div>
    <table aria-label="국어와 공통국어 학년군 및 영역별 성취기준 수">
      <thead><tr><th scope="col">학교급</th><th scope="col">학년(군)·과목</th>${head}<th scope="col">계</th></tr></thead>
      ${matrix}
    </table>
    <div class="mobile">
      ${base.length>1?'<details><summary>'+(school==='high'?'영역별로 공통국어 1·2 함께 보기':'영역별로 여러 학년 보기')+'</summary>'+tiles(null)+'</details>':''}
      ${mobileGroups}
    </div>
    ${tracksHtml}`;
  }

  function results() {
    const {scope,skill,term,rows,matches} = view;
    const counts = new Map();
    for (const row of matches) for (const id of relatedIds(row)) counts.set(id,(counts.get(id)||0)+1);
    const available = Object.keys(filtersById).filter(id=>counts.has(id)||id===skill)
      .map(id=>[id,filtersById[id].name+(readingFilters[id]?' 예시':'')+' ('+(counts.get(id)||0)+')']);
    const filters = available.length ? select('skill','관련 사고 기능으로 좁히기',available,skill,'사고 기능 전체') : '';
    const label=term && scope.school==='all' && !scope.area ? '검색 결과' : scopeText(scope);
    let hint='';
    const areaCount=rows.filter(t=>t.domain==='문학').length;
    const courseCount=rows.filter(t=>t.grade==='문학').length;
    if(/문\s*학$/.test(term)&&areaCount&&courseCount&&areaCount+courseCount===rows.length){
      const school=rows.every(t=>byGrade.get(t.grade).school==='high')?'high':'all';
      const areaUrl=url({scope:{school,area:'문학'},skill});
      const courseUrl=url({scope:{grade:byGrade.get('문학').prefix},skill});
      hint=`${ix.isHighYear(term)?'학년 구분 없이 ':''}두 범위에서 찾았습니다.
        <a href="${esc(areaUrl)}">문학 영역 ${areaCount}개 ${right}</a>
        <a href="${esc(courseUrl)}">고등학교 선택 과목 문학 ${courseCount}개 ${right}</a>`;
    }else if(ix.isHighYear(term)){
      hint=`고등학교는 학년을 구분하지 않고 과목별로 검색합니다. ${link({school:'high'},'과목 고르기 '+right)}`;
    }
    let html = `<div class="browse">
      <h2>${label} <span id="total">${rows.length}개</span></h2>
      <div class="actions">${filters}
        <a href="${url({scope:schoolScope(scope.school)})}">${svg('M3 4h18v16H3zM3 10h18M3 15h18M10 4v16')}조건 변경</a>
        <a href="#standards" id="reset">전체 초기화</a>
      </div>
      ${hint?`<p class="school-hint">${hint}</p>`:''}
    </div>`;
    if (!rows.length) {
      const scoped=scope.school!=='all'||scope.area||skill;
      html+=`<div class="no-results"><h2>해당하는 성취기준이 없습니다.</h2>
        <p>검색어나 선택한 범위를 바꿔 보세요.</p><div class="actions">
        ${term?'<button data-clear>검색어 지우기</button>':''}
        ${scoped?'<a data-keep href="#standards?list=1">전체에서 다시 찾기 '+arrow+'</a>':''}
        </div></div>`;
    }
    return html;
  }

  function rowHtml(k) {
    const {scope,skill,current,selected}=view;
    const href=url({scope,skill,list:true,code:k.code});
    return `<a class="row" data-code="${k.code}" data-keep href="${esc(href)}"${k===current&&(selected||!mobile.matches)?' aria-current="true"':''}>
      ${marks[k.code]}
      <span><span class="row-meta"><b>${k.code}</b> ${meta(k)}</span>${esc(k.statement)}</span>
    </a>`;
  }

  function render() {
    const {home,scope,term,rows,selected}=view;
    const title=home||!rows.length||(mobile.matches&&!selected)?'h1':'div';
    $('#finder-title').innerHTML=view.intro?intro.title:`<${title}>성취기준 찾기</${title}>`;
    for(const [id,content] of [['intro-examples',intro.examples],['intro-book',view.intro?intro.bookFor(view.introSchool):'']]){
      const box=$('#'+id);
      box.hidden=!view.intro;
      box.innerHTML=view.intro?content:'';
    }
    const context=scopeText(scope);
    input.value=term;
    input.placeholder=scope.school==='all'&&!scope.area?'코드, 원문, 학년·과목·영역 검색':'선택한 범위에서 코드·원문 검색';
    input.setAttribute('aria-label',context+'에서 성취기준 검색');
    clear.hidden=!term;
    choices.innerHTML=view.intro?intro.directory:home?overview(scope.school):results();
    $('#catalog').innerHTML=rows.length?`<div id="standard-list">${rows.map(rowHtml).join('')}</div>`:'';
    $('#announce').textContent=view.intro?'문해력 도감 첫 화면':home?schools[scope.school]+' 성취기준 색인':context+' 성취기준 '+rows.length+'개';
  }

  function search(term, sender=input) {
    const {scope,skill}=view;
    const exact=ix.exactCode(term);
    const code=exact&&ix.within(records[exact],scope)&&(!skill||relatedIds(records[exact]).includes(skill))?exact:'';
    navigate(url({scope,skill,list:true,code}),sender,{term});
  }
  $('#intro-examples').onclick=e=>{
    const button=e.target.closest('button');
    if(button)search(button.textContent,button);
  };
  $('#standard-search').onsubmit=e=>{e.preventDefault();search(input.value.trim());};
  input.oninput=()=>{clear.hidden=!input.value;};
  input.addEventListener('search',()=>{if (!input.value && view.term) clear.click();});
  clear.onclick=()=>{
    if(view.term)search('');
    input.value='';clear.hidden=true;input.focus();
  };
  choices.onclick=e=>{if(e.target.closest('[data-clear]')) clear.click();};
  choices.onchange=e=>{
    if(e.target.id==='skill'){
      navigate(url({scope:view.scope,skill:e.target.value,list:true}),e.target,{term:view.term});
      $('#skill')?.focus({preventScroll:true});
    }
  };
  return {
    read, render, meta, input, schools,
    schoolOf:t=>byGrade.get(t.grade).school,
    findStandards:query=>ix.find({},query),
    readingType:()=>readingFilters[view.skill]?view.skill:view.process||'',
    listUrl:()=>url({scope:view.scope,skill:view.skill,list:true}),
    detailUrl:code=>url({scope:view.scope,skill:view.skill,code,list:true})
  };
}
