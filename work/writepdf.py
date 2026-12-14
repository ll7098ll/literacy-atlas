from comp import *
src=read('previous-render.py')
exec(src[src.index('import sys'):src.index("file=out/")]+src[src.index("navy='"):src.index('accent=')]+src[src.index("width=lambda"):src.index("def chrome")])
rx=re.compile(r'\[([A-Z]\d+)\]')
plum='#6B4874'; lilac='#F4EEF6';light='#F3F6F8'; toffee='#935023'
sets=[('문학과 그림 이야기',plum,lilac),('설명과 생활 글',teal,mint),('의견과 매체',blue,pale),('탐구와 소통',rust,haze)]
def start(fn,ttl):
    global p,c,allchars
    p=0;allchars=set()
    c=canvas.Canvas(str(out/fn),pagesize=A4,pageCompression=1);c.setTitle(ttl);c.setAuthor('한국어 문해력 로드맵')
def finish():
    c.save();bad=[s for s in allchars if ord(s) not in pm.getFont('m').face.charWidths]
    print('pages',p,'missing',bad)
def mark(t,l=0):
    global p
    p+=1;c.bookmarkPage('p'+str(p));c.addOutlineEntry(t,'p'+str(p),level=l,closed=(l==0))
def go(x,y,t,n,col=teal,sz=9.65,mx=None):
    if not paint:return width(t,'b',sz)
    w=label(x,y,t,sz,'b',col,mx=mx)
    target(n,x-1,y-2,w+2,sz+5);return w
def head(t,sub,sec,col=teal,lev=0):
    mark(t,lev)
    rect(L,27,8,8,col)
    go(L+16,25,'한국어 문해력 로드맵    /    쓰기 지도',1,col,9.7)
    label(R,25,sec+'       '+str(p).zfill(2),9.45,'b',grey,'r');line(L,46,R)
    label(L,61,t,22.65,'b',navy,mx=D);label(L,96,sub,10.5,'m',grey,mx=D)
def end():
    line(L,791,R)
    x=L
    for t0,i in [('장르 찾기',2),('과정과 위계',4),('수준 조절',12),('국어과',76),('수업 사례',79),('기록지',81),('근거',82),('장르 비교',84)]:
        x+=go(x,802,t0,i,grey,8.95)+15
    label(R,801,str(p).zfill(2),10.35,'v',navy,'r');c.showPage()
def lines(s,w,sz=10.8,f='m'):
    return [a for t in s.split('\n') for a in wrap(t.strip(),w,sz,f)]
def txt(x,y,s,w,sz=10.8,h=16.35,f='m',cl=ink):
    for a in lines(s,w,sz,f):
        label(x,y,a,sz,f,cl,mx=w);y+=h
    return y
def panel(y,a,s,cl=teal,bg=mint,off=87,sz=10.85,h=16.4,pad=10):
    dy=2*pad-2+len(lines(s,D-off-22,sz))*h
    rect(L,y,D,dy,bg)
    label(L+11,y+pad,a,10.25,'b',cl,mx=off-5)
    txt(L+11+off,y+pad,s,D-off-22,sz,h)
    return y+dy
def row(y,t,s,w=83,sz=10.75,h=16.4,g=7.25,cl=teal):
    label(L,y+.4,t,10.1,'b',cl,mx=w-5)
    return txt(L+w,y,s,D-w,sz,h)+g
def band(y,title,r='',cl=teal):
    line(L,y,R);rect(L,y,29,1.7,cl)
    label(L,y+8,title,12.3,'b',cl)
    label(R,y+9,r,9.5,'m',grey,'r')
    return y+34
def fit(func,maxy=763,low=.85,high=1.08):
    global paint
    paint=False;scale=high
    while func(scale)>maxy and scale>low:scale-=.0125
    paint=True;z=func(scale)
    if scale<.94 or z<maxy-122:print('density',p,round(scale,3),round(z))
    assert z<=maxy+.1,(p,scale,z)
def codeurl(k):
    n=K[k]
    if 'url'in n:return n['url']
    u=refs[n['source']]['url']
    if n['source']=='K2':return u.split('#')[0]+'#page='+str({'2':86,'4':87,'6':88}[k[0]])
    if n['source']=='K3' and '03-'in k:return u.split('#')[0]+'#page=51'
    return u
def codelink(x,y,k,sz=9.8,col=teal):
    w=label(x,y,k,sz,'b',col)
    c.linkURL(codeurl(k),(x,H-y-sz-3,x+w,H-y+1),relative=0,thickness=0)
    return w
