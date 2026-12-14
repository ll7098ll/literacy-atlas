from pathlib import Path
import json,re
b=Path(__file__).resolve().parent
out=b.parent/'outputs'
def read(f):return (b/f).read_text(encoding='utf-8-sig')
d=json.loads((out/'literacy-map.json').read_text(encoding='utf-8-sig'))
G={g['id']:g for g in d['teaching']['genre_cases']}
C={w['genre_case']:w for w in d['writing']['cases']}
K={z['code']:z for z in d['korean_curriculum']+d['teaching']['standards_supplement']}
refs={z['id']:z for z in d['references']}
refs['L1']=dict(id='L1',label='최숙기 (2012) · 읽기와 쓰기의 통합적 교수 학습 방안 탐색',scope='독서연구 28, 111~141. 2009 개정 교육과정을 배경으로 한 통합 수업 설계 논의.',url='https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART001731012')
refs['L2']=dict(id='L2',label='Graham & Hebert (2011) · Writing to Read, 연구 원문',scope='읽은 자료에 관해 쓸 때 그 자료의 이해가 달라지는지를 다룬 결과표 참조.',url='https://richardcolby.net/writ2000/wp-content/uploads/2017/10/graham-and-herbert-2011-writing-to-read.pdf#page=17')
refs['R8']=dict(refs['R8'],url='https://journals.sagepub.com/doi/10.3102/0034654317746927',scope='읽기 지도와 읽기 기회 확대를 구별한 메타분석. Review of Educational Research 88(2).')
def rows(f):return [[v.strip() for v in s.split('|')] for s in read(f+'.txt').splitlines() if s.strip()]
def mn(s):
    return [t.strip().split('|') for t in s.strip().splitlines() if t.strip()]
