// Semantic zoom of the skill map. Use the same coordinates, but draw ONLY
// the goal-to-goal edges in the manuscript, never the editorial skill routes.
(() => {
  'use strict';
  const {d}=window.ATLAS, {byGoal}=window.atlasSearch, {icon,esc}=window.UI;
  const {layout,bends}=window.skillNetwork;
  const root=document.getElementById('atlasMap');
  const goals=new Map(d.subgoals.map(g=>[g.id,g])), skills=new Map(d.skills.map(s=>[s.id,s]));
  const skillOf=id=>goals.get(id)?.skill;
  const title=id=>byGoal.get(id)?.entry.name||goals.get(id).behavior;
  const PRE='proposed_prerequisite', STEP='step_before', BACK='revisit', HELP='conditional_support';
  const kinds={[PRE]:'기초로 확인',[STEP]:'과제 순서',[HELP]:'조건부 도움',[BACK]:'되짚기'};
  const isForward=e=>e.relation===PRE||e.relation===STEP;
  const edges=d.edges.map(e=>({...e,key:e.source+'-'+e.target}));
  const X=x=>Math.round((x+.6)*326), Y=y=>Math.round((6.5-y)*298);
  const width=2020, height=2086, cardW=268, cardH=232;
  const groups=new Map(), boxes=new Map();
  const center=([x,y])=>({x:X(x),y:Y(y)});

  // Keep independent goals visible. A pair of arrows into one target is
  // shown as a merge, not as an implied a → b → c progression.
  for(const [id,coords] of Object.entries(layout)){
    const {x,y}=center(coords);
    const [a,b,c]=skills.get(id).subgoals;
    const local=edges.filter(e=>isForward(e)&&skillOf(e.source)===id&&skillOf(e.target)===id);
    const place=(key,dx,dy,w=230,h=46)=>boxes.set(key,{x:x+dx,y:y+dy,w,h});
    const group={x,y,left:x-cardW/2,top:y-cardH/2,paired:false};
    if(local.length===2&&local[0].target===local[1].target){
      group.paired=true;
      place(c,0,-49,230,50);
      const pair=id==='B3'?[b,a]:[a,b];
      pair.forEach((k,i)=>place(k,i?60:-60,49,112,98));
    }else if(local.length===2&&local[0].source===local[1].source){
      group.paired=true;
      place(a,0,74,230,50);
      [b,c].forEach((k,i)=>place(k,i?60:-60,-26,112,98));
    }else{
      const order=local.length===1&&local[0].source===a&&local[0].target===c?[b,a,c]:[a,b,c];
      order.forEach((k,i)=>place(k,0,82-i*67));
    }
    groups.set(id,group);
  }

  // Inter-skill routes use corridors between skill groups, with distinct
  // entry points for arrows sharing a target. x,y are the skill grid units.
  const corridors={
    'B1c-B2b':['rl',[1.5]],
    'B2c-B3b':['rl',[2.5]],
    'B2c-C2a':['ld',[1.54,1.5]],
    'E1b-E2c':['rr',[4.43],-.23],
    'E1b-E3a':['ld',[3.49,3.5]],
    'E1b-G4b':['rl',[4.55],-.06],
    'E1b-S2a':['rl',[4.64],.26],
    'F1a-F4a':['dd',[4.48],.24,.18],
    'E3c-F4c':['rl',[4.455]],
    'F3a-G1a':['ld',[2.49,5.49],0,.22],
    'F3b-S4a':['rd',[3.46,5.48]],
    'D3c-G2a':['ld',[.54,5.52]],
    'G1b-G2b':['lr',[]],
    'G1a-G3a':['rl',[]],
    'A4b-G4a':['rr',[5.53]],
    'D4b-G4c':['rl',[3.54,5.57,4.46]],
    'H2b-H3a':['ld',[-.43,3.71],0,-.22],
    'F2a-S3a':['dd',[4.57],0,-.2],
    'S3b-S4c':['rr',[4.405]],
    'F3c-F4c':['rr',[3.42,5.42,5.49]],
    'B3c-B3a':['rr',[3.41]],
    'E4c-E4a':['rr',[5.425]],
    'H2c-H3a':['rd',[.43,3.76],0,.2],
    'H3c-H2a':['ll',[-.51]],
    'G2c-F1a':['rr',[1.43]],
    'F4c-F2a':['rd',[5.48,4.39],.26,-.15]
  };
  function anchor(box,side,offset=0){
    if(side==='l'||side==='r')return [box.x+box.w*(side==='r'?.5:-.5),box.y+offset*box.h];
    return [box.x+offset*box.w,box.y+box.h*(side==='u'?-.5:.5)];
  }
  function route(e){
    const a=boxes.get(e.source),b=boxes.get(e.target),via=corridors[e.key];
    if(!via){
      const start=anchor(a,'u'), end=anchor(b,'d');
      // In a split or a merge, use the same port offset on the wider node.
      const x=a.w<b.w?start[0]:end[0];
      return [[x,start[1]],[x,end[1]+1]];
    }
    const [[s,t],turns,from,to]=via;
    const start=anchor(a,s,from),end=anchor(b,t,to);
    let [x,y]=start, horizontal=s!=='d';
    const points=[start];
    for(const n of turns){
      if(horizontal)x=X(n);else y=Y(n);
      points.push([x,y]);horizontal=!horizontal;
    }
    if(t==='d'&&x!==end[0])points.push([end[0],y]);
    if(t!=='d'&&y!==end[1])points.push([x,end[1]]);
    points.push(end);
    return points;
  }
  function link(e){
    const pts=route(e), [x,y]=pts.at(-1), [x0,y0]=pts.at(-2);
    const path=bends(pts,11),angle=Math.atan2(y-y0,x-x0)*180/Math.PI;
    const cross=skillOf(e.source)!==skillOf(e.target);
    return `<g class="gm-edge${cross?' cross':''}" data-kind="${e.relation}">
      <path class="gm-under" d="${path}"/><path data-link="${e.key}" data-relation="${e.relation}" d="${path}"/>
      <path class="gm-point" d="M0 0 -9 -5 -8 0 -9 5Z" transform="translate(${x} ${y}) rotate(${angle})"/></g>`;
  }
  function groupMarkup(id){
    const sk=skills.get(id), g=groups.get(id);
    return `<section class="gm-group tone-${id[0]}" data-cluster="${id}" aria-label="${id} ${esc(sk.title)}"
       style="left:${g.left}px;top:${g.top}px;width:${cardW}px;height:${cardH}px">
      <h2><b>${id}</b>${esc(sk.title)}</h2>
      ${sk.subgoals.map(k=>{
        const b=boxes.get(k), text=esc(title(k)),behavior=esc(goals.get(k).behavior);
        return `<button type="button" class="gm-node${b.w<150?' half':''}" data-goal="${k}" aria-label="${k} ${text} · ${behavior}"
          title="${k} · ${behavior}" aria-pressed="false" style="left:${b.x-g.left-b.w/2}px;top:${b.y-g.top-b.h/2}px;width:${b.w}px;height:${b.h}px">
          <b>${k}</b><span>${text}</span></button>`;
      }).join('')}</section>`;
  }
  function picker(expanded){
    const stage=`<button data-action="stages">${icon('map',17)}단계<b>6</b></button>`;
    const skill=`${icon('b',17)}기능<b>36</b>`;
    const target=`${icon('grid',16)}목표<b>108</b>`;
    return `<div class="net-picker gm-picker">${stage}${expanded?
      `<button data-action="network" title="기능 지도로 돌아가기">${skill}</button><strong>${target}</strong>`:
      `<strong>${skill}</strong><button data-action="zoomMap" aria-label="세부 목표 108개로 확대" aria-pressed="false" title="세부 목표 108개로 확대">${icon('search',16)}목표<b>108</b><span>확대</span></button>`}</div>`;
  }
  function markup(){
    return `<section class="net-world gm-world" aria-label="세부 목표 지도">
      <div class="net-top">
        <h1>문해력 성장 지도</h1>
        ${picker(true)}
        <div class="net-tools">
          <button data-action="zoomMap" aria-pressed="true" aria-label="기능 지도로 축소" title="기능 지도로 축소">${icon('reset',16)}<span>축소</span></button>
          <button data-action="legend" aria-label="지도 읽는 법">${icon('info',17)}<span>지도 읽는 법</span></button>
        </div>
      </div>
      <div class="gm-bar">
        <label class="gm-locate">${icon('map',17)}<select id="gmLocate" aria-label="기능 위치로 이동">
          <option value="">기능으로 이동</option>
          ${d.skills.map(s=>`<option value="${s.id}">${s.id} · ${esc(s.title)}</option>`).join('')}
        </select></label>
        <select id="gmScope" aria-label="표시할 관계"><option value="normal">기초와 순서</option><option value="base">기초만</option><option value="all">모든 관계</option></select>
        <div class="gm-legend"><span>기초로 확인</span><span>과제 순서</span><span>조건부 도움</span><span>되짚기</span></div>
        <div class="gm-zoom"><button data-gm="minus" aria-label="한 단계 축소">−</button><button data-gm="fit" title="전체 맞춤과 원래 배율 전환" aria-label="전체 맞춤">전체</button><button data-gm="plus" aria-label="한 단계 확대">+</button></div>
      </div>
      <div class="gm-window" tabindex="0" aria-label="목표를 선택하거나 지도를 끌어서 이동하세요">
        <div class="gm-size"><div id="goalNetwork" style="width:${width}px;height:${height}px">
          ${window.mapTerrain.backdrop()}
          ${[6,5,4,3,2,1].map((n,i)=>`<span class="gm-level" style="top:${Y([6,5,3.5,2,1,0][i])}px">${n}</span>`).join('')}
          ${[...groups.keys()].map(groupMarkup).join('')}
          <svg class="gm-lines" viewBox="0 0 ${width} ${height}" aria-hidden="true">${edges.map(link).join('')}</svg>
        </div></div>
      </div>
      <div class="gm-footer">
        <div class="gm-mini" aria-label="전체 지도에서 위치 선택">
          ${[...groups].map(([id,g])=>`<button title="${id} · ${esc(skills.get(id).title)}" data-expand-skill="${id}" aria-label="${id} 위치로 이동" style="left:${g.x/width*100}%;top:${g.y/height*100}%"></button>`).join('')}
          <i></i>
        </div>
        <div class="gm-summary"></div>
      </div></section>`;
  }
  let view,board,scale=1,current='',activeSkill='',scope='normal',observer;
  const visible=e=>scope==='all'||e.relation===PRE||scope==='normal'&&e.relation===STEP;
  const neighbors=id=>edges.filter(e=>e.source===id||e.target===id);
  function trace(id){
    const roles=new Map(), lines=new Map(), direct=new Set(), parents=new Set();
    if(id){
      roles.set(id,'active');
      for(const backward of [true,false]){
        const queue=[id],role=backward?'before':'after';
        for(const k of queue)for(const e of edges){
          if(e.relation!==PRE||(backward?e.target:e.source)!==k)continue;
          const other=backward?e.source:e.target;
          if(!roles.has(other)){roles.set(other,role);queue.push(other)}
          lines.set(e.key,role);
        }
      }
      for(const e of neighbors(id).filter(visible)){
        const key=e.source===id?e.target:e.source;
        if(!roles.has(key))roles.set(key,'other');
        if(!lines.has(e.key))lines.set(e.key,'other');
        direct.add(key);
      }
    }
    for(const k of roles.keys())parents.add(skillOf(k));
    for(const el of board.querySelectorAll('[data-goal]')){
      const k=el.dataset.goal;
      el.dataset.role=roles.get(k)||'';
      el.classList.toggle('direct',direct.has(k));
      el.setAttribute('aria-pressed',String(k===current));
    }
    for(const el of board.querySelectorAll('[data-cluster]')){
      el.classList.toggle('dim',!!id&&!parents.has(el.dataset.cluster));
      el.classList.toggle('located',!id&&el.dataset.cluster===activeSkill);
    }
    for(const line of board.querySelectorAll('[data-link]')){
      const key=line.dataset.link;
      line.parentElement.dataset.role=lines.get(key)||'';
      line.parentElement.classList.toggle('direct',key.split('-').includes(id));
    }
    board.classList.toggle('tracing',!!id);
    for(const el of root.querySelectorAll('.gm-mini button')){
      const k=el.dataset.expandSkill;
      el.dataset.role=k===(skillOf(id)||activeSkill)?'active':parents.has(k)?'linked':'';
    }
  }
  function chip(e,id,detail){
    const before=e.target===id,k=before?e.source:e.target;
    const label=e.relation===PRE?(before?'기초':'다음'):kinds[e.relation];
    const reason=e.when&&e.when!=='해당 과제 예시'?e.when:'';
    const desc=label+' · '+e.source+' → '+e.target+' · '+title(k);
    return `<button data-goal="${k}" data-type="${e.relation}" class="gm-jump ${before?'incoming':'outgoing'}"
      title="${esc(desc)}" aria-label="${esc(desc)}"><span>${label} ${before?'←':'→'} <b>${k}</b></span>
      ${detail?`<strong>${esc(title(k))}</strong><small>${esc(reason||goals.get(k).behavior)}</small>`:''}</button>`;
  }
  function info(id){
    const g=goals.get(id);
    if(!g)return '';
    return `<section class="gm-info">
      <h3>${id} · ${esc(title(id))}</h3>
      <p>${esc(g.condition)} · ${esc(g.behavior)}</p>
      <h4>관찰 기준</h4><p>${esc(g.criterion)}</p>
      <h4>교사의 도움</h4><p>${esc(g.teaching_move)}</p>
      <h4>연결된 목표</h4>
      ${neighbors(id).map(e=>chip(e,id,true)).join('')||'<p>이 목표에 별도로 지정된 연결이 없습니다.</p>'}
      ${window.Thinking.goal(id)}
      <button data-action="goalActivity" class="btn primary">${icon('r',16)}수업 활동 열기</button></section>`;
  }
  function update(){
    root.dataset.scope=scope;
    root.querySelector('#gmScope').value=scope;
    root.querySelector('#gmLocate').value=activeSkill;
    const footer=root.querySelector('.gm-footer'),summary=footer.querySelector('.gm-summary');
    footer.classList.toggle('chosen',!!current);
    if(current){
      const linked=neighbors(current).filter(visible);
      const empty=neighbors(current).length?'선택한 유형의 연결이 없어요.':'따로 살펴보는 목표입니다.';
      summary.innerHTML=`<div class="gm-label">
        <button data-action="goalClear" class="net-clear" aria-label="목표 선택 해제">${icon('x',16)}</button>
        <button data-action="goalInfo" class="gm-title" title="목표와 연결 자세히 보기">${current} · ${esc(title(current))} ${icon('info',15)}</button></div>
        <div class="gm-links">${linked.length?`<button class="gm-fit-path" title="연결된 목표가 한 화면에 보이도록 배율 조정" aria-label="경로 맞춤">${icon('map',14)}경로 맞춤</button>`+linked.map(e=>chip(e,current,false)).join(''):esc(empty)}</div>
        <button class="gm-activity" data-action="goalActivity">수업 활동 ${icon('right',15)}</button>`;
      const fitButton=summary.querySelector('.gm-fit-path');
      if(fitButton)fitButton.onclick=fitPath;
      document.getElementById('announcer').textContent=current+' '+title(current)+' · 연결 '+linked.length+'개';
    }else{
      const instructions=scope==='base'?'기초로 먼저 확인할 목표만 실선으로 연결했습니다.':
        scope==='all'?'주황색은 조건이 맞을 때의 도움, 분홍색은 다시 확인할 때의 경로입니다.':
        '실선은 먼저 확인할 목표, 점선은 과제 안의 순서입니다.';
      summary.innerHTML=`<div class="gm-intro"><strong>목표를 눌러 기초와 다음 목표를 따라가세요.</strong>
        <span>${instructions}</span></div><span class="gm-drag">${icon('map',16)}지도를 끌어 이동</span>`;
      document.getElementById('announcer').textContent='36개 기능 · 세부 목표 108개';
    }
    trace(current);
  }
  function locator(){
    if(!view)return;
    const marker=root.querySelector('.gm-mini i');
    const w=width*scale,h=height*scale;
    marker.style.cssText=`left:${Math.max(0,view.scrollLeft)/w*100}%;top:${Math.max(0,view.scrollTop)/h*100}%;width:${Math.min(100,view.clientWidth/w*100)}%;height:${Math.min(100,view.clientHeight/h*100)}%`;
  }
  function fit(){return Math.min(view.clientWidth/width,view.clientHeight/height)}
  function setScale(value,px=view.clientWidth/2,py=view.clientHeight/2){
    const x=(view.scrollLeft+px)/scale,y=(view.scrollTop+py)/scale;
    scale=Math.min(1.6,Math.max(fit(),value));
    board.style.transform=`scale(${scale})`;
    const size=board.parentElement;
    size.style.width=width*scale+'px';size.style.height=height*scale+'px';
    view.scrollTo(x*scale-px,y*scale-py);
    const whole=Math.abs(scale-fit())<.005;
    root.querySelector('[data-gm=fit]').textContent=whole?'100%':'전체';
    root.querySelector('[data-gm=fit]').setAttribute('aria-label',whole?'원래 배율':'전체 맞춤');
    root.querySelector('[data-gm=plus]').disabled=scale>=1.6;
    root.querySelector('[data-gm=minus]').disabled=whole;
    locator();
  }
  function centerAt(x,y){
    view.scrollTo(x*scale-view.clientWidth/2,y*scale-view.clientHeight/2);
    locator();
  }
  function fitPath(){
    const path=[...board.querySelectorAll('[data-goal]:not([data-role=""])')].map(n=>boxes.get(n.dataset.goal));
    if(!path.length)return;
    const left=Math.min(...path.map(b=>b.x-b.w/2))-82,right=Math.max(...path.map(b=>b.x+b.w/2))+82;
    const top=Math.min(...path.map(b=>b.y-b.h/2))-64,bottom=Math.max(...path.map(b=>b.y+b.h/2))+42;
    setScale(Math.min(1.3,view.clientWidth/(right-left),view.clientHeight/(bottom-top)));
    centerAt((left+right)/2,(top+bottom)/2);
  }
  function alignGroup(group){
    // Frame whole neighbouring rows/columns when the viewport has room.
    const cols=Math.floor((view.clientWidth/scale+34)/326);
    const rows=Math.floor((view.clientHeight/scale+46)/298);
    let {x,y}=group;
    if(cols>=2&&cols%2===0)x+=x>X(2.5)?-163:163;
    if(rows===2)y+=y<Y(5.5)?149:-149;
    centerAt(x,y);
  }
  function focus(id,mode='center'){
    if(!view||mode==='keep')return;
    if(scale<.67&&id){setScale(1);mode='center'}
    const group=groups.get(skillOf(id)||id);
    const node=boxes.has(id)&&board.querySelector('[data-goal="'+id+'"]');
    if(node)node.focus({preventScroll:true});
    if(!group)return;
    if(mode==='nearest'&&node){
      const r=node.getBoundingClientRect(),p=view.getBoundingClientRect();
      if(r.left>p.left+3&&r.right<p.right-3&&r.top>p.top+3&&r.bottom<p.bottom-3)return;
    }
    alignGroup(group);
  }
  function events(){
    const win=view;
    win.addEventListener('scroll',locator,{passive:true});
    root.querySelector('#gmScope').addEventListener('change',e=>{scope=e.target.value;update()});
    for(const button of root.querySelectorAll('[data-gm]')){
      button.onclick=()=>{
        const action=button.dataset.gm;
        if(action==='fit'){
          const full=Math.abs(scale-fit())<.005;
          setScale(full?1:fit());
          if(full)focus(current||activeSkill);
        }else setScale(scale*(action==='plus'?1.22:1/1.22));
      };
    }
    // Native scroll on touch, grab-and-drag with the mouse. Ignore the click
    // synthesized after a drag which began over a goal.
    let drag=null,block=false;
    win.addEventListener('pointerdown',e=>{
      block=false;
      if(e.button||e.pointerType==='touch')return;
      if(e.clientX-win.getBoundingClientRect().left>=win.clientWidth||e.clientY-win.getBoundingClientRect().top>=win.clientHeight)return;
      drag={x:e.clientX,y:e.clientY,l:win.scrollLeft,t:win.scrollTop};
    });
    win.addEventListener('pointermove',e=>{
      if(!drag||!e.buttons)return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!block&&Math.hypot(dx,dy)<5)return;
      if(!block){block=true;win.setPointerCapture(e.pointerId);win.classList.add('grabbing')}
      win.scrollTo(drag.l-dx,drag.t-dy);
    });
    const end=()=>{drag=null;win.classList.remove('grabbing')};
    for(const event of ['pointercancel','pointerup','lostpointercapture'])win.addEventListener(event,end);
    win.addEventListener('click',e=>{
      if(block&&e.detail){e.preventDefault();e.stopPropagation()}
      block=false;
    },true);
    win.addEventListener('wheel',e=>{
      if(!e.ctrlKey&&!e.metaKey)return;
      e.preventDefault();
      const r=win.getBoundingClientRect();
      setScale(scale*Math.exp(-e.deltaY*.003),e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    win.addEventListener('keydown',e=>{
      if(e.key==='+'||e.key==='-'||e.key==='='){
        e.preventDefault();
        setScale(scale*(e.key==='-'?1/1.22:1.22));
      }
    });
    observer=new ResizeObserver(locator);observer.observe(win);
  }
  function snapshot(){
    if(!view)return {};
    return {goalView:{x:view.scrollLeft,y:view.scrollTop,scale,scope}};
  }
  function reset(){
    if(!view)return;
    observer.disconnect();view=board=null;current=activeSkill='';scope='normal';scale=1;
    root.classList.remove('goals-view');
    delete root.dataset.scope;
    root.replaceChildren();
  }
  function render(state,restore){
    const fresh=!view;
    current=state.goal;activeSkill=state.skill;
    if(fresh){
      root.classList.add('goals-view');
      root.innerHTML=markup();
      view=root.querySelector('.gm-window');board=root.querySelector('#goalNetwork');
      events();
    }
    const memory=restore.goalView;
    if(memory)scope=memory.scope;
    update();
    if(memory){setScale(memory.scale);view.scrollTo(memory.x,memory.y)}
    else if(fresh){
      const fitTwo=(view.clientHeight-18)/540;
      const initial=fitTwo<.81?1:Math.min(1.08,fitTwo);
      setScale(initial);
      if(activeSkill)focus(current||activeSkill);
      else alignGroup(groups.get('B2'));
    }
    locator();
    document.title=(current?current+' · ':'')+'세부 목표 108 · 문해력 성장 지도';
  }
  window.goalMap={render,reset,focus,snapshot,picker,skillOf,info};
})();
