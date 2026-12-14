"""Map the existing official notes to the supplied PDF in order, ignoring only whitespace and running headers."""
from pathlib import Path
import bisect
import json
import re
from pypdf import PdfReader

here = Path(__file__).resolve().parent
data = json.loads((here / 'official.json').read_text(encoding='utf8'))
pages = [page.extract_text() for page in PdfReader(here.parents[1] / data['file']).pages]
def compact(s):
    return re.sub(r'\s+', '', s)

body = ''
starts = []
for page in pages:
    starts.append(len(body))
    body += compact(''.join(page.splitlines()[2:]))

offset = 0
locations = {}
for key, group in data['groups'].items():
    spans = []
    for text in group['notes']:
        match = compact(text)
        offset = body.index(match, offset)
        start = bisect.bisect_right(starts, offset)
        offset += len(match)
        spans.append([start, bisect.bisect_right(starts, offset-1)])
    locations[key] = spans

assert sum(map(len, locations.values())) == 240
assert locations['9국02'][2][0] == 53
(here / 'note-pages.json').write_text(json.dumps(locations, ensure_ascii=False, indent=2)+'\n', encoding='utf8')

