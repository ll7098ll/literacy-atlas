from pathlib import Path
import re,json,collections
b=Path(__file__).resolve().parent
out=b.parent/'outputs'
def read(n):return (b/n).read_text(encoding='utf-8-sig')
d=json.loads(read('base-v3.json'))
G={x['id']:x for x in d['teaching']['genre_cases']}
F={x['id']:x for x in d['skills']}
A={x['id']:x for x in d['subgoals']}
K={x['code']:x for x in d['korean_curriculum']+d['teaching']['standards_supplement']}
newrefs=[
('X1','Hayes (2012) · Modeling and Remodeling Writing','계획과 수정 등 작문의 하위 과정과 모형의 변화. 수업 단계와 인지 작용을 구별하는 배경이다.','https://journals.sagepub.com/doi/10.1177/0741088312451260'),
('X2','김정자 (2006) · 쓰기 ‘과정’의 초점화를 통한 쓰기 지도 방안','수업에서 특정 과정에 초점을 두는 방식과 쓰기 과정 구분에 관한 논의. 국어교육학연구 26.','https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART001157853'),
('X3','원진숙·황정현·이영호 (2011) · 장르 기반 환경적 쓰기 교수·학습 모형 개발 연구','장르의 특징을 탐구하고 협력해 쓴 뒤, 독립 구성과 독자 반응을 바탕으로 고치는 수업. 초등 맥락의 연구다.','https://kci.go.kr/kciportal/landing/article.kci?arti_id=ART001583304'),
('X4','Graham·Collins·Ciullo (2024) · Evidence-based recommendations for teaching writing','필기·철자와 문장 구성, 계획·수정·편집 전략 등을 연결한 쓰기 지도 권고.','https://files.eric.ed.gov/fulltext/ED659639.pdf')]
d['references'].extend([dict(id=i,label=l,scope=s,url=u)for i,l,s,u in newrefs])
refs={x['id']:x for x in d['references']}
def rows(file):
    s=read(file+'.txt')
    for u,v in [
        ('‘토요일만 연다’와 ‘토요일도 연다’로 서로 다른 달력을 채운다.','‘토요일만 연다’와 ‘토요일도 연다’에서 확실한 날과 더 확인할 날을 나눈다.'),
        ('관객이 먼저 갈 듯하다가 주저한 대목을 짚는다.','관객이 하람의 망설임을 보여 준 몸짓을 짚는다.'),
        ('보수 기간을 두 날짜로 표시한다','7월 3일부터 5일까지 사흘을 표시한다'),
        ('두 측정 모두 같은 구간의 길이를 비교해야 해.','두 번 모두 경사로 끝에서 각기 멈춘 곳까지 재야 해.'),
        ('덧붙인 자리와 독자의 기다림이 구체적으로 연결된다.','도착을 생략한 결말과 자신이 느낀 효과를 잇는다.'),
        ('|컵 100개가 모일 때마다 매점이 묘목 한 그루를 기부한다.|','|컵 100개당 매점이 묘목 한 그루를 기부함을 설명한다.|'),
        ('같은 표를 보더라도','같은 기록을 보더라도'),('어느 표에서 개인별 점수를 봤니?','개인별 점수도 적혀 있니?'),
        ('토요일 어린이실은 오전 9시에 도서관 담당자가 남긴 답변에 따르면 5시에 닫습니다.','토요일 어린이실은 5시에 닫습니다. 도서관 담당자가 오전 9시에 올린 답변입니다.'),
        ('낙엽이 날아왔다. 바람에 쓸려 온 낙엽이','낙엽이 날아왔다. 그 낙엽이'),('낙엽이 날아왔다. 그 낙엽이','낙엽이 날아왔다. 바람에 쓸린 잎들이'),
        ('경사로에 점 세 개를 찍고','실험 장면 그림에 점 세 개를 찍고'),
        ('3단계로 돌아가 제목에서 범위가 넓어진 말을 찾아보자.','4단계에서 제목의 ‘주말’을 확정된 요일로 바꿔 보자.'),
        ('한 주만 낮은 통도 놓아 주세요. 설치 전후 한 주씩, 비 오는 날마다 하교 때 저희 반 당번이 요청 한 건에 한 획씩 긋고 비 온 날의 하루 평균을 비교하겠습니다.','한 주만 낮은 통도 놓아 주세요. 설치 전후 한 주씩 비 오는 날 하교 때, 미리 동의한 당번이 요청마다 한 획씩 긋고 하루 평균을 비교하겠습니다.'),
        ('‘못해’는 이루어지지 않은 일을 뒤 결과의 까닭으로 제시할 수 있다.','‘물이 빠지지 못해’는 배수가 안 된 일을 뒤에 올 결과의 까닭으로 제시한다.'),
        ('짝에게 마지막 입장 계획을 묻는다','짝에게 언제까지 들어갈 수 있는지 묻는다'),
        ('다리와 나룻배','다리와 나룻배')]:s=s.replace(u,v)
    return [[y.strip() for y in t.split('|')]for t in s.splitlines() if t.strip()]
