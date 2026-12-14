from pathlib import Path
src=(Path(__file__).resolve().parent/'linkpdf.py').read_text(encoding='utf8')
exec(src[:src.index("def end():")])
def sheets():
    start('transfer-practice.pdf','읽어서 쓰고, 써서 이해하기 | 학생 활동지')
    for ca in cases:
        for u,(direction,val) in enumerate(ca['lessons'].items()):
            cl,bg=(teal,mint) if not u else (blue,pale)
            j=ca['id'];probe=val['probe'];title=ca['text_title']
            mark(j+'    '+ca['title']+'    /    '+directions[direction],u)
            assert val['sheet']==p
            rect(L,29,8,8,cl);label(L+16,27,'읽어서 쓰고, 써서 이해하기      /      '+j+'    '+ca['title'],9.65,'b',cl)
            label(R,26,f'학생 활동지      {p:02}',10.2,'b',grey,'r')
            line(L,47,R)
            label(L,62,title,20,'b',navy,mx=D-192)
            label(R,70,'날짜  __________     이름  ______________',10.4,'m',grey,'r')
            label(L,99,'01    '+('글에서 찾은 단서를 내 글에 써 보자.' if not u else '직접 바꿔 쓴 뒤 원문을 다시 읽어 보자.'),12.2,'b',cl)
            y=panel(124,'첫 글',ca['text'],cl,bg,46,11.45,17.65,10)+12
            y=txt(L,y,val['student'],D,11.25,17.1)+6
            y=txt(L,y,'시작할 때    '+val['starter'],D,10.3,16.2,'b',cl)+5
            n=int((400-y)//26)
            assert n>=3,(p,y)
            for i in range(n):line(L,400-26*i,R)
            c.setDash([2,3]);c.setLineWidth(.65);c.setStrokeColor(HexColor(grey));c.line(L,H-432,R,H-432);c.setDash([])
            rect(L+127,416,D-254,30,paper)
            label(W/2,424,'연습이 끝나면 위쪽을 뒤로 접으세요.',10.3,'b',grey,'c')
            label(L,460,'02    처음 보는 글로 혼자 해 보자.',13.2,'b',cl)
            label(R,462,'글로 쓰기' if not u else '가리키거나 말로 답해도 좋아요.',10.25,'b',cl,'r')
            y=panel(490,'새 글',probe['text'],cl,bg,46,11.65,17.95,10)+14
            y=txt(L,y,probe['task'],D,11.6,18.2,'b',navy)+4
            n=int((764-y)//28)
            assert n>=3,(p,y)
            for i in range(n):line(L,764-28*i,R)
            line(L,791,R)
            label(L,802,'한국어 문해력 로드맵     /     '+directions[direction],9.55,'m',grey)
            label(R,801,str(p).zfill(2),10.35,'v',navy,'r');c.showPage()
    assert p==42;finish()
sheets()