def cover():
    mark('장르마다 어떻게 쓸까')
    rect(0,0,W,344,navy);rect(L,47,10,10,cyan)
    label(L+20,44,'한국어 문해력 로드맵     /     교사용 쓰기 지도편',11.5,'b',cyan)
    label(L-2,99,'장르마다',35.2,'b',paper);label(L-2,151,'어떻게 쓸까',35.2,'b',paper)
    label(L,228,'학생의 초고에서 다음에 가르칠 한 가지를 찾는다',15.3,'b',paper)
    label(L,271,'21가지 쓰기 과제     /     24개 공통 하위 기능     /     126개 단계별 지도안',11.45,'m',cyan)
    label(L,370,'수업을 준비하는 세 가지 방법',15.8,'b',navy)
    label(R,375,'항목을 누르면 해당 쪽이 열립니다.',9.65,'m',grey,'r')
    for i,(n,t,s)in enumerate([(2,'쓸 글부터 고르기','장르별 원자료와 초고, 수정본, 단계별 지도'),(4,'막힌 과정부터 찾기','필자의 여섯 가지 판단과 다시 살필 지점'),(11,'도움의 양부터 정하기','구술·대필·직접 쓰기부터 자료 대조와 전이까지')]):
        y=414+53*i;line(L,y,R)
        label(L,y+15,str(n).zfill(2),12.6,'v',teal)
        label(L+43,y+15,t,12.2,'b',navy)
        label(L+218,y+16,s,10.8,'m',grey)
        target(n,L,y,D,51)
    line(L,573,R)
    label(L,599,'함께 쓰는 수업 자료',12.4,'b',navy)
    x=L
    for t0,n in [('성취기준 76',76),('국제 비교 78',78),('수업안 79',79),('평가 80',80),('출처 82',82),('장르 비교 84',84)]:
        x+=go(x,628,t0,n,teal,10.2)+23
    rect(L,672,D,80,ice)
    txt(L+14,683,scope,D-28,10.25,16.45,'m',grey)
    label(L,795,'2026. 12. 14.      /      별책  ·  쓰기 활동지 42쪽',9.4,'b',teal)
    label(R,795,'WRITING     01',9.6,'v',grey,'r');c.showPage()
def idx():
    head('쓰고 싶은 글에서 시작하기','교사용 한 사례는 세 쪽이다. 장르명은 사례로, ‘과정’은 단계별 지도로 연결된다. 학생용 쪽수는 별책 기준이다.','찾아보기')
    y=125
    for i,(name,col,bg)in enumerate(sets):
        rect(L,y,D,23,bg)
        for s,dx in [(name,7),('쓰기 결과물',171),('사례',368),('과정',415),('학생용',466)]:
            label(L+dx,y+5,s,9.6,'b',col)
        y+=26
        for j,g in list(cases.items())[i*6:i*6+6]:
            n=g['guide_page']
            title=G[j]['title'] if j!='J20' else '사료 활용 글쓰기'
            go(L+7,y+3,j+'   '+title,n,col,10.05,161)
            label(L+171,y+3,g['name'],9.85,'m',ink,mx=186)
            go(L+371,y+3,str(n),n,grey,9.5)
            go(L+405,y+3,f'{n+1}~{n+2}',n+1,col,9.5)
            q=g['workbook_page'];label(L+483,y+3,f'{q}~{q+1}',9.7,'u',grey,'c')
            y+=23.6
        y+=6
    panel(748,'먼저 볼 곳','한 주제로 소식·칼럼·건의·답글을 비교하려면 84쪽을 펼친다.',teal,mint,76,10.65,16.4,9)
    target(84,L,748,D,34);end()
def series(items,y=124,hi=755,cols=(teal,blue),number=False):
    pitch=(hi-y)/len(items)
    for i,z in enumerate(items):
        yy=y+i*pitch;cl=cols[i%len(cols)]
        line(L,yy,R)
        label(L,yy+10,('0'+str(i+1)+'   ' if number else '')+z[0],12.1,'b',cl,mx=D)
        y2=txt(L,yy+34,z[1],D,10.95,17.55)
        for ss in z[2:]:y2=txt(L,y2+5,ss,D,10.2,15.65,'b',grey)
        assert y2<=yy+pitch+1,(p,i,round(y2),round(yy+pitch))
