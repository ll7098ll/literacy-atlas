from writepdf import *
import writepdf as T
def sh(g,v):
    n=g['workbook_page']+v
    j=g['genre_case'];i=int(j[1:])-1;tr,col,bg=sets[i//6]
    mark(j+'  '+g['name']+'  ·  '+['구상','초고와 수정'][v],v)
    assert T.p==n
    rect(L,25,7,7,col);label(L+15,23,'쓰기 활동지     /     '+j+'     ·     '+['구상하기','쓰고 고치기'][v],9.95,'b',col)
    label(R-203,23,'날짜',9.4,'b',grey);line(R-174,38,R-125)
    label(R-109,23,'이름',9.4,'b',grey);line(R-81,38,R)
    line(L,50,R)
    label(L,66,g['name'],21.75,'b',navy,mx=D-88)
    go(R-68,75,['뒷장으로  →','←  앞장으로'][v],n+1 if not v else n-1,col,9.5,66)
    return col,bg
def se(g):
    line(L,794,R)
    label(L,806,'한국어 문해력 로드맵     /     수업용 창작 자료와 가상 사례',9.25,'m',grey)
    label(R,805,str(T.p).zfill(2),10.5,'v',navy,'r');T.c.showPage()
def box(x,y,w,h):
    for q in (y,y+h):line(x,q,x+w,'#ADBDC3',.65)
    for z in (x,x+w):rect(z,y,.65,h,'#ADBDC3')
def space(z,bot,x=L+4,ww=D-8,h=25):
    cnt=int((bot-z)/h)
    assert cnt>=1,(T.p,z,bot)
    for i in range(cnt):line(x,bot-i*h,x+ww,'#A9B9BD',.58)
def nameq(y,a,col):
    label(L,y,f"0{a['order']}",12.3,'v',col)
    label(L+29,y,a['title'],11.65,'b',col,mx=161)
    label(L+196,y,a['question'],11.3,'b',navy,mx=D-196)
    return y+23
def draft(g):
    col,bg=sh(g,0);j=g['genre_case']
    y=panel(108,'읽을 자료',G[j]['text'],navy,ice,72,11.8,18.2,10)
    y=panel(y+6,'쓸 글',g['task'],col,bg,72,11.8,18.2,10)+16
    h=(772-y)/3
    for i,a in enumerate(g['stages'][:3]):
        z=nameq(y,a,col)
        a1,a2=a['actions']
        label(L+3,z,'① '+a1,10.7,'m',grey,mx=D/2-10);label(L+D/2+2,z,'② '+a2,10.7,'m',grey,mx=D/2-5)
        z+=22
        if i==2 and j in ('J06','J16','J02','J03','J01'):
            gap=10;w=(D-gap-1)/2
            for m in range(2):box(L+m*(w+gap),z,w,y+h-18-z)
        elif i==1 and j in ('J08','J11','J12','J20','J21'):
            box(L,z,D-.7,y+h-18-z)
            rect(L+D/2,z,.62,y+h-18-z,'#ADBDC3')
            line(L,z+(y+h-18-z)/2,R,'#ADBDC3')
        else:space(z-3,y+h-19,h=24.5)
        y+=h
    label(L,770,'글이나 그림으로 정리해도 좋다. 직접 쓰기 어렵다면 말로 설명하고 도움받은 곳에 표시하자.',9.9,'m',grey)
    se(g)
def writing(g):
    col,bg=sh(g,1);j=g['genre_case']
    a,h,s=g['stages'][3:]
    y=nameq(113,a,col)
    y=txt(L+2,y,'  ·  '.join(a['actions']),D-3,10.8,16.8,'m',grey)
    if j in ('J06','J16'):
        box(L,y+9,D-1,348-y-10)
        if j=='J06':rect(L+D/2,y+9,.6,348-y-10,'#ABBEC5')
    else:space(y,349,h=25.7)
    z=nameq(371,h,col)
    z=txt(L+2,z,'  ·  '.join(h['actions']),D-3,10.85,17.15,'m',grey)
    rect(L,z+4,D,24,bg)
    label(L+8,z+9,'읽은 사람의 말이나 내가 다시 읽고 알아챈 점',10.35,'b',col)
    label(R-9,z+9,'□  실제 반응      □  혼자 점검',9.8,'m',grey,'r')
    space(z+31,497)
    label(L,512,'고쳐 쓴 대목과 그 이유',11.15,'b',navy)
    label(R,513,'앞뒤가 달라진 곳을 두 버전에서 표시하자.',9.8,'m',grey,'r')
    space(532,613)
    z=nameq(634,s,col)
    z=txt(L+2,z,'  ·  '.join(s['actions']),D-4,10.85,16.9,'m',grey)
    space(z,710)
    y=panel(725,'다음 과제',g['transfer'],col,bg,72,10.35,15.8,8)
    assert y<789,(T.p,y)
    se(g)
start('writing-workbook.pdf','장르마다 어떻게 쓸까 | 쓰기 활동지 21편')
for g in cases.values():draft(g);writing(g)
assert T.p==42
finish()
