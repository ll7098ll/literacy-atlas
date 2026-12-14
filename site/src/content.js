(() => {
  'use strict';
  const {d, rw, pool}=window.ATLAS, {teaching:T, writing:W}=d;
  const {byKey}=window.atlasSearch;
  const {names,esc,icon,mark,meta,jump,links,paper,section,fold,para,pair,quote,steps,button}=window.UI;
  const rFor=id=>byKey.get('r/'+id).raw;
  const wFor=id=>byKey.get('w/'+id).raw;
  const tFor=id=>byKey.get('t/'+id).raw;
  const standards=codes=>`<div class="linkset">${codes.map(c=>jump('k/'+c,c+' · '+byKey.get('k/'+c).title)).join('')}</div>`;
  const papers=(...buttons)=>`<div class="papers">${buttons.join('')}</div>`;
  const readingDocs=j=>papers(paper('ra',j.worksheet_page),paper('pck',j.guide_page));
  const writingDocs=w=>papers(paper('wb',w.workbook_page,w.workbook_page+1),paper('wt',w.guide_page,w.guide_page+2));
  const learner=(kind,id,step=1,label='학생 화면')=>`<button data-class="${kind}/${id}" data-n="${step}" class="btn project">${icon('l',17)}${label}</button>`;
  const row=(key,info,step=0,title='')=>`<a href="#item=${encodeURIComponent(key)}&step=${step}" data-jump="${key}" data-to="${step}" class="next-row"><span><small>${esc(info)}</small><b>${esc(title||byKey.get(key).title)}</b></span>${icon('right',18)}</a>`;
  // Each phrase is taken verbatim from the passage. Multiple spans use |.
  const clues={
    J01:['전학 전날','수아 생일|수아에게 전화하기','지우개를 도로 필통에 넣었다','짝꿍이 그 자리에'],
    J02:['양철 지붕에 비가 온다','콩','마지막 한 알은','콩콩콩콩|콩콩|콩'],
    J03:['열림 버튼','나 먼저 내려간다!|신발 끈 다 맸어!','열림 버튼을 누른다|그제야 버튼에서 손을 뗀다','나 먼저'],
    J04:['아버지 구두 뒤축','어릴 적|오늘은 내 등 뒤에서','괜히','신발 끈을 다시 묶었다'],
    J05:['두레박','내 거다!','나눠 먹자!','물이 철철 넘쳤대'],
    J06:['혼자','강아지가 나뭇가지를 물고 온다','나뭇가지 팔에 이빨 자국','혼자|강아지|이빨 자국'],
    J07:['비가 그쳤는데도','물이 고여 있었다|낙엽','물이 아래로 빠지지 못한','낙엽이 빗물받이 구멍을 덮어'],
    J08:['밤 아홉 시|저녁 여섯 시','대출 한도는 세 권','월요일에 쉰다','밤 아홉 시|세 권|저녁 여섯 시|다섯 권'],
    J09:['어린이 강습반','7월 3일부터 5일까지|이 기간','단, 어린이 강습반은 옆 건물 로비에 모여','후문|옆 건물 로비'],
    J10:['종이 띠 두 장과 테이프','한 띠의 양 끝을 붙여|그 고리','그 고리에 통과시킨 다음','통과시킨 다음 양 끝을 붙이세요'],
    J11:['같은 수레|같은 지점','경사로의 같은 지점|경사로 끝부터','80cm|45cm|각각 한 번씩','각각 한 번씩'],
    J12:['마을 자료실','스무 살에|열 살 때','사라질|문을 닫는','마지막 안내 방송|떡메 소리'],
    J13:['무조건 토요일에?','40명 중 32명','토요 동아리 대화방에만','전교생에게 다시 묻자'],
    J14:['시설 담당 선생님께','높은 우산꽂이','한 주만|낮은 통도','도움 요청이 줄었는지'],
    J15:['주말 개방','다음 달부터 토요일에 강변길을 엽니다','주말|토요일|정할 예정이다','일요일 개방은 이용 상황을 본 뒤 정할 예정이다'],
    J16:['큰 나무 아래 컵 하나','컵을 돌려주면','컵 100개가 모일 때마다|매점이 묘목 한 그루를 기부','컵 100개가 모일 때마다'],
    J17:['끝내 안 나온다','나는 의자를 하나 더 폈다|기다리는 마음이 마지막 장 너머로 이어진다','의자를 하나 더','친구가 올지는 끝내 안 나온다'],
    J18:['빵집에서 제일 먼저','반죽이죠?','겨울엔','같은 시간에 반죽해도'],
    J19:['평균이 6점에서 8점으로 올랐다','희망자 18명|같은 독해 검사','비교 집단은 없었다','평균이 6점에서 8점으로 올랐다|비교 집단은 없었다'],
    J20:['다리 공사','5월 3일 마을 회의록|5월 8일 뱃사공 일기','승인함|배로 건넸다','5월 8일'],
    J21:['토요일 어린이실','어린이실|자료실','09시|11시|어린이실|자료실','도서관 담당자|이용자']
  };
  function passage(j,show=false,step=0){
    const swim=j.id==='J09';
    const terms=clues[j.id][(step||3)-1].split('|');
    const text=swim?j.text.split('\n').slice(1).join('\n'):j.text;
    if(terms.some(t=>!text.includes(t)))throw Error(j.id+'에 없는 단서');
    const html=esc(text).replace(new RegExp(terms.map(esc).map(t=>t.replace(/[.?]/g,'\\$&')).join('|'),'g'),word=>'<mark>'+word+'</mark>');
    return `<div class="passage ${swim?'pool':'type-'+(Number(j.id.slice(1))%4)} ${show?'hinted':''}">
      <div class="passage-copy"><div class="eyeline">${icon('r',16)}${esc(j.title)}</div>
        <h3>${esc(swim?j.text.split('\n')[0]:j.text_title)}</h3><p>${html}</p></div>
      ${swim?pool:''}
      </div>`;
  }
  function reply(answer,feedback){
    const first=feedback.indexOf('?');
    const q=first===-1?feedback:feedback.slice(0,first+1), note=first===-1?'':feedback.slice(first+1).trim();
    return `<div class="dialogue">
      <div><span class="bubble">${icon('o',18)}</span><div><b>학생의 말</b><p>“${esc(answer)}”</p></div></div>
      <div><span class="bubble">${icon('s',19)}</span><div><b>이렇게 물어보세요</b><p>${esc(q)}</p>${note?'<p class="note">'+esc(note)+'</p>':''}</div></div>
    </div>`;
  }
  const direct=k=>[
    ...T.genre_cases.filter(r=>r.standards.includes(k.code)).map(r=>'r/'+r.id),
    ...W.cases.filter(w=>w.standards.includes(k.code)).map(w=>'w/'+w.genre_case)
  ];
  function standard(x,n,query,origin,part){
    const k=x.raw, keys=direct(k), active=byKey.get(keys[n-1]||keys[0]);
    const focus=origin||query?.trim().toUpperCase(), rows=window.Inquiry.parts(k);
    const skill=(part!==''&&rows[part]?.skill)||k.thinking.find(t=>[t.skill,t.goal].includes(focus))?.skill||rows[0].skill;
    const pilot=window.ATLAS.pilots[k.code];
    const summary=pilot?pair('이 기준에서 할 판단',pilot.think):'';
    const separate=pilot||!rows.some(r=>r.skill===skill);
    const initial='<div class="nc-standard'+(separate?'':' nc-example')+'">'+window.Inquiry.teaching(k,skill,part,true)+'</div>'+
      '<div class="iq-actions">'+window.Inquiry.compare(k.code)+window.Curriculum.allButton()+'</div>'+
      summary+window.Thinking.standard(k,focus)+
      fold('교육과정 원문과 공식 근거',window.Curriculum.heading(k))+
      '<section class="nc-example">'+fold('전체 활동 발문과 관찰 예시',quote('학생에게 묻기',k.prompt)+pair('관찰 예시',k.check))+
      '<div class="papers">'+(separate?learner('k',k.code,1,'전체 활동 학생 화면'):'')+paper('activities',k.guidePage,'활동집 '+k.guidePage+'쪽')+'</div></section>';
    const practice=W.korean_examples.filter(e=>e.code===k.code);
    let html='';
    if(active){
      const {kind,id}=active, r=rFor(id), w=wFor(id), read=kind==='r';
      const opts=keys.map(key=>{const y=byKey.get(key); return `<option value="${keys.indexOf(key)+1}" ${active.key===key?'selected':''}>${esc(y.title)} · ${y.kind==='r'?'읽기':'쓰기'}</option>`}).join('');
      html=`<div data-stepzone class="connected"><div class="connect-head"><div class="chosen">
        <span class="direct">직접 연결</span><strong>${esc(active.title)}</strong>
        ${keys.length>1?icon('down',14)+'<select aria-label="연결된 자료 선택" data-step-select>'+opts+'</select>':''}
        </div>${jump(active.key,read?'읽기 4단계':'쓰기 6단계')}</div>`;
      if(read)html+=passage(r,true)+reply(r.student_response,r.feedback)+readingDocs(r);
      else html+=quote('쓰기 과제',w.task)+pair('학생 초고',w.draft)+fold('고쳐 쓴 글과 수정 이유',para(w.revision)+para(w.revision_reason))+writingDocs(w);
      html+='</div>';
      const other=(read?'w/':'r/')+id;
      html+=row(other,(read?'같은 글로 쓰기':'같은 글 읽기')+'  ·  '+(read?'쓰기':'읽기')+' 기준 '+(read?w:r).standards.join(' / '));
      html+=keys.filter(key=>key!==active.key&&key!==other).map(key=>row(key,'직접 연결  ·  '+byKey.get(key).sub)).join('');
    }
    if(k.earlierPrompt)html+=fold('다른 질문으로 연습하기',quote('추가 발문',k.earlierPrompt));
    if(practice.length)html+=section('기준별 쓰기 적용 예',practice.map(e=>para(e.teaching_example)+links(['w/'+e.case,'p/'+e.phase])).join(''));
    const skills=k.related_skills.map(id=>'s/'+id);
    if(!active){
      const s=byKey.get(skills[0]).raw;
      html+=fold('관련 기능으로 더 연습하기',pair(s.title,s.material)+para(s.question)+jump(skills[0],'질문과 도움말 보기'));
    }
    const extra=k.related_skills.filter(id=>!k.thinking.some(m=>m.skill===id));
    if(extra.length)html+=section('수업에서 함께 쓰는 기능',links(extra.map(id=>'s/'+id)));
    return initial+html+window.compareAbroad(k.code);
  }
  function pathway(kind,id){
    return `<div class="route">${[['r','읽기'],['w','쓰기'],['t','이어 보기']].map(([c,label])=>kind===c?`<strong>${icon(c,16)}${label}</strong>`:jump(c+'/'+id,label)).join('')}</div>`;
  }
  const extension=id=>{
    const add={J09:['L4','공연 공지와 기사 등 네 편으로 확장'],J01:['L2','같은 사건을 다른 인물의 눈으로'],J21:['L3','급식실 기록에서 출처와 단위 확인']};
    const x=add[id],far=tFor(id).far;
    return section('다른 글로 연습하기',para(far.task)+row('r/'+far.target,'다른 장르  ·  '+far.keep)+fold('확인할 행동',para(far.criterion))+(x?row('l/'+x[0],'통합 수업  ·  '+x[1]):''));
  };
  function read(x,n,query){
    const j=x.raw, {id}=j, step=n>=1&&n<=4?n:1, current=j.reading_route[step-1];
    const reaction=String(query||'').trim().split(/\s+/).some(t=>t.length>=2&&j.student_response.includes(t));
    const response=reply(j.student_response,j.feedback)+readingDocs(j);
    const options=j.reading_route.map(s=>s.order+'. '+s.phase);
    const content=`<div class="lesson-top">${pathway('r',id)}${learner('r',id,step)}</div>`+
      passage(j,false,step)+`<div class="actionline"><button class="plain" data-action="hint" aria-pressed="false">${icon('s',17)}<span>단서 보기</span></button>${jump('s/'+current.skill,current.skill+' · '+current.operation)}</div>`+
      (reaction?response:'')+`<div data-stepzone>${steps(options,step)}${quote(current.phase+' 질문',current.task)}</div>`+
      (reaction?'':response);
    const pilot=id==='J09'?fold('다른 반응에 맞춰 돕기',
      pair('“5일은 끝난 뒤예요.”','‘이 기간’을 날짜로 바꾸고 달력에서 3·4·5일을 짚어 봐요.')+jump('s/D1')+
      pair('“로비에 모인 다음엔 꼭 후문으로 가요.”','모일 곳과 그 뒤에 이용할 문이 각각 어디에 적혀 있지? 알 수 없는 곳은 비워 두고 담당자에게 물어볼 말을 적어 봐요.')+jump('s/H3')+
      pair('말로는 맞지만 문자에 장소가 없어요.','문자를 본 짝이 찾아갈 곳을 말하게 해요. 날짜와 대상, 장소, 행동 중 빠진 정보를 보태요.')+jump('s/E2')):'';
    return content+pilot+
      fold('읽는 목적과 교사 시범',pair('목적',j.purpose)+pair('소리 내어 생각하기',j.think_aloud)+pair('해석의 근거',j.interpretation))+
      fold('도움과 심화 활동',pair('도움',j.support)+pair('심화',j.extension)+paper('pck',j.overview_page))+
      fold('장르를 읽는 여섯 가지 질문',para(j.genre_knowledge)+T.genre_lenses.map(g=>pair(g.name,g.question)).join(''))+
      section('같은 글로 쓰기',para(j.writing)+row('w/'+id,'쓰기 기준  ·  '+wFor(id).standards.join(' / '))+row('t/'+id,'읽기와 쓰기를 잇는 질문'))+
      quote('새 자료로 확인하기',j.transfer)+extension(id)+section('이 글의 읽기 성취기준',standards(j.standards));
  }
  function write(x,n){
    const w=x.raw, id=x.id, step=n>=1&&n<=6?n:1, s=w.stages[step-1];
    const prev=W.relations.find(e=>e.source===s.id&&e.relation==='revisit_if');
    const back=prev?pair('앞 단계로 돌아갈 때',prev.condition)+jump(x.key,'다시 보기 · '+w.stages[Number(prev.target.at(-1))-1].title,Number(prev.target.at(-1))):'';
    const phase=W.phases.find(p=>p.id===s.phase), idx=phase.subskills.findIndex(f=>f.id===s.focus);
    const sub=phase.subskills[idx];
    return `<div class="lesson-top">${pathway('w',id)}${learner('w',id,step)}</div>`+
      quote('독자와 과제',w.task)+fold('원자료 · '+rFor(id).text_title,passage(rFor(id),false),step===1)+
      `<div data-stepzone>${steps(w.stages.map(s=>s.order+'단계'),step)}${section(s.title,para(s.question)+
        '<ol>'+s.actions.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ol>'+pair('교사의 시범',s.teacher_move))}</div>`+
      reply(s.observed_difficulty,s.feedback)+back+pair('여기까지 확인해요',s.criterion)+
      fold('이 단계의 지식과 기능',para(s.knowledge)+pair(sub.name,sub.action)+jump('p/'+s.phase,'쓰기 과정 · '+sub.name,idx+1)+links(s.related_skills.map(c=>'s/'+c)))+
      section('초고와 수정본',pair('학생 초고',w.draft)+fold('고쳐 쓴 예시',para(w.revision)+pair('이렇게 고친 이유',w.revision_reason)))+
      (prev?'':fold('검토 후 되짚기',para(w.review.trigger_and_action)+jump(x.key,w.review.return_to+'단계 · '+w.stages[w.review.return_to-1].title,w.review.return_to)))+
      writingDocs(w)+fold('장르 지식과 지도 방법',para(w.convention)+pair('어려운 점',w.challenge)+pair('도움',w.scaffold)+pair('심화',w.extension)+pair('생각 보여 주기',w.think_aloud))+
      (id==='J09'?fold('같은 공지로 할 일을 바꿔 보기',W.progression.map(([label,task,check])=>fold(label,para(task)+pair('확인할 점',check))).join('')+paper('wt',12)):'')+
      (id==='J13'?window.genreComparison():'')+quote('다시 써 보기',w.transfer)+row('t/'+id,'쓰기에서 읽기로',2)+extension(id)+section('이 과제의 쓰기 성취기준',standards(w.standards));
  }
  function transfer(x,n){
    const j=x.raw, step=n===2?2:n===3?3:1, dir=step===2?'WR':'RW', l=j.lessons[dir], f=j.far;
    const base=`<div class="lesson-top">${pathway('t',x.id)}${learner('t',x.id,step)}</div>`+para(j.judgment)+
      `<div data-stepzone>${steps(['읽기 → 쓰기','쓰기 → 읽기','다른 글에 적용'],step)}</div>`;
    if(step===3)return base+pair('이어 가는 방법',f.keep)+passage(rFor(f.target))+quote('새 글에서 해 볼 일',f.task)+
      fold('확인할 행동',para(f.criterion)+pair('바뀌는 조건',f.change))+row('r/'+f.target,'새 글의 읽기 수업')+papers(paper('rw',j.contrast_page));
    return base+fold('원자료 · '+j.text_title,passage(rFor(x.id)))+quote('시작하기',l.starter)+pair('교사의 말',l.teacher)+pair('학생 활동',l.student)+
      papers(paper('tp',l.sheet),paper('rw',j.guide_page,j.guide_page+1))+reply(l.difficulty,l.feedback)+
      section('읽고 쓰는 판단 연결하기',para(j.sequence.reason)+j.pairs.map(p=>fold(p.name,quote('연결 질문',p.prompts[dir])+
        pair('읽기',p.read.action)+jump('r/'+j.id,p.read.route,p.read.route_order)+
        pair('쓰기',p.write.action)+jump('w/'+j.id,p.write.stage,Number(p.write.stage_id.at(-1)))+
        pair('조건을 바꿔 보기',p.contrast.task)+pair('관찰할 행동',p.contrast.look_for))).join(''))+
      section('혼자 해 보기',para(l.probe.text)+quote(l.probe.response,l.probe.task)+fold('예시와 관찰 기준',para(l.probe.example)+para(l.probe.criterion)))+
      fold('수업을 이렇게 연결한 이유',para(l.mechanism)+pair('읽을 때',j.read_specific)+pair('쓸 때',j.write_specific));
  }
  function lesson(x,n){
    const l=x.raw,step=l.steps[n-1]?n:1,s=l.steps[step-1];
    const blocks=l.blocks.slice();
    if(l.id==='L3')blocks.reverse();
    const body=blocks.map((b,i)=>i===1&&l.id==='L2'&&step<3?fold(b.heading,para(b.text)):pair(b.heading,b.text)).join('');
    const helpers={L1:['B2','B3','B4'],L2:['A4','D2','G4'],L3:['F2','F3','G1','F4','G2'],L4:['C4','E2']};
    return `<div class="lesson-top"><b class="duration">${icon('clock')}${l.length}분 수업</b>${learner('l',l.id)}</div>`+
      para(l.goal)+pair('준비물과 공개 순서',l.prep)+readingDocs(l)+
      `<div data-stepzone>${steps(l.steps.map((s,i)=>(i+1)+'단계 · '+s.time),step)}${section(s.focus,para(s.move)+quote('학생에게 묻기',l.questions[step-1]))}</div>`+
      fold('수업에 쓰는 자료',body,true)+fold('예상 답과 다음 질문',para(l.check)+para(l.feedback))+
      section('학생 반응에 따라 살펴볼 기능',links(helpers[l.id].map(s=>'s/'+s)))+
      quote('새 과제',l.transfer)+section('관련된 다른 글',links(l.genres.map(id=>'r/'+id)))+
      fold('이 수업의 세부 목표',l.goals.map(id=>{const g=d.subgoals.find(g=>g.id===id);return jump('s/'+g.skill,id+' · '+g.behavior,'abc'.indexOf(id.at(-1))+1)}).join(''));
  }
  function observe(x,n){
    const o=x.obs, chosen=o.branches[n-1];
    return para(o.scene)+quote('먼저 이렇게 물어보세요',o.question)+
      `<div data-stepzone>${section('학생이 어떻게 답했나요?',`<div class="branches">${o.branches.map((b,i)=>`<button data-step="${i+1}" aria-pressed="${i+1===n}">${esc(b.label)}${icon(i+1===n?'check':'right',16)}</button>`).join('')}</div>`)}</div>`+
      (chosen?section('다음에 해 볼 일',para(chosen.help)+row(chosen.to,names[chosen.to[0]]+'에서 이어 가기',chosen.step||0)):'')+
      section('관련 활동',links([...new Set(o.branches.map(b=>b.to))]))+para('한 번의 답으로 원인을 정하지 않고, 도움을 바꾼 뒤 어떤 변화가 있었는지 살펴보세요.');
  }
  function comparison(k){
    const primary=direct(k.raw).map(key=>byKey.get(key));
    const outputs={'4국02-02':'예를 덜어 내고 문단의 중심 생각을 담은 한 문장','6국02-01':'공을 반납할 사람과 대여 기록을 잇는 한 문장','4국01-01':'들은 말에서 중요한 내용만 골라 다시 말한 요지'};
    return `<div class="comparison">${mark(k)}<small>${esc(k.sub)}</small><h3>${esc(k.title)}</h3>${pair('성취기준 원문',k.raw.statement)}${window.Thinking.standard(k.raw,'',true)}${pair('활동 자료',k.raw.material)}${quote('교사의 질문',k.raw.prompt)}
       ${pair('관찰 예시',k.raw.check)}${pair('연결 자료의 결과물 예시',outputs[k.id])}
       ${section(primary.length?'직접 연결 자료':'관련 기능을 통한 연습',links(primary.length?primary.map(x=>x.key):k.raw.related_skills.map(s=>'s/'+s)))}
       ${jump(k.key,'이 기준 열기')}</div>`;
  }
  const render={k:standard,r:read,w:write,l:lesson,t:transfer,o:observe};
  window.AtlasContent={comparison,render:(x,n,q,origin,part)=>(render[x.kind]||window.renderEvidence)(x,n,q,origin,part),learner};
})();

