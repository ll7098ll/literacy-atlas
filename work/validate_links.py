from linknotes import *
from pypdf import PdfReader
teacher=PdfReader(str(out/'reading-writing.pdf'))
student=PdfReader(str(out/'transfer-practice.pdf'))
assert len(teacher.pages)==65 and len(student.pages)==42
def shrink(t):return re.sub(r'\s+','', t)
tx=[shrink(p.extract_text()) for p in teacher.pages]
sx=[shrink(p.extract_text()) for p in student.pages]
def check(text,items):
    for s in items:
        assert shrink(s) in text,s
for c in cases:
    n=c['guide_page']-1
    check(tx[n],[c['text'],c['judgment'],c['sequence']['reason']])
    for a in c['pairs']:
        check(tx[c['contrast_page']-1],[a['contrast']['task'],a['contrast']['look_for'],a['related_practice']['legacy_id']])
        check(tx[n],[a['name'],a['condition'],a['shared_trace'],a['read']['action'],a['read']['criterion'],a['write']['action'],a['write']['criterion'],a['prompts']['RW'],a['prompts']['WR']])
    for q in c['lessons'].values():
        pr=q['probe']
        check(tx[n+1],[q['teacher'],q['student'],q['mechanism'],q['difficulty'],q['feedback'],pr['text'],pr['task'],pr['example'],pr['criterion']])
        check(sx[q['sheet']-1],[c['text'],q['student'],q['starter'],pr['text'],pr['task']])
        assert shrink(pr['example']) not in sx[q['sheet']-1]
    f=c['far']
    check(tx[48+int((n-6)/14)],[f['keep'],f['change'],f['task'],f['criterion']])
active={page.indirect_reference.idnum for page in teacher.pages}
destinations=set()
external=0
for page in teacher.pages:
    for annot in page.get('/Annots',[]):
        an=annot.get_object()
        if '/Dest' in an:
            num=an['/Dest'][0].idnum
            assert num in active;destinations.add(num)
        else:
            assert an['/A']['/URI'].startswith('https://'),an
            external+=1
print('checked 107 pages, all pairs and lessons, destinations and external links:',len(destinations),external)
assert len({t for r in cases for a in r['pairs'] for t in [a['read']['id'],a['write']['id']]})==126
assert len({t for r in cases for a in r['pairs'] for t in a['prompts'].values()})==126
assert len({q['probe']['text'] for r in cases for q in r['lessons'].values()})==42
assert len(doc['standards'])>=len(usedcodes) and set(a['source'] for a in doc['standards'])<=set(a['id'] for a in doc['references'])
assert json.loads((out/'reading-writing.json').read_text(encoding='utf8'))==doc
print('data ok')