theory=mn("""
같이 움직이는 정도|395편을 종합한 연구에서 낱말 읽기와 철자의 상관은 .82, 읽기 이해와 작문은 .44였다. 낱말과 담화 수준의 관련성이 다르며 검사 방식의 영향도 받는다. 한 학생의 쓰기 점수를 읽기 점수로 바꾸거나 인과로 해석할 수 없다. [R4]
공유와 분화|어휘·문법 지식, 배경지식, 추론과 점검을 두 활동이 함께 동원할 수 있다. 읽는 이는 보이는 단서에서 뜻을 복원하고 쓰는 이는 목표한 뜻을 전달할 단서와 순서를 결정한다. 해독과 필기·철자는 따로 살핀다. [R3] [K10]
읽기에서 쓰기로|읽기를 가르친 실험 54건을 종합한 연구에서 쓰기 전반의 평균 효과크기는 0.57이었다. 이 수치는 읽을 시간을 더 준 연구와 구분된다. 수업에서는 좋은 글의 특징을 찾아낸 뒤 다른 내용에 같은 선택을 해 보게 한다. [R8]
쓰기에서 읽기로|읽은 자료에 관해 쓰면 그 자료의 이해에 도움이 됐다. 요약, 질문에 답하기, 메모 등 여러 활동이 포함됐다. 원문을 잘 설명한 결과만으로 처음 보는 글에서도 같은 전략을 쓸 수 있다고 판단하기는 어렵다. [R7] [L2]
수업 설계의 근거|미국 WWC의 중등 쓰기 지침은 시범·연습·성찰을 활용한 전략 지도와 읽기·쓰기 연계를 권고한다. 국내 통합 교수 논의도 참고해 한 차시에 깊게 볼 방향 하나를 먼저 잡았다. [W6] [L1]
남겨 둔 검증 과제|설명문 구조 연구에서도 먼 전이 결과는 제한적이었다. 여기서 제시하는 63쌍의 관계와 예시 답, 수업 순서, 새 글 과제는 교실에서 검토할 설계안이다. 각 장르의 효과나 한국어 발달 순서를 실험으로 입증했다는 뜻은 아니다. [V3]
""")
routine=mn("""
목표를 먼저 정하기|“강습반 보호자가 첫 장소를 틀리지 않게 쓴다”처럼 마지막에 볼 반응을 정한다. 수업 전에는 비슷한 길이의 다른 글을 같은 방식으로 한 번 해결하게 하고 도움의 종류를 적는다.
읽어서 쓰기|글 속에서 특정한 표현이 하는 일을 찾아 표시한다. 표현을 가려 보고 사라지는 의미를 확인한다. 관계만 메모에 남긴 뒤 독자나 소재를 바꿔 쓴다. 짝이 쓴 글만 보고 의도한 판단을 하는지 확인한다.
써서 이해하기|원문을 짧게 재구성하거나 표현 하나를 바꾼 두 판을 쓴다. 달라질 뜻을 먼저 예측한 다음 원문에 돌아가 유지되는 것과 사라지는 것을 짚는다. 새 지문에서는 근거를 표시하거나 말로 답한다.
부담을 가려내기|교사가 읽어 주었을 때만 성공하면 해독, 낱말의 뜻, 읽는 속도를 하나씩 더 살핀다. 말로는 되지만 못 적으면 대필·낱말 카드·직접 쓰기를 비교한다. 지원을 받은 수행과 독립 수행을 구분한다.
선후 관계 읽기|번호는 목표의 주소다. 화살표는 다음에 시도할 활동, 가운데점은 나란히 살필 수 있는 활동, 양방향 화살표는 다시 오가는 활동이다. 표식이나 메모는 연습 때만 제공하고 학생이 스스로 만드는지도 본다.
다른 글로 확인하기|원문과 예시를 덮고 새 자료를 준다. 바로 성공하면 시간을 두고 어휘와 배치가 달라진 글을 한 번 더 준다. 마지막에는 장르도 바꾼다. 새 글을 이미 읽어 보았다면 그 사실을 기록한다.
""")
ops=[dict(h) for h in d['reading_writing_operations']]+[
dict(name='표현과 효과',read='반복·행갈이·생략에 따라 기대가 달라지는 지점을 찾는다.',write='기대하는 효과에 맞춰 소리나 장면을 넣고 뺀다.',probe='사건을 유지하고 한 표현만 바꿔 두 판의 효과를 비교한다.',read_goals=['D4a','D4b'],write_goals=['D4c','G4c']),
dict(name='말과 그림 연결',read='글과 그림에 각각 담긴 정보와 그 차이를 읽는다.',write='말과 그림이 서로 맡을 정보를 정한다.',probe='한 양식을 가리고 무엇을 덜 알게 되었는지 설명한다.',read_goals=['S4a','D2b'],write_goals=['S4b','S4c'])]
mini=mn("""
꽃이 / 꽃도|‘꽃이’를 읽고 ‘꽃도’와 공통인 뜻 단위에 동그라미 친다. ‘꽃만’을 써서 유지한 글자를 찾는다.|‘꽃을’에 조사를 바꿔 써 본 뒤 새 문장의 ‘꽃은’에서 같은 낱말을 찾는다. 읽기와 받아쓰기를 따로 기록한다.
누가 누구에게|‘민호가 솔에게 공을 줬다’에서 주는 이와 받는 이를 잇는다. 솔을 먼저 쓰면서 사건을 유지한다.|‘가’와 ‘에게’를 맞바꾼 두 판을 쓰고 새 문장 ‘수아에게 진이 표를 줬다’에서 받은 이를 짚는다.
조건에 따른 분기|원칙과 예외에서 각각 누가 움직이는지 짚는다. 한 집단만 읽을 문자를 쓰고 다른 집단의 정보는 덜어 낸다.|예외를 뺀 공지와 넣은 공지를 쓴다. 새 공지에서는 예외를 먼저 제시해도 두 집단의 행동을 구분하는지 본다.
알 수 있는 범위|인물이 직접 본 일과 독자만 아는 일을 나눈다. 한 인물의 일기에 들어갈 수 없는 정보를 뺀다.|같은 장면을 두 인물의 일기로 쓴다. 새 장면에서 누구에게만 뜻이 달라지는지 그 인물이 본 일로 설명한다.
관계 보존|문단에서 원인과 결과 사이의 고리를 골라 화살표를 긋는다. 결과를 먼저 제시하는 설명으로 다시 쓴다.|중간 원인을 넣거나 뺀 두 설명을 쓴다. 다른 글에서 일어난 차례와 설명에 꼭 필요한 원인을 따로 짚는다.
출처 유지|서로 다른 기록의 시점과 작성자를 붙인 메모를 만든다. 한 문장에 합쳐도 말의 주인이 보이게 쓴다.|두 기록의 주체를 바꿔 쓴 후 원문과 대조한다. 새 지문에서는 기록 둘이 같은 일을 말하는지부터 확인한다.
근거에 맞춘 결론|조사에 응한 집단과 결론의 대상을 각각 표시한다. 자료에서 말할 수 있는 범위까지 결론을 좁힌다.|수치를 유지한 채 참여 경로를 바꿔 쓴다. 새 논설에서 결론을 의심하게 하는 조사 조건을 근거로 든다.
예상과 실제 대조|설명서를 읽고 멈춘 곳을 표시한다. 손이 멈추지 않게 대상과 직전 상태를 문장에 덧붙인다.|절차 한 줄을 빼고 짝이 어디서 멈출지 예상한다. 다른 안내에서 먼저 갖춰야 하는 조건을 스스로 찾는다.
소리와 여백|같은 소리가 줄어든 곳과 멈춘 곳을 듣는다. 소리가 다가오는 시를 쓰며 행의 길이와 반복을 고른다.|한 행을 늘이거나 줄인 두 판을 낭독한다. 새 시에서 강해지거나 사라지는 소리와 그 근거를 연결한다.
그림이 보태는 정보|그림만 가린 채 한 번 읽고 그림이 보태는 뜻을 적는다. 두 장면에 각각 단서와 확인 장면을 배치한다.|말은 고정하고 그림 설명만 바꿔 쓴다. 다른 그림책에서 보이는 사실과 그로부터 짐작한 일을 구별한다.
""")
for i,(o,(t,a,z)) in enumerate(zip(ops,mini),1):
    o.update(id=f'O{i:02}',source='literacy-map v4' if i<=8 else 'extension',example=t,RW=a,WR=z)
    assert set(o['read_goals']+o['write_goals'])<={n['id'] for n in d['subgoals']}
