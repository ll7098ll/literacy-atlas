from data import *
import sys,math
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from pypdf import PdfReader
for key,name in [('m','malgun'),('b','malgunbd'),('u','segoeui'),('v','segoeuib')]:
    pm.registerFont(TTFont(key,'C:/Windows/Fonts/'+name+'.ttf'))
W,H=A4
L=42; R=W-L; D=R-L
file=out/'literacy-research.pdf'
c=canvas.Canvas(str(file),pagesize=A4,pageCompression=1)
c.setTitle('문해력은 어떻게 자라는가 | 한국어 문해력 로드맵 사전 조사')
c.setAuthor('문해력 로드맵 연구 노트')
navy='#142E42'; ink='#1C3444'; grey='#486070'; teal='#076B60'; mint='#E6F5EF'; cyan='#B8E8D8'; ice='#EFF4F7'; paper='#FFFFFF'; rust='#984425'; haze='#FCF2EA'; rule='#CFDDE0'; blue='#315F93'; pale='#E9F0F9'; fire='#E5A878'
accent={k:[teal,blue,rust,'#6C508B'][i//2] for i,k in enumerate(groups)}
width=lambda s,font,sz:pm.stringWidth(s,font,sz)
paint=True; p=0
allchars=set()
tech={'T1':'Serde','T2':'petgraph','T3':'Askama','T4':'Zola','T5':'Leptos','T6':'Pagefind','T7':'텍스트 대안','T8':'키보드'}
def rect(x,y,w,h,color):
    if not paint:return
    c.setFillColor(HexColor(color));c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def line(x,y,r,col=rule,sw=.55):
    rect(x,y,r-x,sw,col)
def target(num,x,y,w,h):
    if not paint:return
    c.linkRect('','p'+str(num),(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def ext(k,x,y,w,h):
    if not paint:return
    c.linkURL(refs[k]['url'],(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def label(x,y,s,sz=11,fo='m',cl=ink,align='l',mx=None):
    if not paint:return
    assert '\n' not in s
    sw=width(s,fo,sz)
    if mx and sw>mx:
        old=sz;sz=sz*mx/sw;sw=mx
        if old/sz>1.06: print('FIT',p,round(sz,1),s)
    x=x-(sw if align=='r' else sw*.5 if align=='c' else 0)
    assert x>0 and x+sw<W+.4 and y>=0 and y+sz<H,(p,s,x,sw,y)
    c.setFillColor(HexColor(cl));c.setFont(fo,sz);c.drawString(x,H-y-sz*.89,s)
    allchars.update(s)
    for match in rx.finditer(s):
        loc=x+width(s[:match.start()],fo,sz)
        ks=match[1].split()
        if len(ks)==1:
            ext(ks[0],loc,y,width(match[0],fo,sz),sz+3)
        else:
            target({'R':20,'K':19,'W':21,'F':21}[ks[0][0]],loc,y,width(match[0],fo,sz),sz+3)
    return sw
def wrap(s,w,sz=11,f='m'):
    result=[];row=''
    for tok in re.findall(r'\[[A-Z][0-9]+(?: [A-Z][0-9]+)*\]|\S+',s):
        cand=(row+' '+tok).lstrip()
        if row and width(cand,f,sz)>w:
            result.append(row);row=tok
        else:row=cand
    if row:result.append(row)
    if len(result)>1 and (len(result[-1])<=4 or result[-1].startswith('[')):
        bits=result[-2].split(' ')
        if len(bits)>=3 and not result[-2].endswith(']') and width(bits[-1]+' '+result[-1],f,sz)<w:
            result[-2]=' '.join(bits[:-1]);result[-1]=bits[-1]+' '+result[-1]
    return result
def para(x,y,s,w,sz=10.8,ld=17,f='m',cl=ink):
    for a in wrap(s,w,sz,f):
        label(x,y,a,sz,f,cl,mx=w);y+=ld
    return y
def chrome(t,deck):
    head=['','연구의 관점','국내외 기준','한국어 연구','전체 구조','기능별 활동','기능별 활동','기능별 활동','기능별 활동','과제의 깊이','지도 근거','사례 연구','사례 연구','사례 연구','관찰과 피드백','사이트 설계','기술 검토','후속 검증','참고 자료','참고 자료','참고 자료'][p-1]
    rect(L,29,7,7,teal);label(L+14,27,'한국어 문해력 로드맵',9,'b',teal);label(L+121,27,'/    사전 조사',9,'m',grey)
    label(R,27,f'{head}     {p:02d}',9,'b',navy,'r');line(L,48,R)
    target(1,L,20,170,25);c.bookmarkPage('p'+str(p));c.addOutlineEntry(t,'p'+str(p))
    label(L-1,66,t,23.3,'b',navy,mx=D)
    y=para(L,111,deck,D,11.3,18,'m',grey)
    return y+14
def footer():
    line(L,799,R)
    if p!=1:
        label(L,809,'첫 장',8.4,'b',teal);target(1,L,802,27,22)
        label(L+38,809,'기능 지도',8.4,'b',teal);target(5,L+34,803,46,19)
        label(L+99,809,'참고 자료',8.4,'b',teal);target(19,L+94,803,55,19)
    else:label(L,808,'한국어 문해력 로드맵 사이트 사전 조사',9,'b',teal)
    label(R,807,f'2026. 12. 14.           /           {p:02d}    of    21',9,'v',grey,'r')
def cover(title,deck,items):
    c.bookmarkPage('p1');c.addOutlineEntry(title,'p1')
    rect(0,0,W,292,navy)
    rect(L,43,8,8,cyan);label(L+17,41,'문해력 로드맵   /   기획을 위한 사전 조사',10,'b',cyan)
    label(R,41,'RESEARCH     01',9,'v',cyan,'r')
    label(L-2,85,title,34,'b',paper,mx=D)
    para(L,148,deck,D-4,12.5,21,'m','#D4E4EA')
    for i,(n,txt) in enumerate(nav):
        x=L+i*D/5;line(x,220,x+D/5-7,'#4A6C79',.7)
        label(x,230,n,10,'v',cyan);label(x,247,txt,10,'b',paper)
        target(int(n),x,221,D/5-6,49)
    f=items[0][1]
    label(L,323,f[0],10,'b',teal)
    label(L,349,f[1],16.4,'b',navy,mx=D)
    para(L,383,f[2],D,11.5,18,'m',grey)
    for j,(_,f) in enumerate(items[1:4]):
        y=445+j*65
        line(L,y,R);label(L,y+18,f[0],14,'v',teal)
        label(L+42,y+18,f[1],12,'b',navy)
        label(L+165,y+19,f[2],11.3,'m',ink,mx=D-166)
    f=items[4][1]
    rect(L,656,D,106,mint);rect(L,656,3,106,teal);label(L+17,672,f[0],10.4,'b',teal)
    para(L+17,696,f[1],D-36,11.6,19,'b',navy)
def mainmap(y):
    for i,(letter,(title,desc)) in enumerate(groups.items()):
        yy=y+i*46;col=accent[letter]
        if i%2==0:rect(L,yy,D,46,'#F5F8F9')
        label(L+8,yy+13,letter,14,'v',col)
        label(L+34,yy+7,title,11.1,'b',navy)
        label(L+34,yy+24,desc,9.6,'m',grey,mx=D-83)
        label(R-9,yy+14,f'{6+i//2:02d}쪽',9,'b',col,'r');target(6+i//2,L,yy,D,45)
    return y+368
def graph(y):
    rect(L,y,D,161,ice);label(L+15,y+12,'낱말 수준과 글 수준에서 달라지는 상관',11.1,'b',navy)
    label(R-14,y+13,'395편   /   120,669명   [R4]',9.5,'b',grey,'r')
    for i,(s,r,col) in enumerate([('낱말 읽기와 철자',.82,teal),('읽기 이해와 작문',.44,blue)]):
        a=y+43+30*i
        label(L+15,a-2,s,10,'b',ink)
        rect(L+130,a,280,10,'#D9E5E9');rect(L+130,a,r*280,10,col)
        label(R-15,a-4,'r = '+str(r),11,'v',col,'r')
    label(L+130,y+88,'0',8,'v',grey);label(L+410,y+88,'1',8,'v',grey,'r')
    para(L+15,y+110,cor[1],D-30,9.6,15,'m',grey)
    return y+161
def skillpage(y,letters):
    h=(783-y-74)/8
    for letter in letters:
        col=accent[letter]
        rect(L,y,D,28,col)
        label(L+11,y+5,letter,12,'v',paper)
        label(L+34,y+5,groups[letter][0],11.4,'b',paper)
        label(R-11,y+6,'연습   /   관찰   /   새 과제',9,'b',paper,'r')
        y+=28
        for i,n in enumerate(getskills(letter)):
            if i%2:rect(L,y,D,h,'#F5F8F9')
            x=L+153
            right=L+141
            for dest in reversed(n['related']):
                ww=label(right,y+9,dest,8.2,'v',col,'r');target(6+list(groups).index(dest[0])//2,right-ww-2,y+4,ww+5,16);right-=ww+7
            label(right,y+8,'연결',7.7,'m',grey,'r')
            label(L+7,y+8,n['id'],10,'v',col)
            label(L+7,y+24,n['title'],10.7,'b',navy,mx=135)
            names=' '.join(n['sources'])
            pos=L+7
            for k in n['sources']:
                w=label(pos,y+43,k,8.5,'v',grey)
                ext(k,pos-1,y+38,w+2,17);pos+=w+7
            for j,(typ,txt) in enumerate([('연습',n['activity']),('관찰',n['observable']),('전이',n['transfer'])]):
                yy=y+h*.5-22+j*16
                label(x,yy+.3,typ,8.9,'b',col)
                label(x+28,yy,txt,9.7,'m',ink,mx=R-x-32)
            y+=h;line(L,y,R)
        y+=9
    return y
def sourcepage(y,keys):
    h=(784-y)/len(keys)
    for i,k in enumerate(keys):
        val=refs[k];col=teal if k[0] in 'FK' else blue
        if i%2==0:rect(L,y,D,h,'#F1F6F7')
        label(L+8,y+9,k,10.4,'v',col)
        label(L+43,y+7,val['label'],10.3,'b',navy,mx=D-92)
        label(R-9,y+9,'열기',8.6,'b',col,'r')
        label(L+43,y+26,val['scope'],9.3,'m',grey,mx=D-50)
        ext(k,L,y,D,h-2);y+=h
    return y
def techbar():
    line(L,738,R);label(L,749,'기술 문서 열기',9.5,'b',teal)
    for i,(key,what) in enumerate(tech.items()):
        x=L+98+(i%4)*105;y=748+i//4*19
        label(x,y,key,8.8,'v',teal); label(x+20,y,what,9.1,'b',ink)
        ext(key,x-2,y-3,94,18)
def item(tag,f,y,q,index):
    if tag=='*':
        label(L,y+2,f[0],13.3*q,'b',navy,mx=D);return y+23*q
    if tag=='+':
        x=L+144
        line(L,y,R)
        label(L+1,y+9,f[0],10.7*q,'b',teal)
        label(L+28,y+9,f[1],10.6*q,'b',navy,mx=111)
        return para(x,y+8,f[2],R-x-1,10.35*q,16.2*q,'m',ink)+5*q
    if tag=='!':
        title_width=D-33
        fs=min(14.5*q,14.5*q*title_width/width(f[1],'b',14.5*q))
        a=y+33+fs+12
        ht=a-y+len(wrap(f[2],D-34,10.5*q))*16.7*q+11
        rect(L,y,D,ht,ice);rect(L,y,3,ht,blue)
        label(L+16,y+11,f[0],9.5*q,'b',blue)
        label(L+16,y+32,f[1],fs,'b',navy,mx=title_width)
        para(L+16,a,f[2],D-34,10.5*q,16.7*q,'m',ink)
        return y+ht
    if tag=='=':
        h=35*q+len(wrap(f[1],D-31,10.6*q))*16.8*q+8*q
        rect(L,y,D,h,mint)
        label(L+14,y+10*q,f[0],10*q,'b',teal)
        para(L+14,y+30*q,f[1],D-31,10.6*q,16.8*q,'m',navy)
        return y+h
    if tag=='~':
        return para(L,y+1,f[0],D,9.35*q,14.4*q,'m',grey)
    if tag in ['%',':']:
        a,b={3:(98,76),11:(92,88),12:(98,80),14:(85,90),15:(106,90),16:(97,78),17:(93,90),18:(106,89)}[p]
        lefts=[L+8,L+a+6,R-b+5];ws=[a-13,D-a-b-14,b-11]
        if tag=='%':
            rect(L,y,D,24*q,navy)
            for x,s in zip(lefts,f):label(x,y+5.3*q,s,9.7*q,'b',paper)
            return y+24*q
        pars=[(x,s,w,z*q,ft,cl) for x,s,w,z,ft,cl in zip(lefts,f,ws,[10.05,10.25,9.5],['b','m','b'],[navy,ink,teal])]
        h=max(len(wrap(s,w,z,ft)) for x,s,w,z,ft,cl in pars)*15.8*q+14*q
        if index%2:rect(L,y,D,h,'#F2F6F7')
        for x,s,w,z,ft,cl in pars:para(x,y+7*q,s,w,z,15.8*q,ft,cl)
        line(L,y+h,R)
        return y+h
    if tag=='@':
        if f[0]=='correlation':return graph(y)
        if f[0]=='map':return mainmap(y)
    raise Exception((tag,f))
def drawitems(items,y,q,gap):
    prev=None
    for i,(tag,f) in enumerate(items):
        if i and tag!=':':
            y+=gap*({'*':1.2,'=':1.1,'+':.55,'~':.72}.get(tag,.8))
        y=item(tag,f,y,q,i);prev=tag
    return y
for p,(title,deck,items) in enumerate(pages,1):
    paint=True
    if p==1:cover(title,deck,items)
    else:
        start=chrome(title,deck)
        if p in [6,7,8,9]:skillpage(start,items[0][1][0])
        elif p>=19:sourcepage(start,items[0][1])
        else:
            paint=False
            end=727 if p==17 else 779
            def test(q,g):return drawitems(items,start,q,g)
            q=1.035
            while test(q,7)>end and q>.85:q-=.01
            gap=min(21,max(5,(end-test(q,0))/(test(q,1)-test(q,0))))
            paint=True;bottom=drawitems(items,start,q,gap)
            print('LAYOUT',p,'end',round(bottom,2),'factor',round(q,3),'gap',round(gap,1))
            if p==17:techbar()
            assert bottom<=end+3,(p,bottom,end)
    footer();c.showPage()
c.save()
bad=[s for s in allchars if ord(s) not in pm.getFont('m').face.charWidths]
print('missing glyphs',bad)
r=PdfReader(str(file))
assert len(r.pages)==21
txt=[pg.extract_text() for pg in r.pages]
assert all(t in txt[n] for n,(t,_,_) in enumerate(pages))
assert all(x['title'] in txt[5+i//8] for i,x in enumerate(nodes.values()))
urls={an.get_object().get('/A',{}).get('/URI','') for pg in r.pages for an in pg.get('/Annots',[])}-{''}
assert len(urls)==len(refs), (len(urls),len(refs))
print('verified titles and links',len(urls))
