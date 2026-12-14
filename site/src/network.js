// The positions describe the illustration, not a ranking of learners.
// x runs left to right. y increases upwards, from oral language to creation.
(() => {
  'use strict';
  const {d}=window.ATLAS, {icon,esc}=window.UI;
  const skills=Object.fromEntries(d.skills.map(s=>[s.id,s]));
  const goals=Object.fromEntries(d.subgoals.map(g=>[g.id,g]));
  const root=document.getElementById('atlasMap');
  // Full titles are always used for accessible names and in the inspector.
  // The last label keeps two readable lines even in a phone overview.
  const layout={
    A1:[1,0,'말소리 나누고 합치기','말소리|분해·합성'], A2:[2,0,'말과 글의 대응 찾기','말과 글|짝짓기'],
    A3:[3,0,'개념과 어휘 넓히기','어휘|넓히기'], A4:[5,0,'사건과 관점 말하기','사건과|관점'],
    B1:[1,1,'자모와 소리 연결하기','자모와|소리'], B2:[2,1,'음절 조립과 해독','음절|읽기'],
    B3:[3,1,'소리와 표기 대조','소리와|표기'], B4:[4,1,'생각을 문자로 옮기기','글자로|옮기기'],
    C1:[3,2,'문맥과 형태로 뜻 찾기','낱말 뜻|찾기'], C2:[2,2,'의미 단위로 읽기','끊어|읽기'],
    C3:[1,2,'문장 속 역할 파악','문장 속|역할'], C4:[0,2,'조건과 예외 해석','조건과|예외'],
    E1:[4,2,'생각을 문장으로 쓰기','문장|만들기'],
    D1:[1.32,3,'정보와 지시 대상 찾기','지시어|찾기'], D2:[2.65,3,'단서로 추론하기','단서로|추론'],
    D3:[1.15,4,'글의 구조와 요지','구조와|요지'], D4:[2.65,4,'표현의 효과 해석','표현의|효과'],
    E2:[4,3,'목적에 맞게 조직','목적별|구성'], E3:[4,4,'문단으로 초고 쓰기','문단|쓰기'],
    E4:[5,4,'독자 반응으로 수정','고쳐|쓰기'],
    F1:[1,5,'질문에 맞는 자료 선택','자료|고르기'], F2:[2,5,'출처 교차 확인','출처|확인'],
    F3:[3,5,'자료 간 차이 해명','차이|밝히기'], F4:[5,5,'쟁점별로 종합해 쓰기','종합해|쓰기'],
    G1:[2,6,'근거와 주장 점검','근거와|주장'], G2:[1,6,'반론으로 주장 조정','반론|반영'],
    G3:[3,6,'분야별 지식 만들기','지식|만들기'], G4:[5,6,'관점과 형식 바꾸기','관점별|재창작'],
    H1:[0,1,'목표와 지식 확인','목표|세우기'], H2:[0,3,'이해가 막힌 곳 찾기','막힌 곳|찾기'],
    H3:[0,4.5,'전략 바꿔 재확인','전략|바꾸기'], H4:[0,6,'새 상황에 옮겨 쓰기','새 상황|적용'],
    S1:[0,0,'읽기 선택과 지속','읽기|지속'], S2:[5,3,'경험 글로 소통','경험 글|나누기'],
    S3:[4,5,'협업과 출처 윤리','협업과|출처'], S4:[4,6,'복합양식으로 소통','글·그림|소통']
  };
  const levels=[
    [0,'말과 소리'],[1,'한글'],[2,'낱말·문장'],[3.5,'읽기·쓰기'],[5,'자료 종합'],[6,'논증·창작']
  ];
  // Only cross-skill hypotheses in the manuscript become solid links.
  // Each practice link is a separate editorial choice with a concrete reason.
  const practice={
    'A1-B1':'첫소리를 구별한 뒤 그 소리에 맞는 자모를 고릅니다.',
    'A2-B1':'바뀐 말에 해당하는 글자를 찾고 그 안의 자모와 소리를 짝짓습니다.',
    'A3-C1':'익숙한 낱말의 뜻을 떠올리며 낯선 낱말의 뜻을 짐작합니다.',
    'B3-B4':'발음과 표기가 다른 낱말을 확인한 뒤 메모에 적어 봅니다.',
    'B4-E1':'떠오른 말을 글자로 옮긴 뒤 빠진 정보를 보태 문장을 만듭니다.',
    'C2-C3':'뜻을 묶어 읽고 조사에 따라 누가 무엇을 했는지 구별합니다.',
    'C3-C4':'문장 속 사람과 행동을 짚은 뒤 예외가 누구에게 해당하는지 확인합니다.',
    'C2-D1':'문장을 의미 단위로 읽고 앞에서 지시어가 가리키는 대상을 찾습니다.',
    'C1-D2':'문맥 속 낱말의 뜻을 파악하고 인물이 그렇게 행동한 까닭을 짐작합니다.',
    'C4-H2':'예외까지 적용한 결과가 처음 이해한 내용과 맞는지 살핍니다.',
    'D1-D2':'글에 나온 대상과 행동을 짚고 그 행동의 목적을 추론합니다.',
    'D2-D3':'문장 사이의 관계를 추론한 뒤 문단의 요지를 묶습니다.',
    'D2-D4':'단서로 장면을 그려 보고 어떤 표현이 그런 느낌을 주는지 비교합니다.',
    'D3-F1':'핵심 내용을 요약한 다음, 남은 질문에 답해 줄 자료를 고릅니다.',
    'E2-E3':'독자와 목적에 맞춰 정리한 내용을 중심 문장과 뒷받침 문장으로 엮습니다.',
    'E3-E4':'초고를 다른 사람에게 읽히고 의도와 다르게 읽힌 대목을 고칩니다.',
    'S2-E4':'경험 글을 읽은 사람의 반응을 바탕으로 내용을 고쳐 봅니다.',
    'F1-F2':'질문에 맞는 자료를 고른 뒤 누가 어떤 근거로 만들었는지 살핍니다.',
    'F2-F3':'두 기록이 어디에서 왔는지 확인하고 비교 기준과 수치의 차이를 설명합니다.',
    'H3-H4':'효과가 있었던 전략을 새 과제에서도 쓸 수 있을지 확인합니다.',
    'S1-H1':'읽고 싶은 글을 선택하고 무엇을 알아볼지 정합니다.',
    'H1-D1':'찾을 정보를 정해 두고 글에서 그 대상과 표현을 짚습니다.'
  };
  const edges=[];
  for(const e of d.edges){
    const a=goals[e.source], b=goals[e.target];
    if(a.skill===b.skill||e.relation!=='proposed_prerequisite')continue;
    edges.push({a:a.skill,b:b.skill,key:a.skill+'-'+b.skill,origin:'source',
      hint:`${a.id} · ${a.behavior} → ${b.id} · ${b.behavior}`});
  }
  for(const [key,hint] of Object.entries(practice)){
    const [a,b]=key.split('-');
    edges.push({a,b,key,hint,origin:'practice'});
  }
  const names={source:'기초로 확인',practice:'연습 순서'};
  const adjacent=(id,before)=>edges.filter(e=>(before?e.b:e.a)===id);
  function connections(id){
    return '<div class="net-neighbors">'+[true,false].map(before=>{
      const list=adjacent(id,before);
      if(!list.length)return '';
      return `<div class="net-${before?'before':'after'}"><h3>${before?'바탕이 되는 기능':'이어서 할 기능'}</h3>${list.map(e=>{
        const k=before?e.a:e.b;
        return `<div class="net-pair"><button data-node="${k}"><b>${k}</b>${esc(skills[k].title)}${icon('right',14)}</button>
          <span><i data-origin="${e.origin}">${names[e.origin]}</i> ${esc(e.hint)}</span></div>`;
      }).join('')}</div>`;
    }).join('')+'</div>';
  }
  // Bends live in the gaps between rows and columns. Ports are fractions
  // of the width/height of each node, so the tips stay on its edge at any zoom.
  const routes={
    'A2-B1':['u','d',[[2,.5],[1.2,.5]],0,.25],
    'A1-B1':['u','d',[],0,0],
    'A3-C1':['u','d',[[3.15,.48],[3.5,.48],[3.5,1.5],[3.15,1.5]],.17,.17],
    'B3-B4':['r','l'],
    'C2-C3':['l','r'],'C3-C4':['l','r'],
    'C2-D1':['u','d',[[2,2.51],[1.5,2.51]],0,.22],
    'C1-D2':['u','d'],
    'C4-H2':['u','d'],
    'H1-D1':['u','d',[[.16,1.48],[.51,1.48],[.51,2.5],[1.15,2.5]],.2,-.2],
    'D1-D2':['r','l'],'D2-D3':['u','d',[[2.4,3.5],[1.15,3.5]],-.25,0],
    'D3-G2':['u','d',[[.95,4.5],[.51,4.5],[.51,5.5],[.84,5.5]],-.24,-.2],
    'D3-F1':['u','d',[],.04,0],
    'B2-B3':['r','l'],'B1-B2':['r','l'],
    'E1-E2':['u','d',[],.11,.11],
    'E1-E3':['u','d',[[3.82,2.51],[3.5,2.51],[3.5,3.5],[3.81,3.5]],-.22,-.23],
    'E1-S2':['r','d',[[5,2]],0,0],
    'E3-E4':['r','l'],
    'F1-F2':['r','l'],'F2-F3':['r','l'],
    'F1-F4':['d','d',[[1.23,4.475],[4.76,4.475]],.25,-.27],
    'F2-S3':['d','d',[[2,4.575],[4,4.575]]],
    'E3-F4':['u','d',[[4.15,4.375],[5.06,4.375]],.18,.06],
    'F3-G1':['u','d',[[3,5.56],[2,5.56]]],
    'G1-G2':['l','r'],'G1-G3':['r','l'],
    'F3-S4':['u','d',[[3.2,5.5],[4,5.5]],.23,0],
    'A4-G4':['r','r',[[5.53,0],[5.53,6]]],
    'E1-G4':['u','d',[[4.23,2.5],[4.535,2.5],[4.535,5.49],[5,5.49]],.28,0],
    'D4-G4':['u','l',[[2.82,4.39],[3.5,4.39],[3.5,5.39],[4.465,5.39],[4.465,6]],.2,0],
    'H2-H3':['u','d'],'H3-H4':['u','d']
  };
  const port=(box,side,k=0)=>{
    const xx=box.x+box.w*k, yy=box.y-box.h*k;
    if(side==='l'||side==='r')return [box.x+box.w*(side==='r'?.5:-.5),yy];
    return [xx,box.y+box.h*(side==='u'?-.5:.5)];
  };
  function bends(points,round){
    const line=p=>p.map(n=>Math.round(n*10)/10).join(' ');
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const toward=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
    let path='M'+line(points[0]);
    for(let i=1;i<points.length-1;i++){
      const a=points[i-1],b=points[i],c=points[i+1],ab=dist(a,b),bc=dist(b,c);
      const r=Math.min(round,ab*.49,bc*.49);
      if(r>.1)path+='L'+line(toward(b,a,r/ab))+'Q'+line(b)+' '+line(toward(b,c,r/bc));
    }
    return path+'L'+line(points.at(-1));
  }
  function draw(board){
    if(!board?.clientWidth)return;
    const px=board.clientWidth/6.18, py=board.clientHeight/7;
    const toScreen=([x,y])=>[(x+.55)*px,(6.5-y)*py];
    const boxes={};
    for(const el of board.querySelectorAll('.net-node')){
      const id=el.dataset.node,[x,y]=toScreen(layout[id]);
      boxes[id]={x,y,w:el.offsetWidth,h:el.offsetHeight};
    }
    board.querySelectorAll('path[data-edge]').forEach(path=>{
      const key=path.dataset.edge,[a,b]=key.split('-');
      const [s,t,via=[],out=0,into=0]=routes[key]||['u','d'];
      const start=port(boxes[a],s,out),end=port(boxes[b],t,into);
      const points=[start,...via.map(toScreen),end];
      const size=Math.min(7.6,px*.075,py*.095);
      const prev=points.at(-2);
      const dx=end[0]-prev[0],dy=end[1]-prev[1],len=Math.hypot(dx,dy);
      if(len){
        const inset=t==='d'?2.5:1;
        end[0]-=dx/len*inset;
        end[1]-=dy/len*inset;
      }
      const d=bends(points,Math.min(13,px*.09));
      const group=path.parentElement;
      group.firstElementChild.setAttribute('d',d);
      path.setAttribute('d',d);
      group.lastElementChild.setAttribute('transform',`translate(${end}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) scale(${size})`);
    });
  }

  function node(id){
    const [x,y,title,tiny]=layout[id];
    const full=esc(skills[id].title);
    return `<button class="net-node tone-${id[0]}" data-node="${id}" aria-label="${id} ${full}" aria-pressed="false"
      title="${id} · ${full}" style="left:${(x+.55)/6.18*100}%;top:${(6.5-y)/7*100}%">
      <b>${id}</b><span class="net-long">${full}</span><span class="net-mid">${esc(title)}</span><span class="net-tiny">${tiny.replace('|','<br>')}</span>
      </button>`;
  }
  function edge(e){
    return `<g class="net-edge" data-pair="${e.key}"><path class="net-cover"/><path data-edge="${e.key}" data-origin="${e.origin}"/><path class="net-tip" d="M0 0L-1.18 -.73Q-.9 0-1.18 .73Z"/></g>`;
  }
  const relationLegend=`<span class="net-key"><i></i>기초로 확인</span><span class="net-key dashed"><i></i>연습 순서</span>`;
  const shared=`<span class="net-common"><b>H</b>자기 점검 <b>S</b>소통 <em>· 전 단계 공통</em></span>`;
  function world(){
    return `<div class="net-window"><div class="net-sheet">
        ${window.mapTerrain.backdrop()}
        <div class="net-scale" aria-label="기초부터 심화까지">${levels.map(([y,title],i)=>
          `<div style="top:${(6.5-y)/7*100}%"><b>${i+1}</b><span>${title}</span></div>`).join('')}</div>
        <div id="skillNetwork" role="group" aria-label="36개 기능과 기초 관계">
          <svg class="net-lines" aria-hidden="true">${edges.map(edge).join('')}</svg>
          ${Object.keys(layout).map(node).join('')}
        </div></div></div>
      <div class="net-bottom"></div>`;
  }
  function updateBar(id){
    const label=id?'전체 연결 보기':'아래에서 위로 · 기능을 눌러 경로를 보세요';
    const bottom=root.querySelector('.net-bottom');
    bottom.innerHTML=id?`<button class="net-clear" data-action="clearNode" aria-label="선택 해제" title="${label}">${icon('x',18)}</button>
      <div class="net-current"><strong>${id} · ${esc(skills[id].title)}</strong><span><i></i>기초 ${adjacent(id,true).length} <i></i>다음 ${adjacent(id,false).length}</span></div>
      <button data-action="showGoals" class="net-open">세부 목표 ${icon('right',16)}</button>`:
      `<span class="net-guide">${icon('forward',18)}${label}</span>${relationLegend}${shared}`;
  }
  function trace(id){
    const board=root.querySelector('#skillNetwork');
    if(!board)return;
    const highlight=new Map(), links=new Map();
    for(const before of [true,false]){
      const role=before?'before':'after',todo=id?[id]:[];
      for(const key of todo)for(const e of adjacent(key,before)){
        const other=before?e.a:e.b;
        if(!highlight.has(other)&&other!==id){highlight.set(other,role);todo.push(other)}
        links.set(e.key,role);
      }
    }
    const direct=new Set([...adjacent(id,true),...adjacent(id,false)].map(e=>e.a===id?e.b:e.a));
    board.classList.toggle('tracing',!!id);
    for(const n of board.querySelectorAll('.net-node')){
      const k=n.dataset.node;
      n.dataset.role=k===id?'active':highlight.get(k)||'';
      n.classList.toggle('immediate',direct.has(k));
    }
    for(const g of board.querySelectorAll('.net-edge')){
      g.dataset.role=links.get(g.dataset.pair)||'';
      g.classList.toggle('immediate',g.dataset.pair.split('-').includes(id));
    }
  }
  let chosen='';
  const observer=new ResizeObserver(entries=>{for(const {target} of entries)draw(target)});
  function reset(){
    observer.disconnect();
    chosen='';
  }
  function showNode(id){
    const el=root.querySelector('.net-node[data-node="'+id+'"]');
    el?.focus({preventScroll:true});
    el?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function apply(id){
    const board=root.querySelector('#skillNetwork');
    chosen=id;
    if(!board.dataset.ready){
      board.dataset.ready='true';
      observer.observe(board);
      const preview=e=>{if(!chosen)trace(e.target.closest('.net-node')?.dataset.node||'')};
      board.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')preview(e)});
      board.addEventListener('pointerleave',()=>{if(!chosen)trace('')});
      board.addEventListener('focusin',preview);
      board.addEventListener('focusout',()=>{if(!chosen)trace('')});
    }
    board.querySelectorAll('.net-node').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.node===id)));
    trace(id);
    updateBar(id);
    draw(board);
  }
  window.skillNetwork={world,connections,reset,apply,showNode,draw,edges,layout,bends};
})();

