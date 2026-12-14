# 문해력 도감 교사판 편집과 검증

[README](../README.md) · [빌드 코드](../site/build.mjs) · [명령 목록](../package.json) · [배포와 복구](deployment.md)

**원고는 `site/curriculum/`, 화면은 `site/src/`에서 수정한다.** 빌드는 루트의 `index.html`을 덮어쓴다. 그 파일에 직접 고친 내용이 있다면 빌드 전에 해당 원고나 화면 파일로 옮긴다.

## 수정한 내용을 확인하는 순서

Node.js 22 이상과 npm을 준비하고 `package.json`이 있는 폴더에서 실행한다. 기본 검사와 미리보기에는 별도 패키지 설치가 필요 없다.

1. 아래 표에서 수정할 파일을 골라 UTF-8로 저장한다.
2. `npm test`로 HTML을 다시 만들고 원문·연결·검색 검사를 실행한다. 실패하면 첫 오류의 파일명과 기준 코드부터 살핀다.
3. `npm start`로 서버를 시작한 뒤 브라우저에서 [로컬 도감](http://127.0.0.1:4178/)을 연다. 서버는 기존 HTML과 교육과정 PDF만 제공한다. 실행 중 원고를 고쳤다면 다른 터미널에서 다시 `npm test`를 실행하고 브라우저를 새로 고친다.
4. 수정한 항목에서 세부 판단, 관련 기준, 문헌 링크를 직접 따라가 본다. 숫자가 유효해도 연결한 문장의 의미가 달라질 수 있다.

미리보기 서버는 Ctrl+C로 종료한다. HTML 생성만 할 때는 `npm run build`를 쓴다. **빌드가 중간에 실패하면 이전 HTML이 그대로 열릴 수 있다.** 화면을 보기 전 명령이 성공했는지 확인한다.

## 파일별 역할

| 편집 대상 | 파일과 역할 |
| --- | --- |
| 첫 화면과 공통 틀 | [teacher.html](../site/src/teacher.html)이 문서 뼈대다. [intro.js](../site/src/intro.js)와 `intro.css`가 검색 예시와 펼친 책을 구성한다. |
| 성취기준 | [standard-index.js](../site/src/standard-index.js)가 학교급·과목·영역을 분류하고 검색한다. [finder.js](../site/src/finder.js)와 `finder.css`가 선택 표와 결과를 표시한다. |
| 기능 해설과 비교 | [reader.js](../site/src/reader.js)와 `reader.css`가 주소 이동, 기준 비교, 해설, 연구 문헌, 통합 검색을 담당한다. |
| 읽기 예문 | [reading.js](../site/src/reading.js)와 `reading.css`가 글마다 다섯 가지 질문을 표시하고 다른 갈래의 글과 비교하는 화면을 만든다. |
| 아이콘 | [teacher-index.json](../site/curriculum/teacher-index.json)에 기능별 이름·아이콘이 있다. 기준별 SVG는 [lesson-marks.mjs](../기획도구/lesson-marks.mjs)가 만든다. |

빌드가 자료와 스타일, 스크립트를 HTML에 삽입하므로 별도 데이터 서버가 필요 없다. 새 JS·CSS 파일을 추가할 때는 [빌드 코드](../site/build.mjs) 끝의 결합 목록과 순서도 확인한다.

과거 시안과 `문해력-도감-교사판.html`, `문해력-도감-교사판.zip`은 이 빌드로 갱신되지 않는다. 이전 판의 `template.html`, `app.js`, `자료/`, `outputs/`, `work/`를 수정해도 현재 화면에는 반영되지 않는다. 오프라인 묶음의 현재 파일명은 `문해력-도감.zip`이다.

## 원고 편집

아래 파일은 모두 [site/curriculum](../site/curriculum/)에 있다.

### 성취기준 한 건의 구절과 판단 연결하기

1. [official.json](../site/curriculum/official.json)의 `standards`에서 코드와 `statement`를 찾는다. 구절은 띄어쓰기까지 이 원문과 맞춘다. 교사의 해석은 아래 편집 파일에 쓴다.
2. 시범 기준 13개는 [interpret-pilots.json](../site/curriculum/interpret-pilots.json)의 `parts`에 `[원문 구절, 기능 코드, 해석]` 순서로 저장한다. 나머지 244개는 `interpret-primary.psv`, `interpret-secondary.psv`, `interpret-elective.psv`에 한 줄씩 있다. 같은 코드를 두 곳에 등록할 수 없다.
3. PSV 한 줄은 `코드|표제어|해석 범위|기능/구절/해석|기능/구절/해석` 순서다. 구절을 두 개 이상 적고 구절별 해석은 8자 이상 쓴다. 구분자인 `|`와 `/`를 구절 필드 안에 쓰지 않는다. 기능을 지정하지 않는 구절은 기능 자리에 `-`를 쓴다. 기준 하나에 기능이 적어도 하나는 있어야 한다.
4. 같은 분류의 `judgment-*.txt`에서 구절과 같은 순서로 세부 판단 번호를 맞춘다. 번호는 각 기능의 `decisions`에서 **1부터** 센다. 여러 번호는 쉼표로 구분하고 개별 판단 연결을 보류하면 `0`을 쓴다.

예를 들어 [judgment-pilots.txt](../site/curriculum/judgment-pilots.txt)의 한 줄은 다음과 같다.

```text
6국02-01|4|1,3|6,8
```

첫 구절 ‘글의 구조를 고려하며’는 [teacher-d3.json](../site/curriculum/teacher-d3.json)의 D3 네 번째 판단 ‘관계의 방향과 범위 판단하기’로 연결된다. 두 번째 구절은 D3의 1번과 3번, 세 번째는 6번과 8번에 연결된다. `#6국02-01`에서 첫 구절을 눌러 해당 판단이 강조되는지 확인한다.

### 기능 해설과 읽기 예문 수정하기

- 기능 해설은 `teacher-abc.json`, `teacher-dhs.json`, `teacher-d3.json`, `teacher-efg.json`에 나뉜다. D3는 단독 파일에 있다. `decisions`를 삽입하거나 재정렬할 때는 기존 번호를 쓰는 **모든 기준의 `judgment-*.txt`와 읽기 예문의 `links`**를 함께 점검한다.
- [reading-types.json](../site/curriculum/reading-types.json)에 유형 이름과 검색 별칭이 있다. 예문은 [주장·보도](../site/curriculum/reading-media.json), [정보·실용](../site/curriculum/reading-information.json), [문학](../site/curriculum/reading-literature.json), [생활·디지털](../site/curriculum/reading-digital.json) 파일에서 편집한다. 예문 `id`는 영문 소문자만 허용하며 공유 주소에도 쓰인다. `genre`, `title`, `text`, 읽을 때 살필 점인 `focus`를 함께 쓴다. 비교 화면에서 처음 보여 줄 짝은 `reading.js`의 `compare` 함수에서 정한다.
- 예문 하나에 사실(`literal`), 추론(`inferential`), 감상(`appreciative`), 비판(`critical`), 창의(`creative`) 다섯 항목을 둔다. `evaluative`는 감상·비판·창의를 묶는 상위 분류로만 쓴다. 평가적 이해로 검색했을 때 한 기준에 여러 갈래의 판단이 연결되어도 한 번만 센다.
- 다섯 항목은 기능명(`name`), 행동(`action`), 질문(`question`), 사고구술(`voice`), 되묻기(`check`)를 각각 갖는다. 각 필드의 값은 150개 질문 전체에서 중복되지 않아야 한다. 질문에는 물음표를 넣는다.
- `links`에는 기능과 판단 번호(`D1.5`), `standards`에는 기준 코드(`4국02-04`), `refs`에는 문헌 번호(`P02`)를 배열로 담는다. 세 배열 모두 하나 이상의 값이 필요하다. 성취기준 검색의 읽기 유형은 각 질문의 `standards`에서 계산한다.
- [research.json](../site/curriculum/research.json)의 문헌 번호와 HTTPS 주소는 각각 고유해야 한다. 기능 코드(`codes`)는 공백으로 구분하고, 확인 범위(`level`), 연구 방법(`method`), 결과(`result`), 한계(`limit`)를 구분해 기록한다. 외부 주소가 실제로 열리는지는 별도로 확인한다.

### 교육과정 원문과 PDF 쪽수 대조하기

일반적인 해설 수정에는 이 단계가 필요 없다. 빌드는 루트의 `[별책5] 국어과 교육과정.pdf`와 `official.json`의 SHA-256 값을 대조한다. 불일치하면 파일의 판본과 손상 여부를 먼저 확인한다.

원문을 다시 추출해야 할 때는 기존 JSON을 비교용으로 보관한다. Python 3에서 `python -m pip install pypdf`로 추출 도구를 준비한 뒤 아래 명령을 순서대로 실행한다.

```sh
python -X utf8 site/curriculum/extract.py
python -X utf8 site/curriculum/note-pages.py
npm test
```

[extract.py](../site/curriculum/extract.py)는 교육부 고시 제2022-33호의 222쪽 PDF를 기준으로 `official.json`을 다시 쓴다. [note-pages.py](../site/curriculum/note-pages.py)는 공통 고려 사항 240문단을 대조해 `note-pages.json`에 PDF 시작·끝 쪽수를 쓴다. [note-focus.json](../site/curriculum/note-focus.json)은 도감에서 먼저 보여 줄 문단 번호를 1부터 세어 기록하는 별도 원고다. 예를 들어 `9국02-02`의 첫 표시 문단이 PDF 53쪽과 맞는지 살핀다.

## 검사 범위와 추가 점검

`npm test`는 빌드 후 [teacher.cjs](../site/tests/teacher.cjs)와 [standard-index.cjs](../site/tests/standard-index.cjs)를 실행한다. 원문 일치, 구절과 판단의 연결, 분류별 건수, 코드 변형 및 검색 결과를 확인한다. 예문 수나 문헌 수를 의도적으로 바꾸면 변경 전후 차이를 확인하고 테스트의 기대값과 화면 안내, README를 함께 갱신한다.

브라우저 검사는 기존 `index.html`을 열므로 먼저 `npm test`를 실행한다. 기본 브라우저는 Microsoft Edge다.

| 명령 | 준비 및 확인 범위 |
| --- | --- |
| `npm run test:browser` | Node.js용 Playwright로 탐색·비교·키보드·모바일 복귀와 해설 437개 화면을 검사한다. |
| `npm run test:reading` | 같은 환경에서 읽기 세부 기능 150개와 질문 전환, 갈래 비교, 기준과 문헌 연결을 검사한다. |
| `npm run test:standards` | Python용 Playwright와 Edge로 오프라인에서 36칸과 선택 과목 9개, 검색·복귀와 13개 화면 폭을 검사한다. |
| `npm run release` | `npm test` 후 Python 3으로 ZIP을 다시 만들고 임시 폴더에 풀어 두 파일의 내용이 일치하는지 확인한다. 브라우저 검사는 별도로 실행한다. |

Node.js용 Playwright는 `npm install --no-save --package-lock=false playwright`, Python용은 `python -m pip install playwright`로 준비할 수 있다. [Node.js 검사 도구](../site/tests/render.cjs)는 `PLAYWRIGHT_MODULE`로 모듈 경로, `BROWSER_BIN`으로 브라우저 실행 파일, `ATLAS_URL`로 검사 주소를 바꿀 수 있다. 로컬 파일을 검사할 때는 `ATLAS_URL`을 비워 둔다. Node.js 브라우저 검사는 `site/qa/`에 화면을 저장하며 Python 검사는 `npm run test:standards -- --screenshots`를 쓸 때만 저장한다.
