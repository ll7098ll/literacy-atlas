(() => {
  'use strict';
  const {names,esc,icon,mark,meta,jump,links,paper,section,fold,para,pair,quote,button}=window.UI;
  const {byKey,bySkill,byGoal,search,grades,areas,matches,items,stepFor}=window.atlasSearch;
  const {d,books,curriculum}=window.ATLAS;
  const areaOptions=grade=>{
    const c=curriculum.courses.find(c=>c.grade===grade);
    return !c?areas:c.counts.length===1?[c.track]:curriculum.areas;
  };
  const $=selector=>document.querySelector(selector);
  const app=$('#app'), sidebar=$('#sidebar'), drawer=$('#drawer'), results=$('#results'),
    detail=$('#detail'), toolbar=$('#toolbar'), popup=$('#popup'), input=$('#query');
  const compact=matchMedia('(max-width: 820px)'), narrow=matchMedia('(max-width: 1090px)');
  const storeKey='literacy-bookmarks-v1';
  let saved=new Set();
  try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(k=>byKey.has(k)))}catch{}
  // v1 keeps its existing list of keys. Store only the last learning context for each saved standard.
  const contextKey=storeKey+'-skills', contexts=new Map();
  try{
    for(const [key,source] of JSON.parse(localStorage.getItem(contextKey)||'[]')){
      if(!saved.has(key)||!source||!bySkill.has(source.skill))continue;
      const view=window.Inquiry.normalize(source);
      if('k/'+view.code===key)contexts.set(key,{view:'skills',...view});
    }
  }catch{}
  let editing=false, state, current, toastTimer, lastQuery='', base=search(''), listing=[];
  const extra=['p','b','a','f','i'], types=['all','k','s','r','w','l','t','o'];
  const filters=['align','grade','area','group','genre','organization','mode'];
  const mapUI=window.LiteracyMap, mapRoot=$('#atlasMap'), inquiry=$('#inquiry');
  const onInquiry=()=>state.view==='skills'||state.view==='compare';
  const canAlign=id=>bySkill.has(id)||byGoal.has(id);
  const parentSkill=id=>byGoal.get(id)?.skill||id;
  const defaults={code:'',part:'',pane:'',set:'',left:'',right:'',aim:0,kind:'k',q:'',item:'',origin:'',step:0,view:'list',station:'',skill:'',goal:'',from:'',chart:'',saved:'',grid:'',sort:'',...Object.fromEntries(filters.map(k=>[k,'']))};
  const readURL=()=>{
    const p=new URLSearchParams(location.hash.slice(1)), s={...defaults};
    for(const k of Object.keys(s))if(p.has(k))s[k]=p.get(k);
    if(!p.has('q')&&history.state?.q)s.q=history.state.q;
    if(!Object.hasOwn(names,s.kind))s.kind='k';
    if(s.area==='독서와 작문'){s.grade='독서와 작문';s.area=''}
    if(!grades.includes(s.grade))s.grade='';
    if(!areaOptions(s.grade).includes(s.area))s.area='';
    if(!byKey.has(s.item))s.item='';
    if(!p.has('kind') && (s.item||s.q))s.kind=s.q?'all':s.item[0];
    if(s.kind!=='k'||!canAlign(s.align))s.align='';
    if(!bySkill.has(s.origin)&&!byGoal.has(s.origin)&&!byKey.has('k/'+s.origin))s.origin='';
    if(s.item&&!p.has('view'))s.view='detail';
    if(!p.has('view')&&!s.item&&!s.q&&!s.saved&&s.kind==='k'&&!s.grid&&!s.sort&&!filters.some(k=>s[k]))s.view=p.has('kind')||s.skill||s.goal||s.chart||s.station?'map':'skills';
    if(s.view==='skills')return {...defaults,view:'skills',...window.Inquiry.normalize(s)};
    if(s.view==='compare')return {...defaults,view:'compare',...window.CompareStudy.normalize(s)};
    if(!Object.hasOwn(mapUI.nodes,s.station))s.station='';
    if(!mapUI.stationOf(s.skill))s.skill='';
    if(!['stages','goals'].includes(s.chart))s.chart='';
    if(!window.goalMap.skillOf(s.goal))s.goal='';
    if(s.goal&&s.view==='map'){s.chart='goals';s.skill=window.goalMap.skillOf(s.goal)}
    if(s.view==='map'&&!s.skill&&s.station&&!p.has('chart'))s.chart='stages';
    if(!mapUI.nodes[s.from]?.n)s.from='';
    if(s.view==='map')s.station=mapUI.stationOf(s.skill)||s.station||'A';
    s.step=Number(s.step)||0;
    s.q=s.q.slice(0,150);
    return s;
  };
  const hash=s=>{
    const params=new URLSearchParams();
    for(const k of Object.keys(defaults))if(s[k] && (k==='kind'||k==='view'||s[k]!==defaults[k]))params.set(k,s[k]);
    if(s.view==='map'&&!s.chart&&!s.skill){params.delete('station');params.delete('from')}
    // Keep student utterances out of shared URLs, including links in result lists.
    params.delete('q');
    return '#'+params.toString();
  };
  function toast(text){
    $('#toast').textContent=text;
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('#toast').textContent='',2600);
  }
  const options=(values,current)=>values.map(v=>{
    const [key,label]=Array.isArray(v)?v:[v,v];
    return `<option value="${esc(key)}" ${key===current?'selected':''}>${esc(label)}</option>`;
  }).join('');
  function filterSelect(key,label,all,values){
    return `<label class="filter-select"><strong>${label}</strong><span><select data-filter="${key}" aria-label="${label}">${options([['',all],...values],state[key])}</select>${icon('down',15)}</span></label>`;
  }
  const inType=x=>state.kind==='all'||state.kind===x.kind;
  const groupKeys=['group','genre','organization','mode'];
  const groupNames={group:'글 묶음',genre:'장르',organization:'조직 방식',mode:'매체'};
  const groupOf=x=>['r','w','t'].includes(x.kind)?byKey.get('r/'+x.id).raw:x.kind==='s'?{group:x.raw.area}:x.raw;
  const groupMatch=(x,s=state)=>(!s.align||x.raw.thinking?.some(m=>m.skill===s.align||m.goal===s.align)) &&
    groupKeys.every(k=>!s[k]||groupOf(x)[k]===s[k]);
  const showMeta=x=>meta(x).filter(Boolean).map(esc).join('<em>·</em>');
  function getResults(){
    if(lastQuery!==state.q){lastQuery=state.q;base=search(lastQuery)}
    const pool=state.saved?base.filter(x=>saved.has(x.key)):base;
    const filtered=pool.filter(x=>matches(x,state.grade,state.area));
    const selected=pool.filter(x=>inType(x)&&groupMatch(x));
    listing=selected.filter(x=>matches(x,state.grade,state.area));
    const collator=new Intl.Collator('ko',{numeric:true});
    if(state.sort)listing.sort((a,b)=>collator.compare(state.sort==='title'?a.title:a.id,state.sort==='title'?b.title:b.id));
    current=byKey.get(state.item)||listing[0];
    if(!state.item)state.step=stepFor(current,state.q);
    return {filtered,selected};
  }
  function filterUI({filtered,selected}){
    const sideTop=sidebar.scrollTop, focused=document.activeElement;
    const focusKey=sidebar.contains(focused)?['area','kind','filter','action'].find(k=>k in focused.dataset):null;
    const typeButton=c=>{
      const n=c==='all'?filtered.length:c==='k'&&state.align?listing.length:filtered.filter(x=>x.kind===c).length;
      return `<button data-kind="${c}" aria-pressed="${c===state.kind}">${icon(c,18)}${names[c]}<small>${n}</small></button>`;
    };
    const areaButton=a=>{
      const n=selected.filter(x=>matches(x,state.grade,a)).length;
      return `<button data-area="${a}" aria-pressed="${state.area===a}">${a||'전체 영역'}<small>${n}</small></button>`;
    };
    let second='';
    if(state.kind==='k')second=filterSelect('align','연결된 사고 기능','전체 사고 기능',d.skills.flatMap(s=>[
      [s.id,s.id+' · '+s.title],...(s.id===parentSkill(state.align)?s.subgoals.map(id=>[id,'　'+id+' · '+byGoal.get(id).name]):[])
    ]));
    if(['r','w','t'].includes(state.kind))second=groupKeys.map(k=>filterSelect(k,groupNames[k],'전체 '+groupNames[k],[...new Set(d.teaching.genre_cases.map(x=>x[k]))])).join('');
    if(state.kind==='s')second=filterSelect('group','사고 기능 지도','전체 9영역',d.areas.map(a=>[a.id,a.id+' · '+a.title]));
    if(state.kind==='o')second=filterSelect('group','관찰 상황','전체 상황',[...new Set(items.filter(x=>x.kind==='o').map(x=>x.obs.group))]);
    const prior=sidebar.querySelector('details')?.open;
    sidebar.innerHTML=`<div class="sidehead"><h2>자료 유형</h2><button data-action="reset" class="reset">${icon('reset',14)}초기화</button></div>
      <div class="filters">${types.map(typeButton).join('')}
      <details ${prior||extra.includes(state.kind)||state.q&&filtered.some(x=>extra.includes(x.kind))?'open':''}><summary>더 많은 자료 ${icon('down',14)}</summary>${extra.map(typeButton).join('')}</details></div>
      <div class="refine">${second}${filterSelect('grade','학년군 · 과목','전체 학년군 · 과목',grades)}</div>
      <div class="filters areas"><h3>영역 · 선택 유형</h3>${['',...areaOptions(state.grade)].map(areaButton).join('')}</div>
      <footer>2022 개정 국어과<br>성취기준 ${curriculum.standards.length}개 전체 수록<button data-action="curriculum">교육과정 한눈에 보기 ${icon('right',13)}</button><button data-action="help">도감 사용법 ${icon('right',13)}</button></footer>`;
    sidebar.scrollTop=sideTop;
    if(focusKey)sidebar.querySelector('[data-'+focusKey+'="'+focused.dataset[focusKey]+'"]')?.focus({preventScroll:true});
    $('#drawerDone').textContent=listing.length+'개 결과 보기';
  }
  function matchLine(x){
    if(state.grid)return '';
    const line=(label,body)=>'<span class="match"><b>'+esc(label)+'</b> · '+esc(body)+'</span>';
    if(state.saved&&contexts.has(x.key)){
      const view=contexts.get(x.key);
      const name=byKey.get('s/'+view.skill).title;
      const label=view.pane==='practice'?'다른 글로 연습':view.pane==='goals'?'세부 목표':
        window.Inquiry.parts(x.raw)[view.part]?.phrase||'별도 연습';
      return line(view.skill+' · '+name,label);
    }
    const query=state.q.trim().normalize('NFKC').replace(/[\[\]]/g,'').toLowerCase();
    if(x.kind==='k'){
      const entries=x.raw.thinking.filter(m=>state.align?m.skill===state.align||m.goal===state.align:
        query && ([m.skill,m.goal].some(id=>id?.toLowerCase()===query)||m.name.replace(/\s/g,'').includes(query.replace(/\s/g,''))));
      if(entries.length)return line(entries.every(m=>m.goal)?'연습 목표':'세부 기능',entries.map(m=>m.name).join(' · '));
      if(x.raw.related_skills.some(id=>id.toLowerCase()===query))return line('수업 활동 연계',query.toUpperCase());
    }
    if(x.kind==='s'&&!query)return line('성취기준 '+bySkill.get(x.id).length+'개',x.raw.subgoals.map(id=>byGoal.get(id).entry.name).join(' · '));
    if(!query||x.title.toLowerCase().includes(query))return '';
    const code=x.standards.find(c=>c.toLowerCase()===query);
    if(code&&x.kind==='s'){
      const linked=bySkill.get(x.id).find(r=>r.standard.code===code);
      return linked ? line(code,linked.entries.map(m=>m.name).join(' · ')) : line('수업 활동 연계',code);
    }
    if(code&&x.kind!=='k')return line(x.via?x.via+'로 연결':'직접 연결',code);
    const n=stepFor(x,query);
    if(n&&x.kind==='s')return line('세부 목표',d.subgoals.find(s=>s.id===x.raw.subgoals[n-1]).behavior);
    if(n&&x.kind==='w')return line('쓰기 '+n+'단계',x.raw.stages[n-1].title);
    if(n&&x.kind==='r'&&!query.includes('후문'))return line('읽기 '+n+'단계',x.raw.reading_route[n-1].operation);
    const terms=query.split(/\s+/).filter(t=>t.length>=2);
    const has=value=>typeof value==='string'&&terms.length&&terms.some(t=>value.toLowerCase().includes(t));
    for(const [label,value] of [['성취기준',x.raw.statement],['학생의 말',x.raw.student_response],['교사 질문',x.raw.prompt||x.raw.question],['활동',x.raw.task||x.raw.goal||x.raw.material],['본문',x.raw.text],['수업 초점',x.raw.summary],['해설',x.raw.explanation]]){
      if(has(value)){
        const at=terms.map(t=>value.toLowerCase().indexOf(t)).filter(n=>n>=0).sort((a,b)=>a-b)[0];
        return line(label,at>16?'… '+value.slice(at-10):value);
      }
    }
    return '';
  }
  function catalog(){
    const has=filters.filter(k=>state[k]);
    const chip=k=>k==='saved'?'책갈피만':k==='align'?state.align+' · '+(byGoal.get(state.align)?.name||byKey.get('s/'+state.align).title):
      k==='group'&&state.kind==='s'?d.areas.find(x=>x.id===state.group)?.title:state[k];
    const heading=state.saved?'책갈피':state.q&&state.kind==='all'?'검색 결과':names[state.kind];
    const mobile=`<button class="filter-open" data-action="filters" aria-label="자료 유형과 필터">${icon('filter',16)}필터${has.length||''}</button>`;
    toolbar.innerHTML=`<div class="tools"><h2>${heading}<small>${listing.length}</small></h2>${mobile}
      <label class="sort">${state.sort==='title'?'가나다순':state.sort==='code'?'코드순':state.q?'관련순':'추천순'}${icon('down',14)}
      <select id="sort" aria-label="정렬">${options([['',state.q?'관련순':'추천순'],['title','가나다순'],['code','코드순']],state.sort)}</select></label>
      <div class="views"><button data-view="list" aria-pressed="${!state.grid}" aria-label="목록 보기" title="목록 보기">${icon('list',18)}</button><button data-view="grid" aria-pressed="${!!state.grid}" aria-label="그림 색인" title="그림 색인">${icon('grid',17)}</button></div></div>
      ${has.length||state.saved?`<div class="chips">${(state.saved?['saved']:[]).concat(has).map(k=>`<button data-remove="${k}">${esc(chip(k))}${icon('x',14)}</button>`).join('')}</div>`:''}`;
    results.className=state.grid?'grid':'';
    results.innerHTML=listing.length?listing.map(x=>`<a class="result" href="${hash((state.saved&&contexts.get(x.key))||{...state,item:x.key,origin:'',view:'detail',step:stepFor(x,state.q)})}" data-result="${x.key}" ${x.key===current.key?'aria-current="true"':''}>
      ${mark(x)}<span class="r-copy"><strong>${esc(x.title)}</strong><small>${showMeta(x)}</small>${matchLine(x)}</span>
      ${saved.has(x.key)?icon('bookmark',17):icon('right',17)}</a>`).join(''):empty(chip);
    $('#announcer').textContent=heading+' '+listing.length+'개';
  }
  function empty(chip){
    if(state.saved&&!saved.size)return `<div class="empty">${icon('bookmark',32)}<h3>아직 책갈피가 없어요</h3><p>자료를 열고 책갈피 아이콘을 누르면 여기에 모입니다.</p><button class="btn" data-action="home">자료 찾기</button></div>`;
    const suggestions=['saved',...filters].filter(k=>state[k]).map(k=>{
      const trial={...state,[k]:''};
      const count=base.filter(x=>(!trial.saved||saved.has(x.key))&&inType(x)&&
        groupMatch(x,trial)&&matches(x,trial.grade,trial.area)).length;
      return count?`<button class="btn" data-remove="${k}">${esc(chip(k))} 해제 · ${count}개</button>`:'';
    }).join('');
    const reset=base.length?`<button class="btn" data-action="reset">전체 자료에서 보기 · ${base.length}개</button>`:'';
    return `<div class="empty">${icon('search',32)}<h3>일치하는 자료가 없어요</h3>
      <p>${base.length?'검색어는 그대로 두고 조건을 바꿔 보세요.':'“'+esc(state.q)+'”에서 핵심 낱말만 남겨 보세요.'}</p>
      ${suggestions||reset}<button class="btn" data-action="observations">학생 반응에서 찾기</button></div>`;
  }
  const foldState=()=>[...detail.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[]);
  function snapshot(nextView){
    if(onInquiry())return {top:state.view==='compare'?inquiry.scrollTop:$('.iq-main').scrollTop,
      menu:$('.iq-scroll')?.scrollTop||0,folds:[...inquiry.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[])};
    // On phones return from a standard to its open panel. Between map nodes
    // return to the map itself so the previous node is visible again.
    if(state.view==='map')return {mapTop:mapRoot.scrollTop,panelTop:$('#mapPanel')?.scrollTop||0,inspect:nextView!=='map'&&mapRoot.classList.contains('inspect'),...window.goalMap.snapshot()};
    return {list:results.scrollTop,top:detail.scrollTop,folds:foldState(),hint:!!detail.querySelector('[data-action="hint"][aria-pressed="true"]')};
  }
  const remember=nextView=>history.replaceState({...history.state,...snapshot(nextView)},'');
  function renderDetail(restore={}){
    const x=current;
    if(!x){document.title='자료 찾기 · 문해력 도감';detail.innerHTML=`<div class="empty">${icon('r',38)}<h3>수업에 쓸 자료를 찾아보세요</h3><p>학생의 말이나 국어과 성취기준으로 시작할 수 있어요.</p>${links(['o/OB1','s/C4','r/J09'])}</div>`;return}
    const back=history.state?.parent;
    detail.innerHTML=`<div class="reading-pane">
      <div class="return-line ${back?'linked':''}"><button data-action="list">${icon('back',17)}결과 목록</button>${back?`<button data-action="back">${icon('back',17)}이전 자료</button>`:''}</div>
      <div class="doc-tools">
        <div class="badges"><span>${esc(meta(x)[0])}</span>${meta(x).slice(1).map(t=>'<b>'+esc(t)+'</b>').join('')}</div>
        <div class="actions">${x.kind==='k'?button('compare','compare','기준 비교'):''}${button('copy','link','주소 복사',true)}
          <button class="square" data-action="mark" aria-pressed="${saved.has(x.key)}" aria-label="${saved.has(x.key)?'책갈피 해제':'책갈피 추가'}" title="${saved.has(x.key)?'책갈피 해제':'책갈피 추가'}">${icon('bookmark',20)}</button>
        </div>
      </div>
      <h1>${esc(x.title)}</h1>
      ${x.kind==='s'?'<button class="find-on-map" data-action="map">'+icon('map',16)+'성장 지도에서 위치 보기</button>':''}
      ${x.kind==='s'?window.AtlasContent.learner('s',x.id):''}
      ${window.AtlasContent.render(x,state.step,state.q,state.origin||state.align,state.part)}
      <div class="bottom-tools">${button('notes','w','관찰 기록지')}${button('print','print','교사용 인쇄')}</div>
      <p class="fine">학생의 말과 과제는 수업을 위해 만든 예시입니다. 연결된 활동은 학생의 반응에 맞게 선택하세요.</p>
    </div>`;
    if(restore.folds)detail.querySelectorAll('details').forEach((el,i)=>el.open=restore.folds.includes(i));
    if(restore.hint)hint(true);
    detail.scrollTop=restore.top||0;
    document.title=x.title+' · 문해력 도감';
  }
  function hint(on){
    const el=detail.querySelector('[data-action="hint"]');
    if(!el)return;
    detail.querySelector('.passage').classList.toggle('hinted',on);
    el.setAttribute('aria-pressed',String(on));el.querySelector('span').textContent=on?'단서 숨기기':'단서 보기';
  }
  function paint(restore={}){
    const onMap=state.view==='map', onStudy=onInquiry();
    app.classList.toggle('on-inquiry',onStudy);
    inquiry.hidden=!onStudy;
    if(!onStudy)inquiry.replaceChildren();
    app.classList.toggle('on-map',onMap);
    mapRoot.hidden=!onMap;
    $('main').hidden=onMap||onStudy;
    $('#suggest').hidden=onMap||onStudy;
    $('.skip').href=onStudy?'#inquiry':onMap?'#atlasMap':'#results';
    const active=onMap?'map':onStudy?'skills':state.saved?'saved':state.kind==='k'?'standards':'catalog';
    document.querySelectorAll('.mode-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.action===active));
    if(input.value!==state.q)input.value=state.q;
    $('#search kbd').hidden=!!state.q;
    $('[data-action="clear"]').hidden=!state.q;
    $('[data-action="saved"]').setAttribute('aria-pressed',String(!!state.saved));
    $('#savedCount').textContent=saved.size;
    if(onMap){
      app.classList.remove('show-doc');
      current=undefined;listing=[];
      results.replaceChildren();detail.replaceChildren();toolbar.replaceChildren();sidebar.replaceChildren();
      mapUI.render(state,restore);
      return;
    }
    window.skillNetwork.reset();
    window.goalMap.reset();
    mapRoot.replaceChildren();
    if(onStudy){
      app.classList.remove('show-doc');
      listing=[];current=undefined;
      results.replaceChildren();detail.replaceChildren();toolbar.replaceChildren();sidebar.replaceChildren();
      if(state.view==='compare'){
        inquiry.innerHTML='<div class="iq-back"><button class="iq-link" data-action="'+(history.state?.parent?'back':'skills')+'">'+icon('back',16)+'사고 기능으로 돌아가기</button></div>'+window.CompareStudy.render(state);
        inquiry.scrollTop=restore.top||0;
        document.title='같은 글로 비교 · 문해력 도감';
      }else{
        current=byKey.get('k/'+state.code);
        inquiry.innerHTML=window.Inquiry.render(state);
        const mark=inquiry.querySelector('[data-action=mark]');
        const isSaved=saved.has(current.key);
        mark.setAttribute('aria-pressed',String(isSaved));
        mark.title=isSaved?'책갈피 해제':'책갈피 추가';
        mark.setAttribute('aria-label',mark.title);
        if(restore.folds)inquiry.querySelectorAll('details').forEach((el,i)=>el.open=restore.folds.includes(i));
        $('.iq-main').scrollTop=restore.top||0;
        $('.iq-scroll').scrollTop=restore.menu||0;
        const sel=$('.iq-pick[aria-current=true]');
        if(sel&&!restore.menu&&sel.offsetTop+sel.offsetHeight>innerHeight)sel.scrollIntoView({block:'nearest'});
        document.title=byKey.get('s/'+state.skill).title+' · '+state.code+' · 문해력 도감';
      }
      $('#announcer').textContent=document.title;
      return;
    }
    const set=getResults();
    app.classList.toggle('show-doc',!!current&&state.view==='detail');
    filterUI(set); catalog();renderDetail(restore);
    results.scrollTop=restore.list||0;
    if(state.item&&!restore.list && !compact.matches){
      const row=results.querySelector('[aria-current]');
      if(row&&row.offsetTop>results.offsetHeight)results.scrollTop=row.offsetTop-30;
    }
  }
  function push(next,mem={},replace=false){
    if(!replace)remember(next.view);
    state=next;
    history[replace?'replaceState':'pushState']({...mem,q:state.q},'',hash(state));
  }
  function browse(changes={},replace=false){
    editing=false;
    push({...((onInquiry()||state.view==='map')?defaults:state),item:'',origin:'',step:0,view:'list',part:'',...changes},{},replace);
    paint();
  }
  function select(key,n=0,related=false,origin=''){
    if(!related)n=stepFor(byKey.get(key),state.q);
    if(!byKey.has(key))return;
    editing=false;
    if(popup.open)popup.close();
    closeDrawer();
    if(state.view==='map'||onInquiry()){
      const same=state.view==='skills'&&key==='k/'+state.code;
      if(!origin&&same)origin=state.skill;
      push({...defaults,kind:key.split('/')[0],item:key,origin,part:same?String(state.part):'',step:n,view:'detail',station:state.station,skill:state.skill,goal:state.goal,from:state.from,chart:state.chart},{parent:true});
      paint();detail.focus({preventScroll:true});
      return;
    }
    const list=results.scrollTop;
    const next={...state,item:key,origin,step:n,view:'detail',part:''};
    push(next,{parent:related&&!!current,list});
    current=byKey.get(key);app.classList.add('show-doc');
    results.querySelector('[aria-current]')?.removeAttribute('aria-current');
    results.querySelector('[data-result="'+key+'"]')?.setAttribute('aria-current','true');
    renderDetail();
    detail.focus({preventScroll:true});
    $('#announcer').textContent=current.title;
  }
  function changeStep(n){
    const snap=snapshot();
    const old=detail.querySelector('[data-stepzone]')?.getBoundingClientRect().top;
    push({...state,step:n,item:current.key,view:'detail'},{parent:history.state?.parent,list:snap.list},true);
    renderDetail({...snap,folds:['r','w'].includes(current.kind)?snap.folds:null,hint:false});
    const area=detail.querySelector('[data-stepzone]');
    if(area&&old!==undefined)detail.scrollTop+=area.getBoundingClientRect().top-old;
    const focus=area?.querySelector('[data-step="'+n+'"],[data-step-select]');
    focus?.focus({preventScroll:true});
    if(current.kind==='o')detail.querySelector('.branches')?.parentElement.nextElementSibling?.scrollIntoView({block:'nearest'});
    remember();
  }
  function toggleSave(){
    const key=current.key, was=saved.has(key);
    if(was){
      saved.delete(key);
      contexts.delete(key);
    }else{
      saved.add(key);
      if(state.view==='skills')contexts.set(key,{view:'skills',...window.Inquiry.normalize(state)});
    }
    let ok=true;
    try{
      localStorage.setItem(storeKey,JSON.stringify([...saved]));
      localStorage.setItem(contextKey,JSON.stringify([...contexts]));
    }catch{ok=false}
    if(state.saved&&was)browse({},true);
    else{
      const el=(onInquiry()?inquiry:detail).querySelector('[data-action="mark"]');
      el.setAttribute('aria-pressed',String(!was));el.title=was?'책갈피 추가':'책갈피 해제';el.setAttribute('aria-label',el.title);
      if(!onInquiry()){const y=results.scrollTop;catalog();results.scrollTop=y;}
      $('#savedCount').textContent=saved.size;
    }
    toast((was?'책갈피에서 뺐습니다.':'책갈피에 담았습니다.')+(ok?'':' 이 창에서만 유지됩니다.'));
  }
  function pop(title,html,mode=''){
    popup.className=mode;
    popup.innerHTML=`<div class="pop-heading"><h2 id="popTitle">${esc(title)}</h2>${button('close','x','닫기',true)}</div><div class="pop-content">${html}</div>`;
    if(!popup.open)popup.showModal();
    popup.scrollTop=0;
  }
  function library(){
    const bookRow=k=>{
      const [url,label,pages]=books[k];
      return `<a href="${url}" target="_blank" rel="noopener" class="book">${icon('file',20)}${label}<small>PDF · ${pages}쪽</small>${icon('external',16)}</a>`;
    };
    pop('자료 서가',section('국어과 교육과정',['activities','national'].map(bookRow).join('')+window.Curriculum.allButton())+
      section('학생용 활동지',['ra','wb','tp'].map(bookRow).join(''))+
      section('교사용 지도서',['pck','wt','rw'].map(bookRow).join(''))+section('연구와 근거',['research','goals'].map(bookRow).join(''))+
      section('도감에서 둘러보기',`<div class="linkset">${['l','b','p','a','i','f'].map(c=>`<button class="jump" data-category="${c}">${names[c]} ${icon('right',15)}</button>`).join('')}</div>`)+
      `<div class="papers">${button('notes','w','관찰 기록지')}${paper('pck',70,70,'기록지 원본 70쪽')}</div>`);
  }
  function help(){
    pop('문해력 도감 사용법',pair('사고 기능에서 시작하기','기능을 고르고 원문에서 강조한 구절을 선택하세요. 학생이 내릴 판단과 관찰할 행동이 함께 바뀝니다. 같은 글로 비교에서는 요약과 매체 소통의 요구를 두 학년에서 비교할 수 있습니다.')+pair('성장 지도에서 시작하기','지도의 아래쪽 1단계에서 위쪽 6단계까지 과제의 범위가 넓어집니다. 기능을 누르면 그 바탕이 되는 기능과 다음에 쓰일 기능이 강조됩니다. 세부 목표와 수업 활동을 열거나 6단계 지도로 바꿔 보세요.')+pair('학생의 말로 찾아보세요','검색창에 학생이 한 말, 글 제목, 성취기준 코드를 입력하세요. ‘기사 30분’처럼 낱말과 시간을 함께 찾아도 됩니다.')+
      links(['o/OB3','k/4국04-04','l/L3'])+pair('교육과정에서 찾기','상단 ‘성취기준’에서 사고 기능이나 학년군을 고르세요. 기준별 세부 사고 기능에서 원문 구절과 관찰할 행동을 함께 볼 수 있습니다. 성장 지도에서 기능을 누른 뒤 ‘연결된 성취기준’을 열어도 됩니다.')+
      window.Curriculum.allButton()+pair('수업에서 활용하기','성취기준, 읽기와 쓰기, 통합 수업, 사고 기능에서 ‘학생 화면’을 열면 교사용 해설을 가릴 수 있어요. L1은 학생지를 뒤집고 시작하고, L2는 첫 예측을 들은 뒤 문자를 공개하세요.')+
      pair('그림 색인과 기준 비교','목록 오른쪽 네모 네 개를 누르면 그림 색인이 열립니다. 성취기준을 고르고 ‘기준 비교’를 누르면 두 기준의 질문과 활동을 나란히 볼 수 있어요.')+
      pair('키보드와 인쇄','Ctrl K로 검색창으로 이동합니다. Tab으로 자료와 버튼을 선택하고 Enter로 엽니다. Esc로 대화창을 닫습니다. 인쇄물은 PDF 뷰어에서 표시된 쪽을 선택하세요.')+
      pair('저장과 공유','책갈피는 이 브라우저에만 저장합니다. 사고 기능에서 담으면 기준마다 선택한 기능과 구절을 한 곳씩 기억합니다. 관찰 기록은 새로고침하거나 탭을 닫으면 사라집니다. 공유 주소에는 자유 검색어를 넣지 않습니다. 이름 등 개인 정보는 입력하지 마세요. 파일 주소는 같은 기기에서만 열립니다.')+
      section('자료를 만든 방법',para('2022 개정 국어과의 모든 성취기준을 수업 활동과 연결했습니다. 별책 5에서 기준 원문, 개별 해설이 있는 경우 그 해설, 적용 시 고려 사항을 옮겼습니다. 제목, 발문, 관찰 예시, 사고 기능 연결은 도감에서 구성했습니다. 독서와 탐구, 태도 관련 기준은 여러 차례 이어서 살펴보세요.')+
        para('통합 원고 v4 · 검토일 '+d.review_date)+links(['f/K1','i/world']))+button('library','library','자료 서가'));
  }
  function compare(){
    const choices=items.filter(x=>x.kind==='k'&&x.key!==current.key);
    const common=({'4국02-02':'6국02-01','6국02-01':'4국02-02','4국01-01':'6국02-01'})[current.id];
    const other=choices.find(x=>x.id===common)||choices.find(x=>x.raw.aliases.some(v=>current.raw.aliases.includes(v))&&x.grades[0]!==current.grades[0])||choices.find(x=>x.areas[0]===current.areas[0]&&x.grades[0]!==current.grades[0])||choices[0];
    pop('성취기준 비교',`<label class="compare-choice">함께 볼 기준<select id="compareTo">${options(choices.map(x=>[x.key,x.id+' · '+x.title]),other.key)}</select></label>
      <div class="compare-wrap">${window.AtlasContent.comparison(current)}<div id="second">${window.AtlasContent.comparison(other)}</div></div>`,'compare');
  }
  const notes=new Map();
  function record(){
    const active=(state.view==='skills'?inquiry:detail).querySelector('.iq-teach [data-clause][aria-pressed=true]');
    const clause=active&&current?.kind==='k'?window.Inquiry.parts(current.raw)[active.dataset.clause]:null;
    const key=[current?.key||'common',clause?.skill||state.skill,active?.dataset.clause,state.pane,state.step].join('/');
    const moment=new Date();
    const date=new Date(moment.getTime()-moment.getTimezoneOffset()*60000).toISOString().slice(0,10);
    if(!notes.has(key))notes.set(key,{7:date});
    const fields=notes.get(key);
    const task=clause?clause.skill+' · '+clause.phrase:state.view==='skills'?state.skill+' · '+byKey.get('s/'+state.skill).title:'';
    const activity=current?.kind==='k'?current.id+' · '+current.title:current?.title||'수업 기록';
    const levels=['미관찰','다시 확인','지원 후 수행','독립 수행'];
    const observed=['읽기','쓰기'].map((name,i)=>`<label class="iq-status">${name} 수행<select data-note="${i+5}" aria-label="${name} 수행">${options(levels,fields[i+5]||levels[0])}</select><span class="print-value">${esc(fields[i+5]||levels[0])}</span></label>`).join('');
    pop('관찰 기록지',`<h3>${esc(activity)}</h3>${task?para(task):''}<p class="fine">새로고침하거나 탭을 닫으면 기록이 사라집니다. 이름 등 개인 정보는 적지 마세요.</p>
      <label class="iq-status">관찰일<input type="date" data-note="7" value="${esc(fields[7])}"><span class="print-value">${esc(fields[7])}</span></label>
      ${d.teaching.observation_fields.map((f,i)=>`<label class="field">${i+1}. ${esc(f)}<textarea rows="2" data-note="${i}">${esc(fields[i])}</textarea><span class="print-value">${esc(fields[i])}</span></label>`).join('')}
      <div class="iq-forks">${observed}</div><div class="papers">${button('print','print','기록지 인쇄')}${paper('pck',70,70,'원본 70쪽')}</div>`,'record');
    popup.dataset.key=key;
  }
  async function copyURL(){
    const url=location.href.split('#')[0]+hash(onInquiry()?state:{...state,item:current.key,view:'detail'});
    try{await navigator.clipboard.writeText(url);toast(location.protocol==='file:'?'이 컴퓨터에서 열 수 있는 주소를 복사했습니다.':'자료 주소를 복사했습니다.')}
    catch{pop('자료 주소',`<input id="shareURL" aria-label="자료 주소" readonly value="${esc(url)}">`);$('#shareURL').select()}
  }
  function query(text,live=false){
    const replace=live&&editing;
    const code=text.replace(/[\[\]\s]/g,'').replace(/(\d{2})(\d{2})$/,'$1-$2');
    const direct=byKey.get('k/'+code);
    const clear=direct&&!matches(direct,state.grade,state.area)?{grade:'',area:''}:{};
    browse({q:text,kind:'all',align:'',saved:'',sort:'',...clear,...Object.fromEntries(groupKeys.map(g=>[g,'']))},replace);
    editing=live;
  }
  function showDrawer(){
    drawer.insertBefore(sidebar,$('#drawerDone'));drawer.showModal();
    sidebar.scrollTop=0;
  }
  function closeDrawer(){if(drawer.open)drawer.close()}
  drawer.innerHTML=`<div class="pop-heading"><h2>찾기 조건</h2>${button('close','x','닫기',true)}</div><button id="drawerDone" class="btn primary" data-action="close"></button>`;
  drawer.addEventListener('close',()=>$('main').prepend(sidebar));
  const showList=()=>{
    if(history.state?.parent){const y=results.scrollTop;push({...state,item:'',step:0,view:'list'},{list:y});paint({list:y})}
    else{app.classList.remove('show-doc');state.view='list';history.replaceState(history.state,'',hash(state))}
    (results.querySelector('[aria-current]')||results).focus({preventScroll:true});
  };
  function visitMap(station,skill='',focus='panel',chart=state.chart,goal=''){
    if(!Object.hasOwn(mapUI.nodes,station))return;
    const from=mapUI.nodes[state.station]?.n?state.station:state.from;
    const next={...defaults,view:'map',station,skill,from:from||'A',chart,goal};
    if(state.view!=='map'||state.station!==station||state.skill!==skill||state.chart!==chart||state.goal!==goal){
      push(next);paint();
    }
    if(chart==='goals'){window.goalMap.focus(goal||skill,focus);return}
    if(focus==='panel')mapUI.focusPanel();
    if(focus==='map')mapUI.focusMap(station);
  }
  function visitGoal(goal='',skill=state.skill,focus='center'){
    if(popup.open)popup.close();
    const id=window.goalMap.skillOf(goal)||skill;
    visitMap(mapUI.stationOf(id)||'A',id,focus,'goals',goal);
  }
  function aligned(id){
    if(!canAlign(id))return;
    if(popup.open)popup.close();
    closeDrawer();
    const parent=parentSkill(id);
    browse({...defaults,align:id,sort:'code',skill:parent,station:mapUI.stationOf(parent),chart:state.chart});
    (compact.matches?results:detail).focus({preventScroll:true});
  }
  function explore(changes,keepPosition=false){
    const before=state.view==='skills',oldGroup=state.group;
    const prior=before?snapshot():{};
    if(popup.open)popup.close();
    closeDrawer();
    editing=false;
    const normalized=window.Inquiry.normalize({group:before?state.group:'',...changes});
    const target={...defaults,view:'skills',...normalized};
    const same=before&&state.skill===target.skill&&state.code===target.code;
    push(target,{parent:before?history.state?.parent:state.view!=='map'},keepPosition&&same);
    paint(keepPosition?prior:{menu:before&&oldGroup===normalized.group?prior.menu:0});
    $('.iq-main').focus({preventScroll:true});
  }
  function study(changes,refresh=false){
    if(popup.open)popup.close();
    closeDrawer();
    const old=refresh?snapshot():{};
    const target={...defaults,view:'compare',...window.CompareStudy.normalize(changes)};
    push(target,{parent:refresh?history.state?.parent:true},refresh);
    paint(old);
    inquiry.focus({preventScroll:true});
  }
  function present(passage,question,code){window.openClassroom('inquiry',{passage,question,code})}
  function comparisonEvent(event){
    if(state.view==='compare')window.CompareStudy.handle(event,state,s=>study(s,true),present);
  }
  inquiry.addEventListener('click',comparisonEvent);
  inquiry.addEventListener('change',comparisonEvent);
  inquiry.addEventListener('change',event=>{
    const el=event.target;
    if(el.hasAttribute('data-iq-group')){
      const first=d.skills.find(s=>s.area===el.value);
      explore({group:el.value,skill:first?.id||state.skill});
      $('[data-iq-group]').focus({preventScroll:true});
    }
    if(el.hasAttribute('data-iq-mobile')){
      explore({skill:el.value});
      $('[data-iq-mobile]').focus({preventScroll:true});
    }
    if(el.id==='iq-code'){
      explore({skill:state.skill,code:el.value});
      $('#iq-code').focus({preventScroll:true});
    }
  });
  function clause(code,part){
    const k=byKey.get('k/'+code).raw, row=window.Inquiry.parts(k)[part];
    if(!row)return;
    if(state.view==='skills'){
      explore({skill:row.skill,code,part},true);
    }else{
      const savedView=snapshot();
      push({...state,item:current.key,part:String(part)},{...history.state,...savedView},true);
      renderDetail(savedView);
    }
    const box=state.view==='skills'?inquiry:detail;
    const active=box.querySelector('[data-clause="'+part+'"]');
    active?.focus({preventScroll:true});
    $('#announcer').textContent=row.decision||row.action;
  }
  const actions={
    thinkingCSV:()=>window.Thinking.downloadTable(),
    questionCSV:()=>window.Thinking.downloadTable(true),
    home:()=>explore({skill:'D3'}),
    skills:()=>explore({skill:current?.kind==='s'?current.id:state.skill||'D3',code:current?.kind==='k'?current.id:''}),
    standards:()=>browse({...defaults,kind:'k'}),
    stages:()=>visitMap(state.station||'A',state.skill,'map','stages'),
    network:()=>visitMap(state.station||'A',state.skill,'map',''),
    clearNode:()=>visitMap('A','','map',''),
    zoomMap:()=>state.chart==='goals'?actions.network():visitGoal(),
    goalClear:()=>visitGoal('',state.skill,'keep'),
    goalInfo:()=>pop('세부 목표와 연결',window.goalMap.info(state.goal)),
    goalActivity:()=>{
      const n=byKey.get('s/'+state.skill).raw.subgoals.indexOf(state.goal)+1;
      if(n)select('s/'+state.skill,n,true);
    },
    showGoals:()=>mapUI.focusPanel(),
    map:()=>{
      const target=current?.kind==='s'?current.id:state.skill;
      if(state.chart==='goals'){
        const id=current?.kind==='s'?current.raw.subgoals[state.step-1]:state.goal;
        visitGoal(id||'',target);
        return;
      }
      visitMap(mapUI.stationOf(target)||state.station||'A',target,'map');
    },
    mapTop:()=>mapUI.focusMap(state.station),
    legend:()=>pop('지도 읽는 법',mapUI.legend()),
    catalog:()=>browse({...defaults,kind:'r'}),
    clear:()=>{query('');input.focus()},
    reset:()=>browse({...defaults,kind:'all',q:state.q,grid:state.grid}),
    observations:()=>browse({...defaults,kind:'o'}), saved:()=>browse({...defaults,saved:state.saved?'':'1',kind:state.saved?'k':'all'}),
    curriculum:()=>{closeDrawer();pop('국어과 교육과정',window.Curriculum.overview(),'curriculum')},
    library,help,notes:record,copy:copyURL,mark:toggleSave,compare,print:()=>window.print(),
    back:()=>history.back(),list:showList,filters:showDrawer,close:()=>{if(popup.open)popup.close();else closeDrawer()},
    hint:()=>hint(!detail.querySelector('.passage').classList.contains('hinted'))
  };
  mapRoot.addEventListener('wheel',event=>{
    const node=event.target.closest('.net-node');
    if(!node||event.deltaY>=0||!(event.ctrlKey||event.metaKey))return;
    event.preventDefault();
    visitGoal('',node.dataset.node);
  },{passive:false});
  mapRoot.addEventListener('keydown',event=>{
    const node=event.target.closest('.net-node');
    if(!node||event.ctrlKey||event.metaKey||!['+','='].includes(event.key))return;
    event.preventDefault();
    visitGoal('',node.dataset.node);
    mapRoot.querySelector('.gm-window').focus({preventScroll:true});
  });
  document.addEventListener('click',event=>{
    const el=event.target.closest('button,a');
    if(!el||event.target.closest('.cls-room')||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const a=el.dataset;
    if(el.matches('.skip')){event.preventDefault();$(el.getAttribute('href')).focus();return}
    if(a.explore){
      const sameClause=el.closest('.iq-teach')&&current?.id===a.code;
      explore({skill:a.explore,code:a.code,pane:a.pane||'',part:sameClause?state.part:''});return;
    }
    if(a.openPane!==undefined){
      explore({skill:state.skill,code:state.code,part:state.part,pane:a.openPane});
      $('.iq-tabs [aria-pressed=true]').focus({preventScroll:true});
      return;
    }
    if(a.clause!==undefined){clause(a.code,Number(a.clause));return}
    if(a.project){
      const k=byKey.get('k/'+a.project).raw;
      present(k.material,window.Inquiry.parts(k)[Number(a.index)].prompt,k.code);
      return;
    }
    if(a.comparison){
      const other={'2국02-03':'4국02-02','9국02-02':'6국02-01','12문영01-10':'9국06-04'}[a.code];
      study({set:a.comparison,...(other?{left:other,right:a.code}:{})});
      return;
    }
    if(a.goal){
      if(a.goal===state.goal&&el.closest('#goalNetwork'))actions.goalClear();
      else visitGoal(a.goal,'',el.closest('#goalNetwork')?'nearest':'center');
      return;
    }
    if(a.expandSkill){visitGoal('',a.expandSkill);return}
    if(a.node){
      if(a.node===state.skill)actions.clearNode();
      else visitMap(mapUI.stationOf(a.node),a.node,'map','');
      return;
    }
    if(a.station||a.move||a.skill){visitMap(a.station||a.move||mapUI.stationOf(a.skill),a.skill||'','panel',a.move||a.station?'stages':state.chart);return}
    if(a.action){event.preventDefault();actions[a.action]();return}
    if(a.course!==undefined){
      popup.close();closeDrawer();
      browse({...defaults,grade:a.course,area:a.domain,sort:'code'});
      (compact.matches?results:detail).focus({preventScroll:true});
      return;
    }
    if(a.align){aligned(a.align);return}
    if(a.result&&state.saved&&contexts.has(a.result)){
      event.preventDefault();explore(contexts.get(a.result));return;
    }
    if(a.jump||a.result){event.preventDefault();select(a.jump||a.result,Number(a.to)||0,!!a.jump,a.origin);return}
    if(a.class){const [kind,id]=a.class.split('/');window.openClassroom(kind,id,Number(a.n)||1);return}
    if(a.step){changeStep(Number(a.step));return}
    if(a.kind){browse({kind:a.kind,align:'',group:'',genre:'',organization:'',mode:''});return}
    if(a.category){popup.close();closeDrawer();browse({...defaults,kind:a.category});return}
    if(a.area!==undefined){browse({area:a.area});return}
    if(a.remove){browse({[a.remove]:''});return}
    if(a.query){query(a.query);return}
    if(a.view){const old=snapshot();push({...state,grid:a.view==='grid'?'1':''},old,true);catalog();toolbar.querySelector('[data-view="'+a.view+'"]')?.focus({preventScroll:true});results.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});return}
  });
  document.addEventListener('change',e=>{
    const el=e.target,k=el.dataset.filter;
    if(el.id==='ncSkill')aligned(el.value);
    if(k)browse({[k]:el.value,...(k==='grade'&&!areaOptions(el.value).includes(state.area)?{area:''}:{})});
    if(el.id==='sort')browse({sort:el.value});
    if(el.id==='gmLocate'&&el.value)visitGoal('',el.value);
    if(el.id==='compareTo')$('#second').innerHTML=window.AtlasContent.comparison(byKey.get(el.value));
    if(el.hasAttribute('data-step-select'))changeStep(Number(el.value));
  });
  popup.addEventListener('input',e=>{
    const el=e.target;
    if(el.dataset.note===undefined)return;
    const key=popup.dataset.key, fields=notes.get(key)||[];
    fields[+el.dataset.note]=el.value;notes.set(key,fields);
    el.nextElementSibling.textContent=el.value;
  });
  for(const modal of [drawer,popup])modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  input.addEventListener('input',e=>{if(!e.isComposing)query(input.value,true)});
  input.addEventListener('compositionend',()=>query(input.value,true));
  input.addEventListener('blur',()=>editing=false);
  $('#search').addEventListener('submit',e=>{e.preventDefault();if(input.value!==state.q)query(input.value);if(listing[0])select(listing[0].key)});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.isComposing)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select()}
    if(e.key==='Escape'&&e.target===input){if(input.value)actions.clear();else input.blur()}
    else if(e.key==='Escape'&&state.view==='map'&&state.chart==='goals'){
      if(state.goal)actions.goalClear();else actions.network();
    }
    else if(e.key==='Escape'&&state.view==='map'&&!state.chart&&state.skill){
      if(mapRoot.classList.contains('inspect'))mapUI.focusMap(state.station);
      else actions.clearNode();
    }
    if(e.key==='ArrowDown'&&e.target===input){e.preventDefault();results.querySelector('.result')?.focus()}
  });
  narrow.addEventListener('change',()=>{if(!narrow.matches)closeDrawer()});
  window.addEventListener('popstate',()=>{
    closeDrawer();popup.close();document.querySelector('.cls-room[open] [data-cls="close"]')?.click();
    state=readURL();editing=false;paint(history.state||{});
    // Opening another goal by URL can reuse the existing scrolled board.
    if(state.view==='map'&&state.chart==='goals'&&!history.state?.goalView){
      window.goalMap.focus(state.goal||state.skill);
    }
  });
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon,el.dataset.icon==='search'?23:20));
  $('#suggest').innerHTML=`<strong>${icon('spark',17)}추천 검색어</strong>${['강습반도 후문','4국04-04','요약','기사 30분','꽃이 꼬치'].map(q=>`<button data-query="${q}">${q}</button>`).join('')}`;
  state=readURL();paint(history.state||{});
})();