O={o['id']:o for o in ops}
mapping=[[2,4,8],[9,9,8],[2,4,8],[5,4,4],[2,5,9],[10,10,8],[5,5,8],[2,5,3],[3,3,7],[2,5,8],[2,5,7],[5,4,7],[2,7,5],[2,3,7],[2,3,8],[2,10,8],[6,9,7],[6,3,7],[2,7,7],[6,6,7],[3,2,8]]
directions={'RW':'읽기로 쓰기 기르기','WR':'쓰기로 읽기 이해 기르기'}
prompts={(j,int(i)):(a,z) for f in ['a','b'] for j,i,a,z in rows('prompts_'+f)}
seq={j:(r,t) for f in ['a','b'] for j,r,t in rows('coupling_seq_'+f)}
far={j:dict(zip(('target','keep','change','task','criterion'),args,strict=True)) for j,*args in rows('couple_far')}
allrows=[r for f in ['lit','info','public','deep'] for r in rows('couple_'+f)]
assert len(allrows)==126 and len(prompts)==63 and len(seq)==len(far)==21 and len({x['target'] for x in far.values()})==21
def clean(s):return '\n'.join(l.strip() for l in s.split('／'))
cases=[]
for a in range(21):
    h,*arr=allrows[a*6:a*6+6];n,title,why,rr,ww=h
    j=n.strip('#'); assert j==f'J{a+1:02}'
    g=G[j];w=C[j];gp=7+2*a
    case=dict(id=j,title=g['title'],group=g['group'],text_title=g['text_title'],text=g['text'],genre_knowledge=g['genre_knowledge'],writing_task=w['task'],writing_name=w['name'],shared=title,judgment=why,read_specific=rr,write_specific=ww,sequence=dict(path=seq[j][0],reason=seq[j][1]),pairs=[],lessons={},far=far[j],curriculum={'reading_case':g['standards'],'writing_case':w['standards']},guide_page=gp,legacy=dict(reading_page=g['guide_page'],writing_page=w['guide_page']))
    for i,(name,cond,r,rc,wt,wc,memo,ri,wi) in enumerate(arr[:3],1):
        key=f'{j}.{i}';ro=g['reading_route'][int(ri)-1];wo=w['stages'][int(wi)-1]
        assert ro['order']==int(ri) and wo['order']==int(wi)
        pair=dict(id=key,name=name,operation=f'O{mapping[a][i-1]:02}',condition=cond,shared_trace=memo,
            read=dict(id=key+'.R',action=r,criterion=rc,route_order=int(ri),skill=ro['skill'],route=ro['operation']),
            write=dict(id=key+'.W',action=wt,criterion=wc,stage_id=wo['id'],focus=wo['focus'],stage=wo['title']),
            prompts=dict(zip(directions,prompts[j,i])))
        case['pairs'].append(pair)
    for k,line in enumerate(arr[3:]):
        di,teacher,student,mechanism,error,feedback,new,task,ex,crit=line
        assert di==list(directions)[k] and new!=g['text']
        case['lessons'][di]=dict(id=j+'.'+di,teacher=teacher,student=student,mechanism=mechanism,difficulty=error,feedback=feedback,probe=dict(text=clean(new),task=task,example=clean(ex),criterion=crit,response=('독립 작문' if di=='RW' else '근거 표시 또는 구술')),sheet=2*a+1+k)
    cases.append(case)
