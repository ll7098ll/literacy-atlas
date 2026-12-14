(() => {
  'use strict';
  const {d,marks}=window.ATLAS;
  const {byKey}=window.atlasSearch;
  const {esc,icon,jump,quote}=window.UI;
  const {points,landscape}=window.mapTerrain;

  // An editorial route through increasingly complex tasks. The actual links
  // between individual goals in goalgraph.js come only from the source edges.
  const nodes={
    A:{n:1,name:'말과 소리',label:'말과 소리',symbol:'4국01-01',skills:['A1','A2','A3','A4'],
      desc:'말소리를 나누고 다시 합쳐 봅니다. 익숙한 낱말에서 출발해 일어난 일을 내 말로 들려줍니다.',
      example:['s/A1','‘소’와 ‘손’의 끝소리 비교하기']},
    B:{n:2,name:'한글 읽고 쓰기',label:'한글 읽고 쓰기',symbol:'2국02-01',skills:['B1','B2','B3','B4'],
      desc:'낱자와 소리를 짝지어 글자를 읽습니다. 말소리가 달라져도 그대로 적는 부분을 찾아봅니다.',
      example:['l/L1','‘꽃이’와 ‘꽃만’ 소리 비교하기 · 15분']},
    C:{n:3,name:'낱말과 문장',label:'낱말과 문장',symbol:'4국04-01',skills:['C1','C2','C3','C4','E1'],
      desc:'문맥으로 낱말의 뜻을 짐작하고 누가 무엇을 했는지 살핍니다. 조건이 달라지면 문장의 뜻이 어떻게 바뀌는지 설명합니다.',
      example:['r/J09','수영장 공지에서 예외 찾기',3]},
    D:{n:4,name:'글 읽고 해석하기',label:'글 읽고 해석하기',symbol:'4국02-03',skills:['D1','D2','D3','D4'],
      desc:'글에 직접 드러난 정보와 그로부터 짐작한 내용을 구별합니다. 여러 문장을 엮어 글 전체의 요지를 찾아봅니다.',
      example:['r/J01','수아가 지우개를 넣은 까닭 찾기',3]},
    E:{n:4,name:'글 쓰고 고치기',label:'글 쓰고 고치기',symbol:'6국03-05',skills:['E2','E3','E4'],
      desc:'독자와 목적에 맞게 문장을 묶어 한 편의 글을 씁니다. 독자가 실제로 어떻게 읽었는지 확인하고 고쳐 씁니다.',
      example:['w/J09','보호자가 읽을 안내 문자 다듬기',5]},
    F:{n:5,name:'여러 자료 종합하기',label:'여러 자료 종합하기',symbol:'6국06-02',skills:['F1','F2','F3','F4'],
      desc:'여러 글의 출처와 수치를 대조하고, 기록마다 다르게 말하는 까닭을 따집니다. 확인한 정보를 쟁점별로 묶어 씁니다.',
      example:['l/L3','기사 제목에 빠진 단위 · 30분']},
    G:{n:6,name:'논증·탐구·창작',label:'논증·탐구·창작',symbol:'12독작01-09',skills:['G1','G2','G3','G4'],
      desc:'근거와 반론을 살펴 내 주장을 다듬거나, 증거로 새로운 설명을 만듭니다. 관점을 바꿔 같은 이야기를 새롭게 쓸 수도 있습니다.',
      example:['w/J13','투표 결과를 근거로 주장 쓰기']},
    H:{name:'스스로 점검하기',symbol:'6국02-05',skills:['H1','H2','H3','H4'],
      desc:'읽고 쓰는 목적을 정하고 이해가 막히는 지점을 찾습니다. 전략을 바꿔 보고 다른 상황에서도 통하는지 확인합니다.',
      example:['s/H3','다른 방법으로 다시 확인하기']},
    S:{name:'독자와 소통하기',symbol:'9국03-08',skills:['S1','S2','S3','S4'],
      desc:'읽고 싶은 글을 고르고, 글을 주고받는 사람을 생각합니다. 자료의 출처를 밝히고 여러 매체로 생각을 나눕니다.',
      example:['s/S3','함께 만든 글에 출처 남기기']}
  };
  const symbols={
    A1:'2국05-01',A2:'2국01-01',A3:'4국04-02',A4:'9국05-04',
    B1:'2국04-01',B2:'2국03-01',B3:'2국04-02',B4:'4국03-04',
    C1:'4국04-02',C2:'2국02-02',C3:'4국04-03',C4:'4국04-04',
    D1:'2국02-03',D2:'6국02-02',D3:'4국02-02',D4:'4국05-04',
    E1:'2국03-03',E2:'4국03-01',E3:'9국03-02',E4:'9국03-08',
    F1:'6국06-01',F2:'6국06-02',F3:'9국02-06',F4:'6국02-04',
    G1:'9국02-05',G2:'6국03-02',G3:'12독작01-09',G4:'6국05-05',
    H1:'6국02-05',H2:'4국02-03',H3:'9국02-08',H4:'4국05-01',
    S1:'2국02-05',S2:'2국03-04',S3:'9국03-09',S4:'6국06-03'
  };
  const examples={
    A1:'‘소나기’를 소·나·기로 나눴다가 다시 합쳐요.',
    A2:'‘나는 간다’를 ‘너는 간다’로 바꾸며 달라진 글자를 찾아요.',
    A3:'책을 빌려주는 일과 선물하는 일의 차이를 말해요.',
    A4:'공이 있는 곳과 민지가 공을 찾을 곳을 구별해요.',
    B1:'‘나’와 ‘마’를 듣고 첫소리에 맞는 자모를 골라요.',
    B2:'‘구’에 받침 ㄴ을 붙여 ‘군’으로 읽어요.',
    B3:'‘꽃이’와 ‘꽃만’에서 소리가 달라도 같은 글자를 찾아요.',
    B4:'‘노란 꽃이 핀다’를 적고 빠진 낱말을 확인해요.',
    C1:'‘덮다’와 ‘덮개’의 공통된 뜻을 찾아요.',
    C2:'‘파란 모자를 쓴 학생’을 뜻에 맞게 끊어 읽어요.',
    C3:'‘민지가’와 ‘민지를’에서 부른 사람이 누구인지 짚어요.',
    C4:'비가 와도 열리는 공연과 취소되는 공연을 나눠요.',
    E1:'짝이 장면을 그릴 수 있도록 한 문장으로 설명해요.',
    D1:'‘그 위에 길을 그렸다’에서 ‘그’가 가리키는 말을 찾아요.',
    D2:'물뿌리개에 구멍이 났다는 단서로 예상을 고쳐요.',
    D3:'길을 찾기 어려웠던 문제와 해결 방법을 묶어 요약해요.',
    D4:'‘기다렸다’와 ‘시곗바늘만 한 바퀴 돌았다’를 비교해요.',
    E2:'공연에 오는 친구가 먼저 알아야 할 정보를 골라요.',
    E3:'도서관에서 책을 찾기 쉬운 까닭을 한 문단으로 써요.',
    E4:'친구가 엉뚱한 곳에 간 까닭을 찾아 안내문을 고쳐요.',
    F1:'행사장 위치와 이전 이유를 각각 어디서 찾을지 정해요.',
    F2:'두 기사가 인용한 설문이 같은 것인지 확인해요.',
    F3:'방문자 100명과 입장 130회가 어떻게 다른지 설명해요.',
    F4:'설문과 운영 기록을 근거로 도서관 연장 운영을 논해요.',
    G1:'입장 횟수만으로 독서량이 늘었다고 할 수 있는지 따져요.',
    G2:'일요일 이용자 수를 반영해 야간 개방 제안을 고쳐요.',
    G3:'시험 기간이 끝난 뒤에도 이용자가 많을지 조사해요.',
    G4:'공이 사라진 사건을 두 인물의 눈으로 다시 써요.',
    H1:'축제에서 무엇을 알아볼지 정하고 관련 자료를 찾아요.',
    H2:'무료와 유료가 함께 적힌 공지에서 모순을 찾아요.',
    H3:'다시 읽어도 알 수 없는 조사 출처를 확인할 방법을 찾아요.',
    H4:'시간표와 취소 알림을 함께 보고 갈 시간을 정해요.',
    S1:'읽을 글을 고르고 계속 읽을지 바꿀지 정해요.',
    S2:'글에 담은 긴장감이 독자에게 전해졌는지 확인해요.',
    S3:'자료를 찾은 사람과 요약한 사람의 역할을 밝혀요.',
    S4:'대출 권수와 독자 수를 혼동한 기사 제목을 고쳐요.'
  };
  const keys=Object.keys(nodes);
  const stationOf=id=>keys.find(k=>nodes[k].skills.includes(id));
  const skills=Object.fromEntries(d.skills.map(s=>[s.id,s]));
  const root=document.getElementById('atlasMap');
  const mobile=matchMedia('(max-width:820px)');
  const stationName=k=>nodes[k].n?nodes[k].n+'단계':'공통 기능';
  const glyph=id=>marks[symbols[id]]||marks[nodes[stationOf(id)].symbol];
  const shape=k=>`<button type="button" data-station="${k}" aria-pressed="false" class="stage-pin" style="--sx:${points[k][0]/10}%;--sy:${points[k][1]/8.4}%">
    <span class="pin-num">${nodes[k].n}<span class="sr">단계</span></span><span>${nodes[k].label}</span></button>`;
  const common=k=>`<button type="button" class="shared-pin" data-station="${k}" aria-pressed="false">${icon(k==='H'?'check':'o',17)}${nodes[k].name}</button>`;
  const network=window.skillNetwork;
  function initNetwork(){
    root.innerHTML=`<section class="net-world" aria-label="문해력 기능 지도">
      <div class="net-top">
        <h1>문해력 성장 지도</h1>
        ${window.goalMap.picker(false)}
        <div class="net-tools">
          <button data-action="legend" aria-label="지도 읽는 법">${icon('info',17)}<span>지도 읽는 법</span></button>
        </div>
      </div>${network.world()}</section>
      <section id="mapPanel" tabindex="-1" aria-label="선택한 기능과 세부 목표" hidden></section>`;
  }
  function init(){
    root.innerHTML=`<section class="map-world" aria-labelledby="mapTitle">
        <div class="map-land">
          <div class="map-heading"><h1 id="mapTitle">문해력 성장 지도</h1>
            <p>아래에서 위로, 기초부터 심화까지</p></div>
          ${landscape()}
          <button class="switch-network" data-action="network">${icon('b',16)}기능 지도 <b>36</b></button>
          <div class="map-stations" role="group" aria-label="과제의 복잡도에 따른 여섯 단계">${Object.keys(points).map(shape).join('')}</div>
          <span class="map-start" aria-hidden="true">출발 ${icon('forward',15)}</span>
        </div>
        <div class="map-shared"><b>모든 단계에서</b>${common('H')}${common('S')}
        <button class="map-key" data-action="legend" aria-label="지도 읽는 법">${icon('info',17)}<span>지도 읽는 법</span></button></div>
      </section>
      <section id="mapPanel" tabindex="-1" aria-label="선택한 단계와 세부 목표"></section>`;
  }
  function stageBtn(k,back=false){
    return `<button class="stage-move ${back?'':'ahead'}" data-move="${k}" aria-label="${stationName(k)} ${nodes[k].name}">
      ${back?icon('back',17):''}<span>${nodes[k].n}. ${nodes[k].name}</span>${back?'':icon('forward',17)}</button>`;
  }
  function stageDetail(k,from){
    const node=nodes[k], [target,label,step]=node.example, entry=byKey.get(target);
    const side=k==='D'?'E':k==='E'?'D':'';
    const buttons={
      A:stageBtn('B'),B:stageBtn('A',true)+stageBtn('C'),C:stageBtn('D')+stageBtn('E'),
      D:stageBtn('C',true)+stageBtn('F'),E:stageBtn('C',true)+stageBtn('F'),
      F:stageBtn(from==='E'?'E':'D',true)+stageBtn('G'),G:stageBtn('F',true)+`<button class="stage-move ahead" data-move="A">${icon('reset',16)}첫 단계로</button>`
    };
    return `<div class="map-inside">
      <div class="map-cap"><span>${stationName(k)}</span>
      ${node.n?`<div class="stage-meter" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i class="${i<node.n?'reached':''}"></i>`).join('')}</div>`:'<b>모든 단계에서 함께 사용해요</b>'}
      <button data-action="mapTop" class="map-top">${icon('map',17)}지도 보기</button></div>
      <h2>${node.name}</h2>
      <p class="map-desc">${node.desc}</p>
      ${side?`<button class="parallel" data-move="${side}">${icon('t',16)}같은 단계에서 <b>${nodes[side].name}</b>${icon('right',14)}</button>`:''}
      <div class="map-list-heading"><h3>${node.n?'이 단계의 기능':'함께 쓰는 기능'} <span>${node.skills.length}</span></h3><small>선택하면 세부 목표가 열려요</small></div>
      <div class="map-skills">${node.skills.map(id=>{
        const s=skills[id];
        return `<button data-skill="${id}" class="map-skill">${glyph(id)}<span><strong>${esc(s.title)}</strong><small>${esc(examples[id])}</small></span>${icon('right',16)}</button>`;
      }).join('')}</div>
      <a class="map-try" href="#item=${encodeURIComponent(target)}&step=${step||0}" data-jump="${target}" data-to="${step||0}">
      <span class="try-icon">${icon(entry.kind,22)}</span><span><small>수업 예시</small><b>${esc(label)}</b></span>${icon('right',17)}</a></div>
      <div class="map-nav">${buttons[k]||stageBtn(from||'A',true)}</div>`;
  }
  function skillDetail(k,id,isNet=false){
    const sk=skills[id], c=d.teaching.cards.find(c=>c.skill===id);
    return `<div class="map-inside"><div class="map-cap">
      ${isNet?`<button data-action="mapTop" class="map-return net-return">${icon('back',17)}기능 지도</button>
        <span>${stationName(k)} · ${id}</span><button class="net-dismiss" data-action="clearNode" aria-label="선택 해제">${icon('x',19)}</button>`:
        `<button class="map-return" data-move="${k}">${icon('back',17)}${stationName(k)} · ${nodes[k].name}</button>
        <button data-action="mapTop" class="map-top">${icon('map',17)}지도 보기</button>`}</div>
      <div class="skill-name">${glyph(id)}<h2>${esc(sk.title)}</h2></div>
      <p class="map-desc">${esc(examples[id])}</p>
      <button class="gm-expand" data-expand-skill="${id}">${icon('search',17)}이 기능의 세부 목표를 지도에서 보기${icon('right',15)}</button>
      ${window.Thinking.showAll(id)}
      ${window.goalGraph(id)}
      ${isNet?network.connections(id):''}
      <div class="map-material"><b>수업 자료</b><p>${esc(c.material)}</p></div>
      ${quote('수업에서 해 볼 질문',c.question)}
      <div class="near-skills"><h3>함께 볼 기능</h3>
      ${sk.related.map(i=>`<button data-skill="${i}"><small>${stationName(stationOf(i))}</small>${esc(skills[i].title)}${icon('right',15)}</button>`).join('')}</div>
      </div><div class="map-nav"><a data-jump="s/${id}" href="#item=s%2F${id}" class="stage-move ahead">${icon('r',18)}수업 활동과 지도 방법 보기${icon('forward',17)}</a></div>`;
  }
  function render(state,restore={}){
    if(state.chart==='goals'){
      network.reset();
      root.classList.remove('network-view','inspect','has-choice');
      window.goalMap.render(state,restore);
      return;
    }
    window.goalMap.reset();
    const isNet=state.chart!=='stages';
    const changed=!root.children.length||root.classList.contains('network-view')!==isNet;
    root.classList.toggle('network-view',isNet);
    root.classList.toggle('inspect',!!(isNet&&state.skill&&restore.inspect));
    root.classList.toggle('has-choice',isNet&&!!state.skill);
    if(changed){
      network.reset();
      if(isNet)initNetwork();else init();
    }
    const k=state.station, id=state.skill, panel=document.getElementById('mapPanel');
    if(isNet){
      panel.hidden=!id;
      panel.innerHTML=id?skillDetail(k,id,true):'';
      panel.scrollTop=restore.panelTop||0;
      network.apply(id);
      document.title=(id?skills[id].title+' · ':'')+'문해력 성장 지도';
      document.getElementById('announcer').textContent=id?skills[id].title+' · 기초 기능과 다음 기능 표시':'36개 기능 전체 보기';
      root.scrollTop=0;
      return;
    }
    for(const el of root.querySelectorAll('[data-station]')){
      el.setAttribute('aria-pressed',String(el.dataset.station===k));
    }
    const route={A:'AB',B:'AB BC',C:'BC CD CE',D:'CD DF',E:'CE EF',F:'DF EF FG',G:'FG'};
    for(const road of root.querySelectorAll('[data-road]'))road.classList.toggle('on',(route[k]||'').includes(road.dataset.road));
    panel.innerHTML=id?skillDetail(k,id):stageDetail(k,state.from);
    document.title=(id?skills[id].title:nodes[k].name)+' · 문해력 성장 지도';
    document.getElementById('announcer').textContent=stationName(k)+' '+nodes[k].name+(id?' · '+skills[id].title:'');
    panel.scrollTop=restore.panelTop||0;
    root.scrollTop=restore.mapTop||0;
  }
  function focusPanel(){
    const panel=document.getElementById('mapPanel');
    if(root.classList.contains('network-view')){
      if(panel.hidden)return;
      root.classList.add('inspect');
      panel.focus({preventScroll:true});
      return;
    }
    if(mobile.matches)panel.scrollIntoView({block:'start'});
    panel.focus({preventScroll:true});
  }
  function focusMap(station){
    root.scrollTop=0;
    if(root.classList.contains('network-view')){
      root.classList.remove('inspect');
      const id=root.querySelector('.net-node[aria-pressed="true"]')?.dataset.node;
      if(id)network.showNode(id);else root.focus({preventScroll:true});
      return;
    }
    root.querySelector('[data-station="'+station+'"]')?.focus({preventScroll:true});
  }
  const legend=()=>`<div class="map-help">
    <h3>세부 목표 108개로 확대하기</h3>
      <p>기능을 고른 뒤 ‘목표 108’을 누르면 그 기능을 중심으로 목표 지도가 펼쳐집니다. 기능 위에서 Ctrl을 누르고 휠을 위로 굴리거나 키보드로 기능에 초점을 맞춘 뒤 +를 눌러도 됩니다. 빈 곳을 끌거나 화면을 밀어 이동하고, ‘기능 36’을 눌러 돌아가세요.</p>
    <p>목표 지도는 원고에 기록된 관계만 표시합니다. 실선은 해당 과제에서 기초로 확인할 목표이고 점선은 수행 순서입니다. ‘기초만’으로 실선만 남기거나 ‘모든 관계’로 조건부 도움과 되짚기까지 살펴보세요.</p>
    <p>목표를 누르면 바탕이 되는 경로는 청록색, 다음 경로는 보라색으로 나타납니다. ‘경로 맞춤’을 누르면 연결된 목표들이 한 화면에 들어옵니다. 아래쪽의 목표 번호를 눌러 이동하거나 선택한 목표 이름을 눌러 설명을 보세요. 화살표가 없는 목표는 순서가 정해져 있지 않습니다.</p>
    <h3>36개 기능을 잇는 화살표</h3>
    <p>맨 아래에서 시작해 화살표 방향으로 읽습니다. 같은 단계 안에서도 앞뒤로 연결될 수 있습니다. 기능을 누르면 바탕이 되는 길은 청록색, 이어서 할 길은 보라색으로 표시됩니다. 진한 테두리는 바로 앞뒤의 기능입니다.</p>
    <p>실선은 원고의 세부 목표 중 다른 기능을 먼저 확인하도록 제안한 18개 관계입니다. 점선은 수업에서 이어 해 볼 만한 연습 순서입니다. 각 연결의 이유는 기능을 선택한 뒤 세부 목표 화면에서 볼 수 있습니다.</p>
    <p>H와 S는 모든 단계에서 쓰는 공통 기능입니다. 예시 과제에 맞춰 지도 곳곳에 놓았습니다. 확대하면 지도를 움직여 볼 수 있습니다. 선택한 기능을 한 번 더 누르면 전체 연결이 나타납니다.</p>
    <h3>1단계부터 6단계까지</h3>
    <p>말소리에서 낱말과 문장으로, 한 편의 글에서 여러 자료를 활용하는 과제로 범위를 넓혀 갑니다. 지도는 과제의 복잡도를 기준으로 구성한 수업 예시입니다. 학생의 학년이나 숙달 등급을 매기지 않습니다.</p>
    <h3>두 갈래 길과 공통 기능</h3>
    <p>4단계에서는 읽기와 쓰기를 오가며 연습합니다. 이야기를 재창작할 때는 글의 표현을 살펴본 뒤 바로 창작 활동을 열어도 좋습니다. 자기 점검과 독자 소통은 모든 단계에서 함께 사용합니다.</p>
    <h3>세부 목표의 화살표</h3>
    <p>세부 목표마다 연습할 사고 기능, 학생의 행동, 관련 성취기준 코드를 표시했습니다. 목표를 누르면 기준의 해당 구절과 연결 이유를 볼 수 있습니다. ‘연결된 성취기준’에서 학년군과 영역별로 찾아보세요.</p>
    <p>각 기능 안의 작은 지도에서 실선은 해당 과제에서 먼저 확인해 볼 행동, 점선은 과제를 수행하는 순서를 뜻합니다. 화살표가 없는 목표는 따로 살펴보세요.</p>
    <div class="linkset">${jump('s/C4','조건과 예외 수업 보기')}${jump('a/TASK1','과제 분석 예시')}</div>
  </div>`;
  window.LiteracyMap={nodes,stationOf,render,focusPanel,focusMap,legend};
})();