def intro():
    head('한 편을 쓰는 동안 무엇을 생각할까?','작문 연구에서 빌린 관점과 이 안내서의 수업 설계를 구분해 읽는다. 대괄호는 관련 근거로 연결된다.','이론과 지도')
    series(theory,125,683,number=True)
    panel(691,'활용 순서','한 과제를 고르고 수정본을 가린 채 첫 시도를 본다. 여섯 단계 중 하나를 골라 짧게 시범을 보인 뒤 새 자료에 적용하게 한다. 확인한 결과에 맞춰 도움을 줄인다.',teal,mint,79,10.85,16.9,11)
    end()
    head('먼저 필요한 기능과 다시 볼 지점','작문에 필요한 기능, 글 한 편을 쓰는 순서, 문제가 생길 때 돌아갈 곳을 서로 구분한다.','위계와 순환')
    for i,x in enumerate(phases):
        y=125+i//2*45;z=L+i%2*(D/2+4)
        rect(z,y,D/2-5,39,mint if i%2==0 else pale)
        go(z+10,y+11,f"0{i+1}    "+x['name'],5+i,teal if i%2==0 else blue,11.35,D/2-17)
    y=band(278,'기능 사이의 관계','단계 이름을 누르면 하위 기능 네 가지가 열린다.')
    for l,s in dependencies:y=row(y,l,s,119,10.55,16.45,11)
    y=band(y+7,'학생의 글에 따라 돌아가는 세 가지 예','',blue)
    for (l,s),j in zip(paths,['J09','J15','J06']):
        go(L,y,l,cases[j]['guide_page'],blue,10.35)
        y=para(L+119,y,s,D-119,10.5,16.35)+12
    assert y<=785,y
    end()
    for x in phases:
        head(x['id']+'    '+x['name'],x['question'],'공통 하위 기능   /   '+str(x['order'])+'단계')
        assert p==x['guide_page']
        def draw(m):
            y=panel(122,'교사 지식',x['knowledge'],teal,mint,82,10.65*m,16.5*m,10*m)+10*m
            y=row(y,'지도 방법',x['method'],93,10.65*m,16.5*m,11*m)
            for a in x['subskills']:
                line(L,y,R);y+=9*m
                go(L,y,a['id'],a['example_guide_page'],teal,10.65*m)
                label(L+55,y,a['name'],11.4*m,'b',navy)
                y=txt(L+161,y,a['action'],D-161,10.4*m,16.2*m,'b',navy)+5*m
                for l,s,col in [('필요 지식',a['knowledge'],grey),('수업 시범',a['model'],teal),('관찰 기준',a['criterion'],blue)]:
                    y=row(y,l,s,93,10.4*m,15.6*m,4.7*m,col)
                y+=5*m
            line(L,y,R)
            y=row(y+10*m,'남길 자료',x['evidence'],93,10.6*m,16.35*m,7*m)
            y=row(y,'막힐 때',x['if_stuck'],93,10.6*m,16.35*m,0,rust)
            return y
        fit(draw,730)
        line(L,742,R)
        label(L,752,'관련 하위목표    '+' · '.join(x['related_subgoals']),9.85,'b',grey)
        label(R,752,'근거    '+'  '.join('['+z+']' for z in x['sources']),9.75,'b',blue,'r')
        label(L,770,'왼쪽의 WR 번호를 누르면 해당 기능을 연습할 사례가 열린다.',9.35,'m',grey)
        end()
    head('글이 짧을 때 무엇부터 확인할까?','같은 학생에게 다른 지원을 제공해 비교한다. 짧은 글 한 편으로 원인이나 능력 수준을 판정하지 않는다.','초기 쓰기부터')
    series(entrypoints,125,711)
    panel(716,'기록 원칙','교사가 받아 쓴 글에는 ‘구술 후 대필’, 말로만 구성한 경우에는 ‘구술’이라고 남긴다. 철자와 문장 구성은 따로 확인한다. [K10] [W5]',teal,mint,73,10.55,16.4,9)
    end()
    head('같은 공지를 여섯 가지 깊이로 쓰기','한 학생도 조건에 따라 다른 방식으로 수행할 수 있다. 여섯 예시는 과제 난이도를 조절하는 방법이다.','과제 조절')
    y=panel(122,'자료',G['J09']['text'].replace('\\n',' '),teal,mint,52,10.45,16,9)
    series(levels,y+10,778,number=True)
    end()
def tabs(g):
    j=g['genre_case'];q=g['guide_page'];w=g['workbook_page']
    line(L,743,R)
    x=L
    for s,n in [('초고와 수정본',q),('1~3단계',q+1),('4~6단계',q+2)]:
        x+=go(x,754,s,n,teal if p!=n else navy,9.85)+17
    label(R,754,'별책 활동지   '+str(w)+'~'+str(w+1)+'쪽',9.7,'b',grey,'r')