phases=[];skills={}
for s in rows('common'):
    if s[0].startswith('#'):
        a,n,q,know,mode,prod,branch,ids,sids=s
        z=int(a[1:]); assert len(phases)+1==z
        assert set(ids.split())<=A.keys() and set(sids.split())<=refs.keys()
        phase=dict(id='WR'+str(z),order=z,name=n,question=q,knowledge=know,method=mode,evidence=prod,if_stuck=branch,related_subgoals=ids.split(),sources=sids.split(),subskills=[],guide_page=4+z)
        phases.append(phase)
    else:
        n,v,know,mode,mark=s
        k=phase['id']+'abcd'[len(phase['subskills'])]
        sk=dict(id=k,name=n,action=v,knowledge=know,model=mode,criterion=mark)
        skills[k]=sk;phase['subskills'].append(sk)
assert len(skills)==24 and len(phases)==6
adj={k:(code.replace(' ',''),int(n),reason,support,challenge)for k,code,n,reason,support,challenge in rows('adjust')}
cases={};steps={}
for file in ['write_lit','write_info','write_public','write_deep']:
    for s in rows(file):
        if s[0].startswith('#'):
            a,n,au,gn,dr,rev,why,think,transfer,codes,hard=s
            j=a[1:];i=int(j[1:])-1
            assert i==len(cases) and j in G and set(codes.split())<=K.keys(),s
            subids,bk,reason,supp,adv=adj[j]
            assert len(subids)==6
            def clean(s):return '\n'.join(z.strip()for z in s.split('／'))
            entry=dict(genre_case=j,name=n,purpose=au,convention=gn,challenge=hard,task=G[j]['writing'],draft=clean(dr),revision=clean(rev),revision_reason=why,think_aloud=think,transfer=transfer,standards=codes.split(),stages=[],scaffold=supp,extension=adv,review=dict(from_step=5,return_to=bk,trigger_and_action=reason),guide_page=13+3*i,workbook_page=1+2*i)
            cases[j]=entry
        else:
            num=len(entry['stages'])+1
            n,q,v,know,mode,err,help,mark,ids=s
            assert len(v.split('~'))==2 and set(ids.split())<=F.keys(),s
            pick={('J12',4):'a',('J02',3):'d',('J04',4):'a',('J05',4):'b',('J08',2):'d',('J03',6):'a',('J16',4):'b',('J14',3):'b',('J13',6):'b',('J10',6):'a',('J06',4):'a'}
            focus='WR'+str(num)+pick.get((j,num),subids[num-1])
            assert focus in skills
            sid=j+'.WR'+str(num)
            step=dict(id=sid,phase='WR'+str(num),order=num,focus=focus,title=n,question=q,actions=v.split('~'),knowledge=know,teacher_move=mode,observed_difficulty=err,feedback=help,criterion=mark,related_skills=ids.split(),guide_page=entry['guide_page']+1+(num-1)//3)
            entry['stages'].append(step);steps[sid]=step
assert len(cases)==21 and len(steps)==126 and all(len(g['stages'])==6 for g in cases.values())
for k,skill in skills.items():
    sg=[x for x in steps.values() if x['focus']==k]
    skill['examples']=[s['id'] for s in sg]
    skill['example_guide_page']=sg[0]['guide_page'] if sg else {'WR1c':84,'WR4c':11,'WR6d':80}[k]
    assert skill['examples'] or k in {'WR1c','WR4c','WR6d'}
stds=[]
for k,z,j,activity in rows('write_standards'):
    assert k in K and j in cases and 1<=int(z)<=6
    stds.append(dict(code=k,phase='WR'+z,case=j,teaching_example=activity))
assert [s['code'] for s in stds]==[k for k in K if '03-' in k and k.index('03-') in (2,6)]
from framework import *
d['format_version']=4
d['coverage']+=' 쓰기편은 21가지 과제에 공통 하위 기능 24개와 상황별 126단계, 252개 수행 행동을 연결했다. 쓰기 성취기준 29개의 적용 예를 포함한다.'
r=[]
for g in cases.values():
    for x,y in zip(g['stages'],g['stages'][1:]):
        r.append(dict(source=x['id'],target=y['id'],relation='suggested_next'))
    back=g['review']
    r.append(dict(source=g['stages'][4]['id'],target=g['stages'][back['return_to']-1]['id'],relation='revisit_if',condition=back['trigger_and_action']))
d['writing']=dict(status=scope,navigation='genre_case는 teaching.genre_cases의 id와 연결되고 text는 그 항목에 있다. WR은 쓰기 공통 단계, 소문자 접미사는 하위 기능이다. focus는 대표적인 연습 지점 한 곳이다. 사례별 단계는 여러 기능을 함께 쓸 수 있다. related_skills는 기존 기능, related_subgoals는 이전 수업 과제다.',sources='P4 X1 R6 K10 X2 X3 Q4 W5 W6 X4 U3 U6 U8 U9 U1'.split(),phase_notes=theory,entry_points=entrypoints,routes=paths,prerequisite_notes=dependencies,progression=levels,phases=phases,cases=list(cases.values()),relations=r,relation_note='suggested_next는 과제를 제시할 때의 기본 순서, revisit_if는 문제에 따른 재검토이다. 시간 순서와 선행 기능을 구별한다. 기존 edges에 병합해 위상 정렬하지 않는다.',korean_examples=stds,international_examples=world,assessment=assess,instruction=lesson,transfer_plan=transferplan)
d['writing']['genre_switch']={'source_case':'J13','models':same}
def save():
    (out/'literacy-map.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    M=['# 장르마다 어떻게 쓸까','한국어 문해력 로드맵 · 쓰기 지도 연구와 수업 자료 · 2026. 12. 14.',scope]
    def group(t,arr):
        M.append('## '+t)
        for row in arr:M.append('**'+row[0]+'**  '+'  \n'.join(row[1:]))
    group('작문을 어떻게 볼까',theory)
    group('학습자의 출발점',entrypoints);group('위계와 순서',dependencies);group('도움의 방향',paths)
    group('과제 수준 조절',levels)
    for x in phases:
        M.extend([f"## {x['id']} · {x['name']}",x['question'],x['knowledge'],x['method'],'**수행 증거**  '+x['evidence'],'**막힌 경우**  '+x['if_stuck'],'관련 하위목표  '+' · '.join(x['related_subgoals'])+'  /  근거  '+' '.join('['+k+']' for k in x['sources'])])
        for a in x['subskills']:
            M.extend(['### '+a['id']+' '+a['name'],a['action']+' '+a['knowledge'],'**시범**  '+a['model'],'**관찰**  '+a['criterion'],'**함께 보는 사례**  '+(' · '.join(j.split('.')[0] for j in a['examples']) or '교사용 자료 '+str(a['example_guide_page'])+'쪽')])
    for j,x in cases.items():
        M.extend([f"## {j} · {G[j]['title']}  /  {x['name']}",'> '+G[j]['text'].replace('\n','  \n> '),'**쓰기 과제**  '+x['task'],'**독자와 목적**  '+x['purpose'],'**장르 지식**  '+x['convention'],'**주요 난점**  '+x['challenge'],'**관련 기준**  '+' · '.join(x['standards'])])
        for n,k in [('초고','draft'),('교사 사고 구술','think_aloud'),('수정본','revision'),('수정 이유','revision_reason')]:M.append('**'+n+'**  \n'+x[k].replace('\n','  \n'))
        for a in x['stages']:
            M+=['### '+str(a['order'])+' · '+a['title']+'  /  '+a['focus']+'  /  '+' · '.join(a['related_skills']),a['question'],'  \n'.join('- '+p for p in a['actions'])]
            for n,k in [('필요 지식','knowledge'),('지도 방법','teacher_move'),('관찰한 어려움','observed_difficulty'),('피드백','feedback'),('관찰 기준','criterion')]:M.append('**'+n+'**  '+a[k])
        M+=['**다시 볼 곳**  '+str(x['review']['return_to'])+'단계 · '+x['review']['trigger_and_action'],'**첫 도움**  '+x['scaffold'],'**심화**  '+x['extension'],'**독립 과제**  '+x['transfer']]
    M+=['## 2022 개정 국어과 쓰기 성취기준의 수업 적용']
    for s in stds:
        k=s['code'];M.append(f"- **[{k}]({refs[K[k]['source']]['url']})**  {K[k]['summary']}  /  {s['case']} · {s['phase']}  {s['teaching_example']}")
    for t,v in [('해외 목표와의 비교',world),('관찰과 피드백',assess),('수업 실행안',lesson),('다시 확인할 과제',transferplan)]:group(t,v)
    group('한 투표 자료로 네 가지 글 쓰기 · J13',same)
    M+=['## 참고 자료']
    src=set(idsused)
    for x in phases:src.update(x['sources'])
    for k in sorted(src|{K[k]['source'] for y in cases.values() for k in y['standards']}):
        rr=refs[k];M.append(f"- **{k}** [{rr['label']}]({rr['url']})  {rr['scope']}")
    (out/'writing-guide.md').write_text('\n\n'.join(M)+'\n',encoding='utf-8')
    print(len(stds),len(steps),len(r),len(refs))
if __name__=='__main__':save()
