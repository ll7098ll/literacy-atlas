"""Rebuild the atlas source from the supplied edition of the Korean curriculum."""
import hashlib
import json
from pathlib import Path
import re
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
PDF = HERE.parents[1] / "[별책5] 국어과 교육과정.pdf"
# PDF page numbers, including six pages of front matter.
common = (11, [13, 14, 15, 16, 17, 18], 65, 69)
courses = [
    ("2국", "초등 1~2학년", "공통 교육과정", [5,5,4,3,4,2], *common),
    ("4국", "초등 3~4학년", "공통 교육과정", [6,6,5,5,5,3], *common),
    ("6국", "초등 5~6학년", "공통 교육과정", [7,5,6,6,6,4], *common),
    ("9국", "중학교", "공통 교육과정", [11,8,9,8,9,6], *common),
    ("10공국1-", "공통국어 1", "공통 과목", [2,2,2,3,3,2], 81, [82,83,83,84,84,85], 104, 108),
    ("10공국2-", "공통국어 2", "공통 과목", [3,3,3,2,2,2], 81, [93,93,94,94,95,95], 104, 108),
    ("12화언", "화법과 언어", "일반 선택", [15], 117, [118], 122, 125),
    ("12독작", "독서와 작문", "일반 선택", [15], 129, [130], 134, 138),
    ("12문학", "문학", "일반 선택", [12], 141, [142], 146, 149),
    ("12주탐", "주제 탐구 독서", "진로 선택", [7], 155, [156], 159, 162),
    ("12문영", "문학과 영상", "진로 선택", [10], 166, [167], 171, 174),
    ("12직의", "직무 의사소통", "진로 선택", [10], 177, [178], 181, 184),
    ("12독토", "독서 토론과 글쓰기", "융합 선택", [7], 189, [190], 193, 197),
    ("12매의", "매체 의사소통", "융합 선택", [7], 200, [201], 205, 208),
    ("12언탐", "언어생활 탐구", "융합 선택", [7], 212, [213], 216, 219)
]
areas = ["듣기·말하기", "읽기", "쓰기", "문법", "문학", "매체"]


def clean(text):
    # Spaces before a hard line break are significant in this PDF. A line
    # without a trailing space ends in the middle of a word.
    return re.sub(r"[ \t]+", " ", text.replace("\n", "")).strip()


def extract(pages):
    assert len(pages) == 222
    assert "교육부 고시 제2022-33호" in pages[0]
    data = dict(file=PDF.name, sha256=hashlib.sha256(PDF.read_bytes()).hexdigest(),
                areas=areas, courses=[], groups={}, standards=[])
    body = ""
    starts = {}
    for n, page in enumerate(pages, start=1):
        if n < 19 or not page.strip():
            continue
        starts[n] = len(body)
        body += "\n".join(page.split("\n")[2:]) + "\n"

    def page_at(position):
        return max(n for n, begin in starts.items() if begin <= position)

    # Only boxed entries count. References in prose (including social studies)
    # and the individual explanations below each table do not define standards.
    blocks = list(re.finditer(r"^\[(\d[^\]\n]*)\] *(.*?)(?=\n\[|\n\(가\) 성취기준 해설)", body, re.M | re.S))
    expected = [f"{prefix}{i:02}-{j:02}" for prefix, _, _, counts, *_ in courses
                for i, count in enumerate(counts, 1) for j in range(1, count + 1)]
    assert [b[1] for b in blocks] == expected and len(set(expected)) == 257
    assert set(re.findall(r"\[(\d[^\]\n ]+?-\d\d)\]", "".join(pages))) == set(expected) | {"6사12-02"}
    offset = 0
    for prefix, grade, track, counts, goals, structure, teach, assess in courses:
        for n, needle in [(goals, "1. 성격 및 목표"), (teach, "가. 교수⋅학습"), (assess, "나. 평가")]:
            assert needle in pages[n-1], (grade, n)
        data["courses"].append(dict(prefix=prefix, grade=grade, track=track, counts=counts,
                                    goals=goals, teaching=teach, assessment=assess))
        for i, count in enumerate(counts):
            subset = blocks[offset:offset + count]
            offset += count
            key = subset[0][1].rsplit("-", 1)[0]
            domain = areas[i] if len(counts) == 6 else track
            if len(counts) == 6:
                assert domain.replace("·","⋅") in pages[structure[i]-1]
            else:
                assert "가. 내용 체계" in pages[structure[i]-1]
            begin = subset[-1].end()
            end = re.search(r"^(?:\([1-6]\) |\[초등학교|\[중학교|\[공통국어2\]|3\. 교수⋅학습 및 평가)", body[begin:], re.M)
            section = body[begin:begin + end.start()]
            explanations, advice = section.split("(나) 성취기준 적용 시 고려 사항")
            decoded = {}
            for m in re.finditer(r"^• *\[([^\]]+)\] *(.*?)(?=\n•|\Z)", explanations, re.S | re.M):
                assert m[1] in [b[1] for b in subset] and m[1] not in decoded
                decoded[m[1]] = dict(explanation=clean(m[2]), explanationPage=page_at(begin + m.start()))
                assert decoded[m[1]]["explanation"].endswith("."), m[1]
            assert decoded
            notes = [clean(p) for p in re.split("^• *", advice, flags=re.M) if p.strip()]
            assert notes and all(p.endswith(".") for p in notes), (key, [p[-45:] for p in notes])
            data["groups"][key] = dict(structure=structure[i], notes=notes,
                                       advicePage=page_at(begin + len(explanations)))
            for b in subset:
                code, statement = b[1], clean(b[2])
                assert statement.endswith("다.") and len(statement) < 160, (code, statement)
                n = page_at(b.start())
                assert int(pages[n - 1].splitlines()[1]) == n - 6
                data["standards"].append(dict(code=code, grade=grade, domain=domain, groupKey=key,
                                             statement=statement, page=n, **decoded.get(code, {})))
    return data


if __name__ == "__main__":
    result = extract([p.extract_text() for p in PdfReader(PDF).pages])
    (HERE / "official.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("성취기준", len(result["standards"]), "개별 해설", sum("explanation" in r for r in result["standards"]),
          "적용 시 고려 사항", len(result["groups"]), "묶음")