def sample(g,i):
    j=g['genre_case'];gx=G[j];sec,col,bg=sets[i//6]
    n=g['guide_page']
    head(j+'    '+g['name'],gx['title']+'    /    '+g['purpose'],sec,col)
    assert p==n
    def draw(m):
        def r(t,s,cl=col,gap=7.5):
            return row(y,t,s,82,10.75*m,16.6*m,gap*m,cl)
        def pa(t,s,cc,bb):return panel(y,t,s,cc,bb,71,10.95*m,16.65*m,9*m)+9*m
        y=123
        y=pa('읽은 자료',gx['text'],navy,ice)
        y=r('쓰기 과제',g['task'])
        y=r('장르 지식',g['convention'])
        y=r('주요 난점',g['challenge'],rust,10)
        y=pa('초고',g['draft'],rust,haze)
        y=r('교사 시범',g['think_aloud'],teal)
        y=pa('수정본 예',g['revision'],col,bg)
        y=r('수정 이유',g['revision_reason'],col,10)
        line(L,y,R);y+=10*m
        y=r('첫 도움',g['scaffold'])
        y=r('심화',g['extension'])
        y=r('독립 과제',g['transfer'],blue,0)
        return y
    fit(draw,701,.8,1.11)
    x=L+label(L,716,'관련 성취기준',9.4,'b',grey)+12
    for a in g['standards']:x+=codelink(x,716,a,9.5,col)+11
    go(R-106,716,'단계별 지도 보기  →',n+1,col,9.8)
    tabs(g);end()
def stagepage(g,i,k):
    j=g['genre_case'];name,col,bg=sets[i//6]
    head(j+'    '+g['name']+'   /   '+['구상하기','쓰고 검토하기'][k],['학생에게 판단 질문을 먼저 들려준다. 막힌 경우에만 짧게 시범을 보인다.','실제 초고를 읽고 아래의 반응이 나타나는지 확인한다. 관찰 기준은 이 과제에 한정된다.'][k],['1~3단계','4~6단계'][k],col,1)
    for idx,a in enumerate(g['stages'][k*3:k*3+3]):
        assert p==a['guide_page']
        y0=121+idx*186
        y=y0
        rect(L,y,D,26,bg)
        label(L+9,y+5,'0'+str(a['order'])+'    '+a['title'],11.65,'b',col)
        focus=a['focus']
        righttxt=' · '.join(a['related_skills'])
        label(R-10,y+7,righttxt,9.1,'b',grey,'r')
        go(L+257,y+6.2,focus+'   '+skills[focus]['name'],4+a['order'],col,9.5,165)
        def draw(m):
            y=y0+32
            y=txt(L+4,y,a['question'],D-7,11.4*m,17.1*m,'b',navy)+4*m
            vs=a['actions']
            ya=txt(L+4,y,'① '+vs[0],D/2-9,10.12*m,15.6*m,'b',col);yb=txt(L+D/2+4,y,'② '+vs[1],D/2-8,10.12*m,15.6*m,'b',col)
            y=max(ya,yb)+5*m
            for l,ss,cl in [('필요 지식',a['knowledge'],grey),('지도 방법',a['teacher_move'],teal),('막힌 신호',a['observed_difficulty'],rust),('되묻기·지원',a['feedback'],rust),('관찰 기준',a['criterion'],blue)]:
                label(L+4,y,l,9.55*m,'b',cl)
                y=txt(L+77,y,ss,D-79,10.25*m,15.05*m,'m',ink)+3.8*m
            return y
        fit(draw,y0+182,.85,1.025)
    if not k:
        panel(685,'기록할 것','한 일과 도움받은 일을 구별한다. WR 번호는 이 사례에서 함께 연습할 하위 기능으로 연결된다. 오른쪽 영문·숫자 조합은 기존 문해력 로드맵의 기능 번호다.',grey,ice,73,10.15,15.7,8.5)
    else:
        z=g['review'];panel(685,'다시 '+str(z['return_to'])+'단계',z['trigger_and_action'],rust,haze,74,10.3,15.8,8.5)
        target(g['guide_page']+(1 if z['return_to']<4 else 2),L,685,D,45)
    tabs(g);end()
exec(read('lastpages.txt'))
def main():
    start('writing-teaching.pdf','장르마다 어떻게 쓸까 | 한국어 문해력 로드맵 쓰기 지도편')
    cover();idx();intro()
    for i,g in enumerate(cases.values()):
        sample(g,i);stagepage(g,i,0);stagepage(g,i,1)
    endmatter()
    assert p==84
    finish()
if __name__=='__main__':main()
