// The catalogue and the search index share one item per destination.
(() => {
  'use strict';
  const { d, rw, curriculum } = window.ATLAS;
  const { teaching, writing } = d;
  const branch = (label, help, to, step) => ({ label, help, to, ...(step ? { step } : {}) });
  const unsure = (help, to, step) => branch('잘 모르겠어요', help, to, step);
  const observations = [
    {
      group: '소리와 표기',
      quote: '‘꽃이’를 ‘꼬치’로 썼어요.',
      scene: '꽃 그림을 보여 주며 “꽃이 피었다. 꽃만 남았다.”를 읽어 주세요. 글자 카드는 잠시 가려 둡니다.',
      question: '그림 이름만 한 글자로 써 볼래? 어려우면 ‘꽃’과 ‘꼿’ 중에서 골라 봐.',
      branches: [
        branch('‘꽃’을 골라요', '‘꽃’ 카드 뒤에 ‘이’와 ‘만’을 바꿔 붙여요. 다른 소리가 나도 그대로 남는 글자를 짚게 한 뒤 카드를 가리고 다시 받아써요.', 's/B3'),
        branch('받침 자리를 헷갈려요', '‘군’에서 ㄴ을 빼고 ‘구’를 읽어 봐요. ‘소’에 ㄴ을 붙여 ‘손’을 만든 뒤 ‘꽃’의 받침 자리로 돌아와요.', 's/B2'),
        branch('들은 말을 빠뜨려요', '“노란 꽃이 핀다.”를 통째로 따라 말하게 해요. 말로 다 옮기면 낱말 카드와 쓴 글을 맞대고, 말에서도 빠지면 짧게 끊어 들려줘요.', 's/B4'),
        unsure('말로 그림 이름을 확인하고, 읽어 주기와 글자 고르기, 혼자 쓰기를 한 번에 하나씩 시도해요. 어떤 도움 뒤에 표기가 달라졌는지 살펴봐요.', 'l/L1')
      ]
    },
    {
      group: '글의 뜻',
      quote: '다 읽었는데 무슨 뜻인지 모르겠어요.',
      scene: '지금 읽은 글에서 어려운 한 문장을 고릅니다. 학생이 혼자 읽은 뒤 같은 대목을 교사가 읽어 줍니다.',
      question: '내가 읽어 주면 뜻이 좀 더 잘 들어오니? 어느 말부터 어려웠는지 짚어 줄래?',
      branches: [
        branch('들으면 이해해요', '뜻이 함께 이어지는 낱말끼리 묶어 읽어 줘요. 같은 문장을 스스로 끊어 읽고 뜻을 한 번 더 말해 보게 해요.', 's/C2'),
        branch('낱말에서 막혀요', '낯선 말의 앞뒤를 짚고 그 자리에 다른 낱말을 넣어 봐요. 바꾼 말로 읽어도 문장의 뜻이 통하는지 물어요.', 's/C1'),
        branch('조건이 바뀌면 헷갈려요', '같은 규칙이 적용되는 사람과 다르게 행동할 사람을 나눠요. 각각 어디를 읽고 그렇게 생각했는지 말하게 해요.', 's/C4'),
        branch('한 문장씩은 아는데 요지를 놓쳐요', '각 문단이 답하는 질문을 만들어요. 구체적인 예를 가려도 남겨야 할 내용을 한 문장으로 말해 봐요.', 's/D3'),
        unsure('교사가 한 문장씩 읽어 주고 이해가 끊긴 곳에서 멈추게 해요. 고른 대목에서 아는 내용과 확인할 말을 나란히 적어요.', 's/H2')
      ]
    },
    {
      group: '글의 뜻',
      quote: '비가 오면 전부 취소예요.',
      scene: '비가 오면 모든 공연이 취소됩니다. 단, 인형극은 강당에서 엽니다.',
      question: '‘단’ 뒤에 따로 나온 공연은 뭐지? 그 공연은 어디서 열려?',
      branches: [
        branch('인형극과 강당을 찾았어요', '인형극 표와 마술 표를 ‘강당’과 ‘취소’ 두 칸에 나눠 놓아요. 각각 어느 문장을 보고 결정했는지 물어요.', 's/C4'),
        branch('두 공연이 다 취소라고 해요', '“인형극만은 달라요.”로 바꿔 읽고 공연 이름과 장소를 짝지어요. 처음 공지로 돌아가 두 표를 다시 나눠요.', 's/C4'),
        branch('다른 공지에서도 확인하고 싶어요', '7월 5일에 자유 수영 이용자와 강습반은 어디로 먼저 갈까요? 모이는 장소와 나중에 이용할 문을 구분하고, 공지에 없는 정보는 빈칸으로 남겨요.', 'r/J09', 3),
        unsure('두 공연 이름을 먼저 읽어 주고 표 하나씩 골라 갈 곳을 말하게 해요. 설명을 가리고 두 표의 행선지를 다시 묻습니다.', 's/C4')
      ]
    },
    {
      group: '글의 뜻',
      quote: '마음은 알겠는데 어느 대목 때문인지는 몰라요.',
      scene: '수아는 달력에서 자기 생일을 지웠어요. 짝꿍이 ‘수아에게 전화하기’라고 쓰자 수아는 지우개를 넣었어요.',
      question: '처음과 끝에서 수아의 행동은 어떻게 달라졌지? 마지막에는 왜 지우지 않았을까?',
      branches: [
        branch('처음 행동만 이야기해요', '처음에 지운 말과 나중에 남긴 말을 다른 색으로 짚어요. 두 행동에 모두 어울리는 마음을 물어봐요.', 'r/J01', 3),
        branch('마음과 행동을 잇기 어려워해요', '“나는 처음에 이렇게 생각했는데, 나중에 이 대목을 보고 생각을 바꿨어.”라는 틀로 근거를 말해 봐요. 해석이 여러 가지라도 글과 맞는지 함께 살펴요.', 's/D2'),
        branch('두 행동을 함께 설명해요', '짝꿍의 눈으로 뒷장면을 써 봐요. 짝꿍이 직접 본 행동과 알 수 없는 수아의 속마음을 나눠요.', 's/G4'),
        unsure('이야기를 읽어 주고 처음과 나중의 손동작을 따라 하게 해요. 어느 순간 달라졌는지 원문에서 짚어 봐요.', 'r/J01', 2)
      ]
    },
    {
      group: '쓰기와 고쳐쓰기',
      quote: '말로는 되는데 글이 뒤죽박죽이에요.',
      scene: '처음 오는 친구에게 약속 장소까지 오는 길을 말로 안내한 뒤 짧은 문자로 남겨 보게 합니다.',
      question: '방금 한 말을 한 문장으로 적을 수 있니? 처음 오는 친구가 가장 먼저 알아야 할 건 뭘까?',
      branches: [
        branch('한 문장을 쓰기 어려워요', '학생이 한 말을 그대로 받아 적어 읽어 줘요. 누가 무엇을 하는지 짚고 핵심을 한 문장으로 직접 적어 보게 해요.', 's/E1'),
        branch('중요한 정보가 뒤에 있어요', '첫 줄만 보고 짝이 어디로 갈지 물어요. 대상과 장소를 앞으로 옮겨 짝이 찾은 곳이 달라지는지 확인해요.', 's/E2'),
        branch('관계없는 예도 섞여요', '중심 생각을 먼저 적고 각각의 예가 어떤 점을 뒷받침하는지 물어요. 답하기 어려운 예는 잠시 빼고 문단을 읽어 봐요.', 's/E3'),
        unsure('말로 설명하기, 교사가 받아 적은 글에서 순서 고르기, 직접 한 줄 쓰기를 차례로 해 봐요. 어디서 말한 뜻이 달라졌는지 살펴요.', 'p/WR4')
      ]
    },
    {
      group: '근거와 판단',
      quote: '기사가 두 편이니 증거도 두 개죠.',
      scene: '학교 소식지와 방송부가 잔반량에 대해 보도했어요. 두 보도는 모두 급식실 기록 A를 인용했어요.',
      question: '매체 이름을 가리면 두 기사는 어디에서 수치를 가져왔지? 기관과 기록 이름을 짚어 볼까?',
      branches: [
        branch('인용한 곳을 못 찾아요', '“급식실 기록 A 인용”에서 자료 이름에 밑줄을 그어요. 기사를 낸 곳과 조사한 곳을 나눠 적어요.', 's/F2'),
        branch('같은 기록을 찾고도 두 번 세요', '두 기사에서 인용한 자료로 각각 선을 긋고 도착한 기록만 세어 봐요. 독립된 조사인지 판단한 이유를 물어요.', 's/F2'),
        branch('출처는 같은데 숫자가 다르대요', '두 기사가 잰 대상을 나눠요. 급식실 표에서 잔반 총량과 한 사람이 남긴 양을 따로 비교해요.', 'l/L3', 2),
        branch('근거를 구별해 글을 쓰고 싶어요', '자료마다 쟁점에 보태는 답을 한 칸씩 적고 출처를 남겨 한 문장으로 이어요.', 's/F4'),
        unsure('기사를 한 편씩 읽어 주고 기록 이름을 보기에서 고르게 해요. 정답을 가리고 두 보도가 몇 건의 조사에 기대는지 다시 물어요.', 'l/L3', 3)
      ]
    },
    {
      group: '근거와 판단',
      quote: '입장 횟수가 늘었으니 책도 더 읽었어요.',
      scene: '도서관의 하루 입장 횟수는 3월에 100회, 4월에 130회였어요. 기사 제목은 ‘독서량 30% 증가’예요.',
      question: '표에서 센 건 입장 횟수일까, 읽은 책 수일까? 한 사람이 책을 안 읽고 두 번 들어가면 어떻게 기록될까?',
      branches: [
        branch('읽은 책이 두 권 늘었다고 해요', '책을 펼치지 않고 두 번 출입하는 상황을 보여 줘요. 들어간 횟수와 읽은 책 수를 따로 적고 더 필요한 기록이 무엇인지 물어요.', 's/G1'),
        branch('두 번 입장한 걸 알아요', '“같은 사람이 여러 번 왔다면?”이라는 의견을 반영해 제목을 고쳐요. 자료로 확인한 범위까지만 주장을 좁혀요.', 's/G2'),
        unsure('출입 카드 한 장에 도장을 두 번 찍고 ‘몇 명’과 ‘몇 회’를 골라 말하게 해요. 다시 표를 보여 주고 제목의 단위와 맞춰 봐요.', 's/F3')
      ]
    }
  ];

  const grades = curriculum.courses.map(c=>c.grade);
  const areas = [...curriculum.areas, ...new Set(curriculum.courses.filter(c=>c.counts.length===1).map(c=>c.track))];
  const priority = ['4국04-04', '4국02-02', '6국02-01', '4국01-01', '6국06-02', '2국04-02', '6국03-05', '9국03-08', '6국05-03'];
  const standards = curriculum.standards;
  const bySkill = new Map(d.skills.map(s => [s.id, []]));
  const byGoal = new Map(Object.values(curriculum.objectives).map(g=>[g.id,{...g,links:[]}]));
  const skillNames = new Map(d.skills.map(s=>[s.id,s.title]));
  for (const k of standards) {
    for (const [skill, entries] of Object.entries(Object.groupBy(k.thinking,m=>m.skill))) {
      bySkill.get(skill).push({standard:k,entries});
      for (const entry of entries) if (entry.goal) {
        const goal=byGoal.get(entry.goal);
        const link={standard:k,entry};
        goal.links.push(link);
        if (goal.example.code===k.code) Object.assign(goal,link);
      }
    }
  }
  // Use the same reverse index for counts, filtering and the detail view.
  // Only the selected goal's own links count when a goal is the filter.
  function aligned(id) {
    if (bySkill.has(id)) return bySkill.get(id);
    return byGoal.get(id)?.links.map(({standard,entry})=>({standard,entries:[entry]})) || [];
  }
  const facets = new Map(standards.map(s => [s.code, {
    grade: s.grade, area: s.domain
  }]));
  const matches = (item, grade, area) => (!grade && !area) || item.standards.some(code => {
    const pair = facets.get(code);
    return (!grade || pair.grade === grade) && (!area || pair.area === area);
  });

  // Alternate phrases teachers may use, independent of the source's terminology.
  const aliases = {
    's/A1': ['말소리 구별', '음절 나누기', '소리 합치기', '음운 인식'],
    's/A2': ['말과 글 연결', '읽는 곳 짚기'],
    's/A3': ['어휘 확장', '개념 분류', '낱말 묶기'],
    's/A4': ['사건 순서', '관점 바꾸기', '인물의 입장', '공감하며 듣기'],
    's/B1': ['자음 모음', '소릿값', '글자 소리'],
    's/B2': ['자모 조립', '받침 위치', '한글 해득', '한글 해독'],
    's/B3': ['꽃이 꼬치', '발음대로 적어요', '소리대로 써요', '받아쓰기', '소리 나는 대로', '받침', '꽃이를 꼬치로 써요'],
    's/B4': ['받아쓰기 빠뜨려요', '노란 꽃이 핀다', '받아쓰기 누락'],
    's/C1': ['낱말 뜻', '어휘력'],
    's/C2': ['끊어 읽기', '유창성', '들으면 알아요'],
    's/C3': ['누가 무엇을', '문장 성분', '조사와 어순'],
    's/C4': ['전부 취소', '예외를 놓쳐요', '다만', '조건과 안내', '조건과 예외', '다 취소', '예외 판단'],
    's/D1': ['지시어', '이 기간', '5일은 끝난 뒤예요'],
    's/D2': ['독해', '마음 짐작하기', '추측', '추론', '행간 읽기', '숨은 뜻', '근거로 짐작하기'],
    's/D3': ['요약', '중심 문장', '중심 생각', '독해', '글의 짜임', '중심 내용', '핵심 찾기', '요지 찾기', '선별과 조직',
      '예시만 말해요', '요약을 못해요', '예를 다 옮겨 적었어요', '어떻게 요약하죠', '중심 생각을 못 찾아요'],
    's/D4': ['표현 효과', '비유', '어감 비교'],
    's/E1': ['한 문장 쓰기', '문장 만들기'],
    's/E2': ['글 순서', '장소가 빠져요'],
    's/E3': ['문단 쓰기', '뒷받침 문장', '초고 쓰기'],
    's/E4': ['퇴고', '고쳐쓰기'],
    's/F1': ['자료 선택', '자료 선별', '자료 찾기'],
    's/F2': ['기사 두 편의 근거가 몇 건인가요', '기사 두 편', '두 기사', '두 군데서 따로 조사했어요', '원자료', '같은 출처', '출처를 구별 못 해요'],
    's/F3': ['단위 비교', '자료 비교', '집계 기준', '두 숫자가 달라요'],
    's/F4': ['주제 통합', '자료 종합', '여러 글 엮기'],
    's/G1': ['캠페인이 성공했어요', '원인과 결과', '인과관계', '논증 평가', '주장과 근거', '숨은 전제'],
    's/G2': ['반론', '반박', '주장 수정'],
    's/G3': ['가설 검증', '탐구 설계'],
    's/G4': ['시점 바꾸기', '다시 쓰기', '재창작'],
    's/H1': ['읽기 목적', '배경지식', '목적 설정'],
    's/H2': ['이해 점검', '어디서 막혔는지', '메타인지'],
    's/H3': ['로비에 모인 다음엔 꼭 후문으로 가요', '전략 조절', '다시 확인하기'],
    's/H4': ['전이', '다른 글에 적용', '새 상황에 적용'],
    's/S1': ['읽기 동기', '독서 습관', '독서 흥미'],
    's/S2': ['독자 소통', '내 글 나누기'],
    's/S3': ['인용', '출처 표시', '협업', '공동 집필'],
    's/S4': ['복합양식', '글과 그림', '그림과 글'],
    'k/4국01-01': ['요약', '들은 말 요약'],
    'k/4국02-02': ['요약', '중심문장', '문단 요약'],
    'k/6국02-01': ['요약', '구조 요약'],
    'k/9국02-02': ['요약'],
    'k/9국01-04': ['공감하는 대화', '공감하며 대화하기'],
    'k/9국06-04': ['촬영과 공개', '사진 공개 동의'],
    'k/4국04-04': ['조건과 예외', '지시어', '접속어'],
    'r/J09': ['강습반도 후문', '강습반도 후문에 모여요', '강습반 아이가 후문으로 갔어요', '강습반도 후문으로 가면 돼요', '강습반이 후문으로 가도 되나요', '수영장 안내문', '수영장 공지', '단', '지시어', '접속어', '다만'],
    'w/J09': ['보호자 문자', '보호자 안내문', '학부모 문자', '수영장 안내문 쓰기'],
    'r/J15': ['뉴스 기사', '매체 신뢰성', '토요일 일요일'],
    'l/L1': ['한글과 표기', '한글', '꽃이 꼬치', '받아쓰기', '소리대로 써요'],
    'l/L2': ['관점', '우산', '인물은 우산이 옮겨진 걸 못 봤는데 학생은 이미 안다고 해요', '문자는 언제 보여 주나요', '우산을 옮겼어요', '우산이 어디 갔어요', '인물의 시점'],
    'l/L3': ['기사 두 편', '두 기사의 근거', '기사 두 편의 근거가 몇 건인가요', '기사 두 편 근거 몇 건', '원자료', '잔반', '뉴스', '출처와 논증'],
    'l/L4': ['장르 비교', '다른 장르로 바꿔 쓰기', '비가 오면 전부 취소', '공연 공지'],
    'o/OB1': ['소리대로 적어요', '꽃이를 꼬치로 썼어요'],
    'o/OB2': ['독해', '글을 읽어도 이해가 안 돼요', '읽어도 몰라요'],
    'o/OB5': ['말로는 되는데', '글이 뒤죽박죽'],
    'o/OB6': ['기사가 두 편이면 근거도 두 건일까'],
    'i/world': ['해외 비교', '국제 비교', '미국', '영국', '잉글랜드', '호주', '오스트레일리아', 'CCSS ELA', 'ACARA']
  };

  const uniq = array => [...new Set(array)];
  const norm = text => String(text).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  const words = text => String(text).normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  const items = [], byKey = new Map(), index = new Map();
  const itemCodes = keys => keys.flatMap(key => key.startsWith('s/') ? originalCodes.get(key.slice(2)) : byKey.get(key).standards);
  const skillOf = goal => goal.slice(0, 2);
  // A new activity can draw on a skill without making every lesson using
  // that skill a lesson for this grade. Preserve the original lesson mappings.
  const originalCodes = new Map();
  const skillCodes = goals => goals.flatMap(id=>originalCodes.get(skillOf(id)));
  const join = (...parts) => parts.filter(Boolean).join(' · ');
  const pages = (role, ...numbers) => numbers.map(n => role + ' ' + n + '쪽');

  // Index the prose, but not URLs, page numbers or incidental IDs. Explicit
  // links below keep e.g. a citation of source F2 separate from skill F2.
  const ignored = new Set(['url','sources','source','id','skill','goals','related','code','standards','korean','to']);
  function prose(value) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(prose).join(' ');
    if (!value || typeof value !== 'object') return '';
    return Object.entries(value).filter(([name]) => !ignored.has(name)).map(([, val]) => prose(val)).join(' ');
  }
  function add(kind, id, title, sub, raw, linked, { via = '', tags = [], prompts = [], extra = [], codes = [], links = [] } = {}) {
    const key = kind + '/' + id;
    const standards = uniq(linked);
    const pairs = standards.map(code => facets.get(code));
    const item = {
      kind, id, key, title, sub, raw, standards, via,
      grades: grades.filter(g => pairs.some(p => p.grade === g)),
      areas: areas.filter(a => pairs.some(p => p.area === a))
    };
    if (kind === 'o') item.obs = raw;
    if (byKey.has(key)) throw new Error('중복 자료 ' + key);
    items.push(item);
    byKey.set(key, item);

    const alternate = [...(aliases[key] || []), ...(raw.aliases || [])];
    const alignments = kind==='k' ? raw.thinking : kind==='s' ? bySkill.get(id).flatMap(link=>link.entries) : [];
    const fields = [title, prose([sub, tags, alternate]), prose(prompts), prose([raw, extra])];
    index.set(key, {
      id: norm(id), codes: new Set(codes.map(norm)), links: new Set(links.map(norm)),
      standards: new Set(standards.map(norm)), aliases: alternate.map(norm),
      functions: new Set(alignments.map(m=>norm(m.name))),
      // Keep field boundaries so phrases cannot accidentally span two sections.
      fields: fields.map(text => ({compact: norm(text), words: new Set(words(text))}))
    });
  }

  const recommended = s => priority.includes(s.code) ? priority.indexOf(s.code) : priority.length;
  for (const k of [...standards].sort((a, b) => recommended(a) - recommended(b))) {
    const { grade, area } = facets.get(k.code);
    const years = grade.startsWith('초등') ? grade.match(/\d/g).map(n => '초등 ' + n + '학년') : [];
    const course=curriculum.courses.find(c=>c.grade===grade);
    const school=years.length?'초등학교':grade==='중학교'?'중학교 1~3학년':'고등학교 선택 중심 교육과정';
    add('k', k.code, k.title, join(k.code, grade, area), k, [k.code], {
      tags: ['성취기준', '국어과', '2022 개정 교육과정', '국가 수준 교육과정', school, course.track, years,
        k.statement,k.thinking.map(m=>[m.name,skillNames.get(m.skill)]),
        pages('활동집',k.guidePage), pages('교육과정',k.page)], prompts: [k.prompt],
      extra: writing.korean_examples.filter(ex => ex.code === k.code).map(ex => ex.teaching_example),
      links: [...k.related_skills, ...k.thinking.map(m=>m.goal).filter(Boolean)]
    });
  }
  for (const source of d.skills) {
    const s = { ...source, ...teaching.cards.find(c => c.skill === source.id) };
    const baseCodes=[...s.links_to_korean, ...s.additional_standards];
    originalCodes.set(s.id,baseCodes);
    const activityCodes=standards.filter(k=>k.related_skills.includes(s.id)).map(k=>k.code);
    add('s', s.id, s.title, join(s.id, s.concepts), s, [...baseCodes,...activityCodes], {
      tags: ['사고 기능', d.areas.find(a => a.id === s.area).title, pages('교사용', s.guide_page)],
      prompts: [s.student_response, s.observable, s.question, s.probe],
      extra: [...d.subgoals.filter(g => g.skill === s.id), ...s.subgoals.map(id=>byGoal.get(id).summary),
        ...bySkill.get(s.id).flatMap(link=>link.entries)], codes: s.subgoals,
      links: [...s.units, ...s.genre_steps.map(step => step.case)]
    });
  }
  for (const r of teaching.genre_cases) {
    add('r', r.id, r.text_title, join(r.id, r.title), r, r.standards, {
      tags: [r.genre, r.organization, r.mode, '읽기 사례', pages('학생용', r.worksheet_page), pages('교사용', r.guide_page)],
      prompts: [r.student_response, r.reading_route.map(s => s.task)],
      links: r.reading_route.map(s => s.skill)
    });
  }
  for (const w of writing.cases) {
    const r = byKey.get('r/' + w.genre_case).raw;
    add('w', w.genre_case, w.name, join(w.genre_case, r.title), w, w.standards, {
      tags: [r.text_title, r.genre, '쓰기 과제 6단계', pages('학생용', w.workbook_page, w.workbook_page + 1),
        pages('교사용', w.guide_page, w.guide_page + 1, w.guide_page + 2)],
      prompts: [w.draft, w.stages.map(s => [s.question, s.observed_difficulty])],
      codes: w.stages.map(s => s.id), links: w.stages.flatMap(s => [s.focus, s.phase, ...s.related_skills])
    });
  }
  for (const l of teaching.lessons) {
    add('l', l.id, l.title, join(l.id, l.length + '분'), l, skillCodes(l.goals), {
      via: '수업 목표', tags: [l.goal, '통합 수업 한 차시', pages('학생용', l.worksheet_page), pages('교사용', l.guide_page)],
      prompts: l.questions, links: [...l.goals, ...l.goals.map(skillOf), ...l.genres]
    });
  }
  for (const t of rw.cases) {
    add('t', t.id, t.shared, join(t.id, t.text_title), t,
      [...t.curriculum.reading_case, ...t.curriculum.writing_case], {
        via: '읽기·쓰기 사례', tags: [t.title, '전이', '다른 글로 연습', '읽기·쓰기 연결',
          pages('학생용', t.lessons.RW.sheet, t.lessons.WR.sheet), pages('교사용', t.guide_page, t.guide_page + 1)],
        prompts: [t.lessons.RW.difficulty, t.lessons.WR.difficulty],
        codes: [t.lessons.RW.id, t.lessons.WR.id, ...t.pairs.map(p => p.id)],
        links: t.pairs.flatMap(p => [p.read.skill, p.write.stage_id, p.operation, p.related_practice.legacy_id])
      });
  }
  for (const p of writing.phases) {
    add('p', p.id, p.name, join(p.id, p.order + '단계'), p, skillCodes(p.related_subgoals), {
      via: '관련 목표', tags: ['쓰기 공통 과정', p.subskills.map(s => s.name)], prompts: [p.question, p.if_stuck],
      codes: p.subskills.map(s => s.id), links: p.related_subgoals
    });
  }
  observations.forEach((o, i) => {
    add('o', 'OB' + (i + 1), o.quote, o.group, o, itemCodes(o.branches.map(b => b.to)), {
      via: '반응별 활동', tags: ['관찰', '학생 반응', '되묻기'], prompts: [o.question, o.branches.map(b => b.label)]
    });
  });
  rw.operations.forEach(op => {
    const goals = [...op.read_goals, ...op.write_goals];
    add('b', 'OP' + Number(op.id.slice(1)), op.name, join('읽기·쓰기', op.id), op, skillCodes(goals), {
      via: '읽기·쓰기 목표', tags: ['사고 작용', '사고 기능'], prompts: [op.probe], links: goals, codes: [op.id]
    });
  });
  d.worked_tasks.forEach((task, i) => {
    add('a', 'TASK' + (i + 1), task.task, task.name, task, task.korean, { tags: ['과제 분석'], links: task.sequence });
  });
  const world = {
    international_examples: d.international_examples,
    acara_v3_examples: d.acara_v3_examples,
    ccss_ela_examples: d.ccss_ela_examples,
    genre_comparisons: teaching.genre_comparisons, writing: writing.international_examples
  };
  add('i', 'world', '해외 교육과정 비교', '잉글랜드 · 호주 · 미국', world, []);
  for (const f of [...d.references, ...rw.references]) {
    if (!byKey.has('f/' + f.id)) add('f', f.id, f.label, '출처 ' + f.id, f, [], { tags: ['참고 문헌', '연구 근거'] });
  }

  const synonyms = [
    ['요약', '간추리기', '요지'], ['예외', '다만', '단'], ['독해', '읽기이해'],
    ['수정', '고쳐쓰기', '퇴고'], ['뉴스', '기사'], ['단어', '낱말'], ['어휘', '어휘력'],
    ['줄거리', '줄거리요약'], ['이야기', '서사'], ['주제', '중심생각'], ['비교', '대조']
  ];
  const variants = new Map(synonyms.flatMap(group => group.map(term => [term, group])));
  function expand(token) {
    const options = [token];
    if (token.length >= 3) {
      const stem = token.replace(/(으로는|으로도|에서는|에서도|에게서|에게|에서|으로|까지|부터|마다|만은|보다|하고|이랑|인가요|일까요|이에요|예요|하기|하는|이|가|은|는|을|를|와|과|에|로|의|만|도)$/, '');
      if (stem.length >= 2) options.push(stem);
    }
    return uniq(options.flatMap(v => [v, ...(variants.get(v) || [])]));
  }
  const contains = (field, term) => term.length === 1 ? field.words.has(term) : field.compact.includes(term);
  const codes = new Set([...index.values()].flatMap(row => [row.id, ...row.codes, ...row.links]));
  const keyRank = { s: 35, r: 30, w: 25, l: 20, t: 15 };
  const weights = [70, 48, 32, 12];
  function score(item, text, tokens) {
    const data = index.get(item.key);
    const rank = keyRank[item.kind] || 0;
    if (data.id === text) return 10000 + rank;
    if (data.codes.has(text)) return 9500 + rank;
    if (data.standards.has(text)) {
      if (item.via) return 5000 + rank;
      if (['r','w'].includes(item.kind)) return 8000 + rank;
      if (item.kind==='s' && !originalCodes.get(item.id).some(code=>norm(code)===text)) return 6800;
      return 7000 + rank;
    }
    if (data.links.has(text)) return 6000 + rank;
    if (codes.has(text)) return -1;
    if (item.kind === 'k' && data.id.startsWith(text)) return 4000;
    const { fields } = data;
    if (item.kind==='s' && item.raw.subgoals.some(id=>norm(byGoal.get(id).name)===text)) return 3600;
    if (fields[0].compact === text) return 3500;
    if (data.functions.has(text)) return item.kind==='k' ? 3300 : 3200;
    if (data.aliases.includes(text)) return 3000 + (item.kind === 'k' && text === '요약' ? 50 : rank);
    const phrase = fields.findIndex(field => contains(field, text));
    let total = phrase < 0 ? 0 : weights[phrase] * 5;
    let hits = 0;
    for (const token of tokens) {
      if (token.duration && (item.kind !== 'l' || textDuration(item) !== token.term)) return -1;
      if (token.page && (!fields[1].words.has(token.page) || !fields[1].compact.includes(token.term))) return -1;
      if (data.id === token.term || data.standards.has(token.term) || data.codes.has(token.term) || data.links.has(token.term)) {
        hits++;
        total += data.id === token.term ? 160 : 80;
        continue;
      }
      if (codes.has(token.term)) return -1;
      const match = fields.findIndex(field => token.options.some(t => contains(field, t)));
      if (match >= 0) {
        hits++;
        total += weights[match] - (contains(fields[match], token.term) ? 0 : 5);
      }
    }
    // Short phrases require all terms. A spoken sentence can contain words
    // outside the manuscript, so a strong partial match is useful there.
    if (phrase < 0 && hits < tokens.length) {
      if (tokens.length < 4 || hits < Math.ceil(tokens.length * 0.7)) return -1;
      total = total * 0.45;
    }
    return total / Math.max(1, tokens.length) + rank / 100;
  }
  const textDuration = item => item.raw.length + '분';
  function search(query = '') {
    const raw = String(query).trim().normalize('NFKC').replace(/(\d+)\s+분/g, '$1분')
      .replace(/읽기\s*이해/g, '독해').replace(/고쳐\s*쓰기/g, '고쳐쓰기')
      .replace(/^(간추리기|요약하기)$/, '요약')
      .replace(/학생지|학생\s*활동지/g, '학생용').replace(/지도서|교사\s*자료/g, '교사용')
      .replace(/(교사|학생)용?\s*(\d+)\s*쪽/g, '$1용$2쪽')
      .replace(/초(?:등학교|등)?\s*([1-6])\s*학년/g, '초등 $1학년')
      .replace(/^고등$/,'고등학교').replace(/^중등$/,'중학교');
    if (!raw) return items.slice();
    const text = norm(raw);
    if (!text) return [];
    const tokens = uniq(raw.split(/[\s,，·/]+/u).map(norm).filter(Boolean))
      .map(term => ({term, options: expand(term), duration: /^\d+분$/.test(term), page: term.match(/\d+쪽$/)?.[0]}));
    return items.map(item => ({ item, score: score(item, text, tokens) }))
      .filter(row => row.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map(row => row.item);
  }
  // For the pool misunderstanding, open the prompt about the exception.
  function stepFor(item, query = '') {
    if (!item || !query) return 0;
    const { raw, kind } = item;
    const text = norm(query);
    const same = code => norm(code) === text;
    if (kind === 's') return raw.subgoals.findIndex(id=>same(id) || same(byGoal.get(id).name)) + 1;
    if (kind === 'p') return raw.subskills.findIndex(s => same(s.id)) + 1;
    if (item.key === 'r/J09' && text.includes('강습반') && text.includes('후문')) return 3;
    if (kind === 'r') return raw.reading_route.findIndex(s => same(s.skill)) + 1;
    if (kind === 'w') return raw.stages.findIndex(s => [s.id, s.phase, s.focus].some(same)) + 1;
    if (kind === 't') return [raw.lessons.RW.id, raw.lessons.WR.id].findIndex(same) + 1;
    if (kind === 'i' && /^(acara|unt\d+|crt\d+)$/.test(text)) return 2;
    if (kind === 'i' && /^ccss(ela)?$/.test(text)) return 3;
    return 0;
  }
  window.atlasSearch = { items, byKey, search, grades, areas, matches, stepFor, bySkill, byGoal, aligned };
})();
