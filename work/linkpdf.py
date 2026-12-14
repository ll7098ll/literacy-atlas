from linknotes import *
s=read('writepdf.py')
exec(s[s.index("src=read("):s.index("def cover(")].replace("한국어 문해력 로드맵    /    쓰기 지도","한국어 문해력 로드맵    /    읽기와 쓰기"))
def end():
    line(L,791,R);x=L
    for t0,i in [('장르 찾기',2),('수업 순서',4),('공유 기능',5),('장르 전환',49),('시범 수업',52),('관찰 기록',55),('교육과정',56),('근거',57)]:
        x+=go(x,802,t0,i,grey,9.05)+15
    label(R,801,str(p).zfill(2),10.35,'v',navy,'r');c.showPage()
def family(ca):
    n=int(ca['id'][1:]);return sets[0 if n<=6 else 1 if n<=12 else 2 if n<=18 else 3]
def cover():
    mark('읽어서 쓰고, 써서 이해하기')
    rect(0,0,W,333,navy);rect(L,48,11,11,cyan)
    label(L+21,45,'한국어 문해력 로드맵      /      교사용 읽기와 쓰기 연결편',11.2,'b',cyan)
    for i,z in enumerate(['읽어서 쓰고,','써서 이해하기']):label(L-2,92+54*i,z,36.3,'b',paper)
    label(L,226,'같은 판단이 독자의 근거와 필자의 선택으로 어떻게 달라질까?',14,'b',paper)
    label(L,275,'장르·과제 21가지      /      하위목표 63쌍      /      새 글로 확인하는 수업 42개',11.35,'b',cyan)
    label(L,361,'한 수업에서 무엇을 확인할까?',16.2,'b',navy)
    label(R,366,'아래 항목을 누르면 해당 쪽으로 이동합니다.',9.4,'m',grey,'r')
    for i,(n,t,v) in enumerate([(2,'장르에서 시작하기','같은 글을 읽고 쓸 때 함께 쓰는 사고 기능'),(5,'기능에서 시작하기','낱말을 알아보는 일부터 주장과 근거를 맞추는 일까지'),(52,'학생 반응에서 시작하기','수영장 공지와 축제 칼럼으로 살펴보는 두 방향 수업'),(55,'달라진 점 기록하기','첫 시도와 도움을 받은 뒤, 새로운 글에서의 반응')]):
        y=406+50*i;line(L,y,R)
        label(L,y+14,str(n).zfill(2),12.2,'v',teal)
        label(L+41,y+14,t,11.85,'b',navy)
        label(L+203,y+15,v,10.4,'m',grey,mx=D-203)
        target(n,L,y,D,49)
    line(L,606,R)
    panel(637,'첫 수업 제안','23쪽 수영장 공지에서 목표 2를 고른다. 24쪽에서 방향 하나만 선택하고 학생용 활동지 17쪽 또는 18쪽을 사용한다. 52쪽에서 실제 반응에 따라 다음 발문을 고른다.',teal,mint,85,10.75,17,13)
    go(L,728,'부록  59~65쪽     /     한 가지만 바꿔 확인하는 63가지 짧은 과제   →',59,teal,10.4)
    label(L,758,'2022 개정 국어과 교육과정 기반     /     수업 설계·검토용     /     2026. 12.',9.4,'m',grey)
    end()
def index():
    head('어떤 글을 다루나요?', '왼쪽 쪽수는 목표와 발문, 오른쪽 쪽수는 수업과 새 글 과제다. 장르 이름을 눌러 이동한다.','찾아보기')
    y=129
    for i,ca in enumerate(cases):
        gp=ca['guide_page'];g,cl,bg=family(ca)
        if i in [0,6,12,18]:
            rect(L,y,D,21,bg)
            for delta,v in [(9,g),(206,'함께 하는 판단'),(398,'교사용'),(466,'학생용')]:
                label(L+delta,y+4,v,9.6,'b',cl)
            y+=23
        label(L+5,y+4,ca['id'],9.5,'v',cl)
        go(L+36,y+3,ca['title'],gp,navy,10.65,166)
        label(L+206,y+3.4,ca['shared'],10.2,'m',ink,mx=187)
        go(L+396,y+3.5,f'{gp:02}',gp,cl,10.2);go(L+419,y+3.5,f'{gp+1:02}',gp+1,cl,10.2)
        label(L+464,y+3.5,f'{2*i+1:02} / {2*i+2:02}',9.5,'m',grey)
        y+=23.8
    txt(L,739,'앞쪽의 학생용 번호는 읽기로 쓰기를 기르는 활동지, 뒤쪽은 쓰기로 읽기 이해를 기르는 활동지다. 장르와 글의 구조, 매체가 섞인 21가지 수업 사례로, 같은 글도 다른 목적에 맞게 다시 분류할 수 있다.',D,10.25,16,'m',grey)
    end()
