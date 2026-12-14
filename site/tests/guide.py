"""Cross-check the distributed teacher PDF against the built-in activities."""
from pathlib import Path
import json
import re
import unicodedata
from pypdf import PdfReader

root = Path(__file__).resolve().parents[2]
html = (root / "index.html").read_text(encoding="utf-8")
atlas = json.loads(html.split("window.ATLAS=", 1)[1].split(";\n", 1)[0])
records = atlas["curriculum"]["standards"]
guide = PdfReader(root / atlas["books"]["activities"][0])


def normalize(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


assert len(guide.pages) == atlas["curriculum"]["guidePage"]
page_text = [normalize(p.extract_text()) for p in guide.pages]
destinations = guide.named_destinations
contents = {}
failures = []
matches = 0
for row in records:
    n = row["guidePage"]
    contents.setdefault(row["grade"], n)
    for field in ["code", "title", "statement", "material", "prompt", "check"]:
        if normalize(row[field]) not in page_text[n-1]:
            failures.append((row["code"], field, n))
    assert f'별책5본문{row["page"]-6}쪽' in page_text[n-1]
    # Validate the code/name pairs in this standard's card, including their order.
    pairs = [m["skill"] + normalize(m["name"]) for m in row["thinking"] if "goal" not in m]
    assert 2 <= len(pairs) <= 3
    anchor = normalize(row["statement"]) + "사고기능" + "".join(pairs) + "활동자료"
    if anchor not in page_text[n-1]:
        failures.append((row["code"], "thinking", n))
    matches += len(pairs)
assert not failures, (len(failures), failures[:15])
for i, page in enumerate(guide.pages):
    expected = [n-1 for n in contents.values()] if i == 0 else [0]
    actual = [guide.get_destination_page_number(destinations[a.get_object()["/Dest"]]) for a in page["/Annots"]]
    assert actual == expected, (i+1, actual, expected)
print(len(records), "개 기준과 활동 전문 및 사고 기능 연결", matches, "건 대조 완료 · 차례",len(contents),"개 및 복귀 링크",len(guide.pages)-1,"개 확인")