X={u['id']:u for u in cases}
starters=mn("""
메모와 뒷장면을 선으로 나누자. 메모는 짝에게 보여 주지 말자.|마지막에 수아가 지우개를 계속 쥐고 있다면 어떻게 읽힐까?
큰 소리와 작은 소리, 뜸한 소리와 잦은 소리를 나누어 들어 보자.|소리의 총횟수는 같게 두고 줄을 바꾸는 곳에만 빗금을 치자.
동생이 말하는 순간 하람의 손은 어디에 있을까?|짝에게는 대사를 두 번 똑같이 읽어 달라고 하자.
어릴 때와 오늘, 아버지와 내가 책장 앞에 있다고 상상하자.|끝 문장을 두 줄로 옮기고 한쪽에서 ‘괜히’와 ‘다시’를 덜어 내자.
나무꾼이 우물에 무엇을 말했을까? 먼저 그 말부터 쓰자.|아이의 말은 그대로 남기고 우물의 행동만 바꾸자.
새 장면의 첫마디를 “다 치웠어요.”로 정하자. 그림 대신 그림 설명을 써도 좋다.|두 번째 장면에서 나뭇가지의 이빨 자국만 달리해 보자.
작은 네 칸에 사건을 하나씩 적고 화살표로 이어 보자.|“낙엽이 날아왔다. 골목에 물이 고였다.” 두 문장 사이를 비웠다가 채워 보자.
도서관 이름을 왼쪽에, 비교할 기준을 위쪽에 놓고 표를 그리자.|표현을 지웠을 때 무엇이 헷갈리는지 짝에게 물어보자.
7월 2일, 3일, 4일, 5일, 6일을 적고 해당하는 날짜에만 색칠하자.|첫 줄에는 날짜를 똑같이 적고 한쪽에서만 ‘단’ 뒤의 내용을 빼 보자.
만든 순서대로 고리에 번호를 붙이자. 종이 띠가 없으면 그림을 쓰자.|띠를 고리에 먼저 넣은 판과 끝을 먼저 붙인 판을 종이로 따라 해 보자.
출발 지점과 거리를 재기 시작한 곳을 작은 그림에 각각 표시하자.|어느 쪽에 측정 기록이 더 많이 필요할까?
두 녹음은 무엇이 닮았을까? 장소와 그때의 상황을 나란히 적자.|열 살, 스무 살을 표시하고 그보다 앞선 시간의 자리도 남기자.
‘투표에 답한 사람’과 ‘찬성한 사람’에 알맞은 수를 붙이자.|‘토요 동아리 대화방에만’을 ‘전교생 대화방에’로 바꾼 판을 하나 더 쓰자.
통을 놓기 전과 뒤에 같은 방식으로 세어 볼 일을 찾자.|‘낮은 통도’와 ‘낮은 통만’을 써서 두 부탁을 비교하자.
발표한 날, 이용할 수 있는 때, 아직 결정되지 않은 일을 세 칸에 나누자.|한 제목에는 ‘주말’을, 다른 제목에는 ‘토요일’을 넣어 보자.
컵을 돌려주는 사람과 묘목을 기부하는 사람을 구분하자.|첫 번째 판에서만 작은 글씨의 수량을 가려 보자.
작품에서 가져온 말에는 따옴표를 붙이자.|한쪽 결말에만 “그때 친구가 들어왔다.”를 넣고 원래 서평과 견주자.
기자의 예상과 제빵사가 확인해 준 사실을 따로 적자.|두 제목 중 하나에만 ‘겨울’을 넣자.
낭독한 사람의 칸과 같은 기간 낭독하지 않은 사람의 칸을 그리자.|한 문장에는 ‘18명 모두’, 다른 문장에는 ‘18명의 평균’을 넣어 보자.
날짜, 누가 남겼는지, 무슨 일이 있었는지를 나란히 적자.|회의록과 일기의 날짜는 두 판에서 바꾸지 말자.
두 답글에서 게시한 시각과 문을 닫는 시각에 다른 표시를 하자.|가상의 댓글임을 밝히고 어린이실과 자료실에 관한 글을 따로 쓰자.
""")
for ca,starter in zip(cases,starters,strict=True):
    for di,z in zip(directions,starter,strict=True):ca['lessons'][di]['starter']=z
anchors="""D2a D2b G4a
D4a C2b D4b
D2a D2b G4c
D1a F3b D2b
D1a D3b D4b
S4b D2b D2c
D3a D3b E4b
F3a F3b C4c
D1b C4b H1b
D1b A4a E4c
D1a F3b G1a
A4a E3b G1a
F3a G1b G2c
E2a G2c G1c
D1a G2b E4a
D1a S4b E4c
S3a D4b G2b
G4a C4a H2c
F3a G3b G1a
F2a F3c F1c
H1a D1a H3c""".splitlines()
oldgoal={a['id']:a['behavior'] for a in d['subgoals']}
tests={(j,int(n)):(t,r) for f in ['lit','info','public'] for j,n,t,r in rows('trials_'+f)}
assert len(tests)==63
for idx,(ca,targets) in enumerate(zip(cases,anchors,strict=True)):
    ca['contrast_page']=59+idx//3
    for k,(p,anchor) in enumerate(zip(ca['pairs'],targets.split(),strict=True),1):
        task,expect=tests[(ca['id'],k)]
        p['contrast']=dict(task=task,look_for=expect)
        p['related_practice']=dict(legacy_id=anchor,behavior=oldgoal[anchor],relation='관련 연습')