def note_page(t,sub,sec,items,tip,cl=teal,bg=mint,l=0):
    head(t,sub,sec,cl,l)
    def draw(m):
        y=133
        for i,(k,v) in enumerate(items):
            line(L,y,R);label(L,y+10,str(i+1).zfill(2),10.3,'v',cl)
            label(L+31,y+8,k,11.9*m,'b',cl)
            y=txt(L+31,y+28*m+3,v,D-31,10.8*m,16.8*m)+11*m
        return y
    fit(draw,710,.83,1.18)
    panel(719,'수업에서',tip,cl,bg,65,10.55,16.2,10)
    end()
def opage(idx):
    head(['낱말부터 글의 짜임까지','출처부터 표현의 효과까지'][idx],'화살표 앞에서 연습하고, 뒤에 있는 활동의 성취를 본다. 오른쪽 번호는 기존 로드맵의 관련 하위목표다.','공유 기능   /   '+str(idx+1),teal,idx)
    y=133
    for o in ops[5*idx:5*idx+5]:
        n=o['id'];lks=[x for x in cases if n in [r['operation'] for r in x['pairs']]]
        y=band(y,n+'    '+o['name'],'읽기  '+' · '.join(o['read_goals'])+'        쓰기  '+' · '.join(o['write_goals']),teal)
        y=row(y,'읽기 → 쓰기',o['RW'],75,10.6,15.65,5,teal)
        y=row(y,'쓰기 → 읽기',o['WR'],75,10.6,15.65,5,blue)
        if not lks:label(L+75,y,'문자 수준의 별도 연습. 모든 장르에서 필요에 따라 사용한다.',9.3,'m',grey)
        else:
            label(L,y,'관련 사례',9.3,'b',grey);x=L+75
            for ca in lks:x+=go(x,y,ca['id'],ca['guide_page'],teal,9.6)+15
        y+=20
    assert y<767,y
    label(L,766,'O01~O08은 기존 공통 기능이다. O09와 O10은 문학과 복합양식 자료를 위해 이번에 구분한 기능이다.',9.5,'m',grey)
    end()
def paired(ca):
    j=ca['id'];grp,cl,bg=family(ca)
    head(j+'    '+ca['title'],ca['judgment'],grp+'    /    하위목표',cl)
    assert p==ca['guide_page']
    def draw(m):
        y=panel(126,'함께 읽기',ca['text'],cl,bg,66,10.55*m,15.45*m,8.3*m)+8*m
        for name,key in [('읽을 때','read_specific'),('쓸 때','write_specific')]:
            y=row(y,name,ca[key],67,10.3*m,14.8*m,4.8*m,cl)
        for i,r in enumerate(ca['pairs'],1):
            rd=r['read'];wt=r['write'];op=O[r['operation']]
            line(L,y+2,R);label(L,y+8,f'{i}   '+r['name'],11.7*m,'b',cl)
            label(R,y+9,op['name']+'    /    '+rd['skill']+'  '+rd['route']+'    ·    '+wt['focus']+'  '+wt['stage'],9.1*m,'m',grey,'r',mx=D-170)
            y+=27*m
            for k,t,col in [('자료와 표시',r['condition']+'   →   '+r['shared_trace'],grey),('읽기 기준',rd['action']+'  '+rd['criterion'],cl),('쓰기 기준',wt['action']+'  '+wt['criterion'],cl),('읽기 → 쓰기',r['prompts']['RW'],teal),('쓰기 → 읽기',r['prompts']['WR'],blue)]:
                y=row(y,k,t,70,10.05*m,14.4*m,3.05*m,col)
            y+=5*m
        y=panel(y+1,ca['sequence']['path'],ca['sequence']['reason'],cl,light,75,10.1*m,14.85*m,8*m)
        return y
    fit(draw,736,.79,1.11)
    codes=list(dict.fromkeys(ca['curriculum']['reading_case']+ca['curriculum']['writing_case']))
    label(L,746,'관련 성취기준',9.35,'b',grey)
    x=L+76
    for k in codes:x+=codelink(x,746,k,9.35,cl)+12
    label(L,767,'기존 읽기 지도 '+str(ca['legacy']['reading_page'])+'쪽     ·     쓰기 지도 '+str(ca['legacy']['writing_page'])+'쪽',9.45,'m',grey)
    go(L+202,766,'단서 바꾸기   '+str(ca['contrast_page'])+'쪽',ca['contrast_page'],cl,9.9)
    go(R-118,766,'양방향 수업으로 이동  →',p+1,cl,10.2)
    end()
