from comp import *
from pypdf import PdfReader
from collections import Counter
old=json.loads(read('base-v3.json'))
n=json.loads((out/'literacy-map.json').read_text(encoding='utf8'))
assert all(x==n[k]for k,x in old.items() if k not in ('format_version','coverage','references'))
assert old['references']==n['references'][:len(old['references'])]
assert len(n['writing']['cases'])==21
assert all(len(g['stages'])==6 for g in n['writing']['cases'])
assert len(stds)==29 and len(steps)==126 and len(skills)==24
assert all(z['source']in steps and z['target']in steps for z in r)
assert len([1 for z in r if z['relation']=='revisit_if'])==21
assert len({x['id']for x in n['references']})==94
T,W=[PdfReader(out/f'writing-{h}.pdf')for h in ('teaching','workbook')]
t,w=[[re.sub(r'\s+','',p.extract_text())for p in x.pages]for x in (T,W)]
ss=lambda x:re.sub(r'\s+','',x)
assert len(t)==84 and len(w)==42
def audit(f):
    count=Counter()
    ids=[p.indirect_reference.idnum for p in f.pages]
    targets={}
    for num,pg in enumerate(f.pages,1):
        dest=[]
        for link in pg.get('/Annots',[]):
            a=link.get_object()
            if '/A' in a:
                assert a['/A']['/URI'].startswith('https://');count['source']+=1
            else:
                dst=a['/Dest'][0].idnum
                assert dst in ids
                dest.append(1+ids.index(dst));count['nav']+=1
            x0,y0,x1,y1=a['/Rect']
            assert 0<x0<x1<=596 and 0<y0<y1<=843
        targets[num]=set(dest)
    print(len(ids),count)
    return targets
tv=audit(T);wv=audit(W)
for i,g in enumerate(cases.values()):
    j=g['genre_case'];pp=g['guide_page'];q=g['workbook_page']
    assert ss(g['revision']) in t[pp-1] and ss(g['draft']) in t[pp-1]
    assert ss(g['task']) in w[q-1] and ss(g['task']) in t[pp-1]
    assert ss(g['revision']) not in w[q-1]+w[q]
    assert pp in tv[2] and pp+1 in tv[2] and q+1 in wv[q] and q in wv[q+1]
    assert ss(g['transfer']) in w[q]
    for step in g['stages']:
        pg=step['guide_page'];wp=q-1+(step['order']>3)
        assert ss(step['question']) in w[wp] and ss(step['question']) in t[pg-1]
        assert ss(step['feedback']) in t[pg-1] and ss(step['criterion']) in t[pg-1]
        assert ss(step['knowledge']) in t[pg-1] and ss(step['teacher_move']) in t[pg-1]
        assert all(ss(v) in w[wp] and ss(v) in t[pg-1]for v in step['actions'])
        assert (4+step['order'])in tv[pg]
for x in phases:
    for a in x['subskills']:
        assert a['example_guide_page'] in tv[x['guide_page']]
for a in stds:
    assert ss(a['teaching_example']) in t[75]+t[76]
s=''.join(t+w)+(out/'writing-guide.md').read_text(encoding='utf8')+str(d)
assert not any(p in s for p in ['NCSS','turn393','\ufffd','???:','lorem ipsum'])
print('Checked 21 pairs, 252 actions, 126 stage prompts and criteria, 24 skill links, 29 standards, 21 return links. Prior data retained.')