def lessons(ca):
    j=ca['id'];grp,cl,bg=family(ca)
    head(j+'    '+ca['shared'],'한 번에 방향 하나를 고른다. 연습한 글을 덮고 학생이 처음 접하는 글에서 확인한다.','양방향 수업',cl,1)
    def draw(m):
        y=129
        for i,(di,val) in enumerate(ca['lessons'].items()):
            col,lightc=(teal,mint) if not i else (blue,pale)
            pr=val['probe']
            y=band(y,'0'+str(i+1)+'    '+directions[di],'학생용  '+str(val['sheet'])+'쪽   /   '+pr['response'],col)-4
            for k,t in [('연결 원리',val['mechanism']),('시범과 발문',val['teacher']),('함께 연습',val['student']),('학생 반응',val['difficulty']),('다음 지도',val['feedback'])]:
                y=row(y,k,t,70,10.35*m,14.95*m,4.25*m,col)
            y=panel(y+1,'새 글',pr['text'],col,lightc,59,10.45*m,15.3*m,8.8*m)+5.2*m
            for k,t in [('혼자 해 보기',pr['task']),('가능한 답',pr['example']),('판단 기준',pr['criterion'])]:
                y=row(y,k,t,70,10.35*m,14.95*m,4.25*m,col)
            if not i:y+=12*m
        return y
    fit(draw,753,.78,1.115)
    go(L,765,'←  목표와 발문',p-1,cl,9.95)
    to=X[ca['far']['target']];go(L+149,765,'다른 장르로    /    '+to['title'],49+(int(j[1:])-1)//7,cl,9.95)
    go(R-76,765,'관찰 방법  →',54,cl,9.95)
    end()
def distant(i):
    head('장르가 바뀌면 무엇이 달라질까?', '도착 장르의 지문만 먼저 보여 준다. 아래 과제에는 힌트가 들어 있으므로 독립 시도 뒤에 제시한다.','장르 전환  /  '+str(i+1),rust,0 if i==0 else 1)
    def draw(m):
        y=132
        for ca in cases[i*7:i*7+7]:
            f=ca['far'];dest=X[f['target']]
            line(L,y,R)
            x=L
            for ac in [ca,dest]:
                x+=go(x,y+7,ac['id']+'  '+ac['title'],ac['guide_page'],rust,10.2*m)+6
                if ac==ca:label(x,y+7,'→',10.25*m,'b',rust);x+=19
            if paint:label(R,y+7,f['keep'],9.7*m,'b',navy,'r',mx=R-x)
            y+=25*m
            for k,t in [('달라질 점',f['change']),('비교 과제',f['task']),('판단 기준',f['criterion'])]:
                y=row(y,k,t,62,10.25*m,14.4*m,3.3*m,rust)
            y+=7*m
        return y
    fit(draw,785,.78,1.1)
    end()
def observe():
    head('한 학생의 변화를 어떻게 기록할까?', '같은 하위목표를 여러 번 보더라도 자료, 도움, 실제 반응을 매번 구분한다. 복사해 사용하는 교사용 기록지다.','관찰 기록')
    for i,v in enumerate(['학생 기호','날짜','장르 번호와 목표 번호']):
        x=L+[0,150,294][i];label(x,137,v,10.1,'b',navy);line(x,176,x+[130,124,D-294][i])
    label(L,196,'수업 방향     □ 읽기 → 쓰기      □ 쓰기 → 읽기              답하는 방식     □ 표시     □ 말     □ 글     □ 기타',10.7,'b',teal,mx=D)
    y=229
    for i,(k,s) in enumerate([('수업 전','처음 받은 글과 스스로 한 말·표시·문장'),('연습 중','표시, 발문, 구술, 대필 등 제공한 도움과 바뀐 반응'),('새 글에서','도움 없이 읽은 근거 또는 쓴 문장과 남은 어려움'),('시간을 둔 뒤','새로운 소재나 장르와 달라진 판단')]):
        rect(L,y,D,21,light);label(L+7,y+4,k,10.3,'b',teal);label(L+100,y+4,s,9.85,'m',grey)
        for v in (48,74):line(L,y+v,R)
        y+=87
    for i,s in enumerate(['읽기','쓰기']):
        label(L,594+i*29,s,10.5,'b',teal)
        label(L+68,594+i*29,'□ 미관찰      □ 다시 확인      □ 지원 후 수행      □ 독립 수행       자료 번호 __________',10.05,'m',ink)
    label(L,664,'다음에 바꿀 한 가지와 다시 확인할 기준',11.2,'b',navy)
    for v in [709,744]:line(L,v,R)
    label(L,760,'‘미관찰’은 어려움의 증거가 아니다. 개인을 식별하는 정보는 필요한 범위에서만 기록한다.',9.5,'m',grey)
    end()
def sources(i):
    head(['연구와 수업 설계의 근거','교육과정과 자료 사용법'][i],'제목을 누르면 출처가 열린다. 대괄호 안 번호는 본문의 출처 표시와 같다.','참고 자료',teal,i)
    y=132
    for k in [research_ids,standards_ids][i]:
        val=refs[k];line(L,y,R)
        label(L,y+11,'['+k+']',10.15,'b',teal)
        label(L+44,y+9,val['label'],10.9,'b',navy,mx=D-44)
        ext(k,L+44,y+8,D-44,19)
        y=txt(L+44,y+30,val['scope'] or dict(K13='공통국어의 읽기·쓰기 성취기준을 대조했다.',K14='선택 과목 독서와 작문의 여러 자료 읽기와 쓰기 사례를 참고했다.',U3='CCSS ELA, 인쇄 21쪽의 4~5학년 쓰기 기준 9번을 참고했다.',U6='ACARA가 개발한 호주 교육과정 영어 v9의 6학년 기준을 QCAA 대조표로 확인했다.').get(k,'2022 개정 국어과 성취기준과 수업 예시의 연결에 참고했다.'),D-44,10.15,15.8,'m',grey)+15
    assert y<706,y
    if i:
        panel(663,'자료의 성격','장르별 지문과 학생 반응, 새 자료와 답은 수업 설계용으로 만든 예시다. 시·설화·기사·연구 초록과 사료에 등장하는 인물, 수치와 사건도 가상이다. 그림책과 포스터는 그림의 내용을 글로 제시했다.',teal,mint,80,10.6,16.1,11)
        label(L,760,'연결 데이터    reading-writing.json     /     기존 literacy-map.json v4의 장르와 기능 번호를 사용한다.',9.5,'m',grey)
    else:panel(716,'해석 범위','메타분석의 효과크기는 백분율이 아니다. 과제와 결과 측정 방식이 다른 연구를 나란히 두고 어느 방향이 우월한지 결론 내리지 않는다.',teal,mint,80,10.5,16,10)
    end()
def shorttests(i):
    head('한 가지만 바꿔 보면?', '원문으로 돌아가 한 조건만 바꾼다. 학생에게 바뀌는 것과 유지되는 것을 묻고 근거를 짚게 한다.','짧은 확인 과제    /    '+str(i+1),teal,0 if not i else 1)
    def draw(m):
        y=130
        for ca in cases[3*i:3*i+3]:
            a,cl,bg=family(ca)
            rect(L,y,D,23,bg)
            go(L+9,y+4,ca['id']+'   '+ca['title'],ca['guide_page'],cl,11)
            go(R-95,y+4,'원문 보기   '+str(ca['guide_page'])+'쪽  →',ca['guide_page'],cl,9.6)
            y+=31
            for k,z in enumerate(ca['pairs'],1):
                label(L+3,y,str(k)+'   '+z['name'],10.35*m,'b',cl,mx=119)
                label(L+3,y+17*m,'관련 연습   '+z['related_practice']['legacy_id'],8.95*m,'m',grey)
                y=txt(L+132,y,z['contrast']['task'],D-136,10.25*m,14.7*m)+3*m
                y=txt(L+132,y,'확인   '+z['contrast']['look_for'],D-136,10.15*m,14.6*m,'m',grey)+7*m
                if k!=3:line(L,y,R)
                y+=7*m
        return y
    fit(draw,760,.81,1.1)
    label(L,766,'관련 연습 번호는 기존 하위목표와의 연결을 뜻한다. 서로 다른 과제의 정답이나 학습 단계까지 같다고 보지 않는다.',9.25,'m',grey,mx=D)
    end()
def teacher():
    start('reading-writing.pdf','읽어서 쓰고, 써서 이해하기 | 한국어 문해력 로드맵')
    cover();index()
    note_page('같은 사고가 두 활동을 어떻게 잇는가','상관, 수업의 평균 효과, 개별 학생의 새 글 수행을 구별해 읽는다.','연구 근거',theory,'원문 이해가 목표인 날도 있다. 이때는 읽은 글에 관해 쓴 뒤 그 글의 해석이 어떻게 달라졌는지 본다. 새 글로의 전이는 별도 질문으로 남긴다.')
    note_page('오늘 볼 방향을 하나만 고른다','하위목표를 자료와 조건, 관찰할 행동, 성공 기준으로 나눈 뒤 학생이 막힌 지점에서 출발한다.','수업 순서',routine,'학습자가 만든 표시를 남긴다. 두 활동을 이어 준 것이 무엇인지 확인하려면 완성된 글과 함께 학생이 관계를 그리거나 고쳐 본 흔적도 필요하다.',blue,pale)
    opage(0);opage(1)
    for ca in cases:paired(ca);lessons(ca)
    for i in range(3):distant(i)
    for pilot in pilots:
        ca=X[pilot['case']]
        note_page(pilot['title'],pilot['sub'],'시범 수업    /    '+ca['id'],pilot['rows'],f"원문과 하위목표는 {ca['guide_page']}쪽, 새 글과 판단 기준은 {ca['guide_page']+1}쪽에 있다. 두 방향을 비교하려면 다른 날에 서로 다른 새 글을 사용한다.",rust,haze)
    note_page('읽기는 됐는데 쓰기가 막힌다면','같은 학생도 글과 도움에 따라 다르게 수행한다. 한 차시에서 관찰하지 않은 영역은 비워 둔다.','판단과 후속 지도',evaluation,'각 방향을 미관찰, 다시 확인, 지원 후 수행, 독립 수행으로 따로 표시한다. 지원 후 해낸 과제와 처음부터 혼자 해낸 과제를 같은 칸에 합산하지 않는다.')
    observe()
    note_page('2022 개정 국어과에서 출발하기','성취기준은 요지를 풀어 썼다. 아래의 짝짓기와 각 사례의 연결은 수업 설계 제안이다.','교육과정',curr,'학교급이 다른 기준은 사고 기능의 연결을 살피는 데 사용한다. 미국과 호주의 학년을 한국의 특정 학년과 일대일로 대응시키지 않는다.',blue,pale)
    sources(0);sources(1);assert p==58
    for i in range(7):shorttests(i)
    assert p==65;finish()
if __name__=='__main__':teacher()
