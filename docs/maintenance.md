# 문해력 도감 교사판 편집과 검증

[README](../README.md) · [빌드 코드](../site/build.mjs) · [명령 목록](../package.json) · [배포와 복구](deployment.md)

**원고는 `site/curriculum/`, 화면은 `site/src/`에서 수정한다.** 빌드는 루트의 `index.html`을 덮어쓴다. 그 파일에 직접 고친 내용이 있다면 빌드 전에 해당 원고나 화면 파일로 옮긴다.

[조사 결과](서술-검토와-오류수정-조사계획.md)와 [조사대장](../outputs/20261218-74364c5/서술-조사대장.xlsx)에는 검토 기준판과 수정 결과를 구분해 기록했다. [읽기 활동별 판정](읽기-활동-연결-검토기록.md)과 [기준별 근거·수업 예시·문헌](성취기준-수업예시-문헌-검토기록.md)은 원고를 수정할 때 이전 판단을 확인하는 자료다.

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
| 연결 지도 | [connection-data.js](../site/src/connection-data.js)가 도감의 성취기준과 사고 기능에서 지도 자료를 구성한다. [connection-map.js](../site/src/connection-map.js), `connection-map.html`, `connection-map.css`가 지도와 학교급별 비교 화면을 만든다. |
| 읽기 예문 | [reading.js](../site/src/reading.js)와 `reading.css`가 글마다 다섯 가지 질문을 표시하고 다른 갈래의 글과 비교하는 화면을 만든다. |
| 아이콘 | [teacher-index.json](../site/curriculum/teacher-index.json)에 기능별 이름·아이콘이 있다. 기준별 SVG는 [lesson-marks.mjs](../기획도구/lesson-marks.mjs)가 만든다. |

빌드가 자료와 스타일, 스크립트를 HTML에 삽입하므로 별도 데이터 서버가 필요 없다. 새 JS·CSS 파일을 추가할 때는 [빌드 코드](../site/build.mjs) 끝의 결합 목록과 순서도 확인한다.

과거 시안과 `문해력-도감-교사판.html`, `문해력-도감-교사판.zip`은 이 빌드로 갱신되지 않는다. 이전 판의 `template.html`, `app.js`, `자료/`, `outputs/`, `work/`를 수정해도 현재 화면에는 반영되지 않는다. 오프라인 묶음의 현재 파일명은 `문해력-도감.zip`이다.

## 원고 편집

편집 원고의 기본 경로는 [site/curriculum](../site/curriculum/)이다. 화면 코드는 `site/src/`, 검토표는 `docs/`에 있다.

### 성취기준 한 편의 교사용 해설 고치기

1. [집필 계획](../16-성취기준-해설-집필계획.md)과 [코드별 점검 질문](../16-부록-성취기준별-집필점검표.md)에서 해당 기준의 조건을 확인한다. 교육과정 원문과 개별 해설, 적용 시 고려 사항은 그대로 두고 도감의 설명만 편집한다.
2. [시범 12편](../site/curriculum/guide-pilots.psv)부터 코드를 찾는다. 나머지는 [초등 82편](../site/curriculum/guide-primary.psv), [중학교·공통국어 77편](../site/curriculum/guide-secondary.psv), [선택 과목 86편](../site/curriculum/guide-elective.psv)에 있다. 아래 구절 풀이의 시범 13편과 선정 기준이 다르다.
3. 한 줄에 `코드|성취기준의 의미|관련 지식|사고 과정과 기능|어떻게 가르칠까|도달한 모습과 확인 근거` 순으로 쓴다. 단락 안에 줄바꿈이나 `|`를 넣지 않는다. 다섯 단락은 각각 30자 이상으로 쓰고 마침표로 끝낸다. 같은 문단을 돌려 쓰거나 기존 구절 풀이를 그대로 옮기면 검사를 통과하지 못한다.
4. [수업 설계 검토 사례](성취기준-해설-수업설계-검토.md)를 참고해 지도 장면의 자료만으로 도달 예시처럼 답할 수 있는지 직접 풀어 본다. 도달 예시에만 등장한 수치, 전제, 인물 관계가 있다면 자료를 보완하거나 결론의 범위를 좁힌다. 자료를 보고도 다르게 답할 수 있는 반응을 하나 예상하고 다음 발문이 그 차이를 드러내는지 확인한다. 예시 도구나 절차를 필수 조건으로 삼지 않는다. 학생이 직접 판단한 대목과 교사가 제공한 도움은 기존 관찰·유의점과도 대조한다.
5. [성취수준 자료와 쪽수](../site/curriculum/guide-sources.json)는 국가교육과정정보센터의 자료 6종과 코드별 표의 시작 쪽을 연결한다. 표가 이어지면 다음 쪽도 읽는다. 교육과정과 성취수준 PDF는 쪽수가 다르다. 자료를 교체할 때는 본문까지 대조하고 [중학교 국어 자료 35쪽](https://www.ncic.re.kr/bbs/download.do?articleIdx=773&fileName=1725497824295.pdf#page=35)의 표기 차이에 대한 안내도 재확인한다.
6. `npm test` 후 `npm run test:browser`로 다섯 단락과 링크가 각 기준 화면에 표시되는지 확인한다. 수정한 문장을 통합 검색으로 찾고, 기준 비교에서 두 기준의 의미와 도달 모습이 구분되는지도 본다.

### 성취기준 한 건의 구절과 판단 연결하기

1. [official.json](../site/curriculum/official.json)의 `standards`에서 코드와 `statement`를 찾는다. 구절은 띄어쓰기까지 이 원문과 맞춘다. 교사의 해석은 아래 편집 파일에 쓴다.
2. 시범 기준 13개는 [interpret-pilots.json](../site/curriculum/interpret-pilots.json)의 `parts`에 `[원문 구절, 기능 코드, 해석]` 순서로 저장한다. 나머지 244개는 `interpret-primary.psv`, `interpret-secondary.psv`, `interpret-elective.psv`에 한 줄씩 있다. 같은 코드를 두 곳에 등록할 수 없다.
3. PSV 한 줄은 `코드|표제어|해석 범위|기능/구절/해석|기능/구절/해석` 순서다. 구절을 원문 순서대로 두 개 이상 적고 구절별 해석은 8자 이상 쓴다. 구분자인 `|`와 `/`를 구절 필드 안에 쓰지 않는다. 기능을 지정하지 않는 구절은 기능 자리에 `-`를 쓴다. 듣기와 말하기에 대한 흥미를 다루는 `2국01-05`는 두 구절 모두 태도와 그 맥락을 풀이한다.
4. 같은 분류의 `judgment-*.txt`에서 구절과 같은 순서로 세부 판단 번호를 맞춘다. 번호는 각 기능의 `decisions`에서 **1부터** 센다. 여러 번호는 쉼표로 구분한다. 특정 판단을 지정하지 않으면 `0`을 쓴다. 수업 상황에서만 가능한 적용 예는 `~3,4`처럼 앞에 물결표를 붙인다. 이 표시는 기준과 기능 양쪽에서 보인다.
5. 같은 분류의 [review-pilots.psv](../site/curriculum/review-pilots.psv) 또는 `review-primary.psv`, `review-secondary.psv`, `review-elective.psv`에 `코드|학생의 반응에서 확인할 점|해석할 때 유의할 점`을 기록한다. 교사가 관찰할 수 있는 구체적 발화나 행동을 들고, 어떤 반응만으로는 판단하기 어려운지 적는다. 두 설명은 서로 달라야 하며 각 열은 기준마다 15자 이상으로 중복 없이 쓴다. 공식 해설과 공통 고려 사항은 별도 데이터로 유지한다.

예를 들어 [judgment-pilots.txt](../site/curriculum/judgment-pilots.txt)의 한 줄은 다음과 같다.

```text
6국02-01|4|1,3|6,8
```

첫 구절 ‘글의 구조를 고려하며’는 [teacher-d3.json](../site/curriculum/teacher-d3.json)의 D3 네 번째 판단 ‘관계의 방향과 범위 판단하기’로 연결된다. 두 번째 구절은 D3의 1번과 3번, 세 번째는 6번과 8번에 연결된다. `#6국02-01`에서 첫 구절을 눌러 해당 판단이 강조되는지 확인한다.

성취기준 257개의 구절 623개 중 599개에 판단 번호를 붙였다. 한 구절에 여러 판단이 연결될 수 있어 연결은 모두 990건이다. 번호가 없는 24개 구절은 기능 코드 유무에 따라 화면 표시가 달라진다.

| 기능과 판단 번호 | 화면에서 확인할 예 | 구절 수 | 판단 연결 수 |
| --- | --- | ---: | ---: |
| 기능과 번호를 함께 지정 | `6국02-01` 첫 구절에서 D3의 4번으로 이동 | 589 | 975 |
| 번호 묶음 앞에 `~` 표시 | `6국02-05`의 두 구절에 ‘적용 예’ 표시 | 10 | 15 |
| 기능을 지정하고 번호는 `0` | `2국06-01` 첫 구절에 ‘관련 기능’과 S4 표시 | 1 | 0 |
| 기능 없이 번호는 `0` | `2국01-05`의 두 구절에 ‘구절 해석만’ 표시 | 23 | 0 |

### 연결 지도에서 확인하기

전체 지도(`#map`)에서는 한 성취기준의 여러 구절에 같은 기능이 나와도 한 쌍으로 센다. 기본 설정에서 성취기준과 기능 사이에는 540쌍, 기능 사이에는 74쌍의 연결이 있다. `#map/all/6국01-04`에서 선을 눌러 근거 구절을 확인하고, `#map/D3.5`에서 같은 세부 판단을 쓰는 다른 기준을 확인한다.

학교급별 심화 예시(`#map/flow/D2`)에서는 초·중·고 대표 기준을 바꿔 가며 강조한 원문과 **세부 판단 비교**가 함께 바뀌는지 확인한다. 대표 기준은 수업에서 비교할 사례로 고른다. 해당 기능을 연결한 기준이 없는 학교급은 비워 둔다.

[학교급별 대표 사례](../site/curriculum/connection-examples.json)는 기능마다 초·중·고 순으로 기준 코드, 짧은 제목, 필요한 경우 구절 풀이를 담는다. 해당 학교급에 연결된 기준이 없으면 `null`로 둔다. [지도 좌표](../site/src/connection-layout.json)는 기능과 기준의 코드로 찾는다. `functions`는 기능만 보는 지도의 위치이고, `points`는 전체 지도를 넓은 화면과 좁은 화면에 배치하기 위한 두 쌍의 상대 좌표다. 코드를 바꾸면 두 파일에서도 확인한다.

### 검토표와 대조하기

두 검토표는 작성 시점의 데이터를 각각 담은 HTML이다. 저장소를 내려받아 `docs/`에서 열면 기준별 도감과 PDF 링크도 따라갈 수 있다. `npm test`로 도감을 만든 다음 **`node site/tests/teacher.cjs --review`**를 실행하면 본문과 검토표에 실린 판단, 구절별 연결, 읽기 활동, 학교급별 예시를 대조한다. 검토표는 자동으로 갱신되지 않는다. 새 판을 발행할 때는 이전 검토 의견과 이번에 추가한 연결의 날짜가 구분되는지도 확인한다.

- [성취기준별 사고 기능 검토표](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html)에서 **12월 16·18일 연결 추가**를 선택하면 8개 기준의 8개 구절에서 새로 연결한 판단 9건을 볼 수 있다. [변경 내역](project-history.md)과 구절별 번호를 대조한다. ‘교체·추가·정리·유지’는 12월 14일에 기준마다 중복을 뺀 기능과 판단 조합을 검토한 기록이다.
- [갈래별 사고 기능과 성취기준 점검표](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-갈래별-사고기능-점검.html)에서 ‘미지정 구절 포함’을 선택하면 판단 번호를 붙이지 않은 21개 기준의 24구절을 찾을 수 있다. 본문과 수업 예시는 12월 18일 판이다. ‘우선 항목 반영’과 ‘추가 반영’ 등은 12월 14일의 분류를 따르며 보완한 의견은 해당 날짜로 표시한다.

### 학교급별 수업 예시와 후속 질문 수정하기

학교급 키는 초등학교 `primary`, 중학교 `middle`, 고등학교 `high`다. 첫 화면의 책은 `#home?sample=high`, 기능 해설은 `#G1/voice?school=high`처럼 주소로 선택할 수 있다. 첫 화면 책에 나오는 세 질문은 [intro.js](../site/src/intro.js)의 `samples`에서 따로 편집한다.

[school-examples.json](../site/curriculum/school-examples.json)은 기능 36개마다 초·중·고 예시를 하나씩 담는다. 108개 예시에 아래 여섯 항목을 모두 쓴다.

| 화면 | 원고에서 확인할 항목 |
| --- | --- |
| 핵심 판단 | `focus`는 **이번에 볼 행동**, `question`은 수업 질문, `check`는 **답에서 살필 점**이다. 관찰할 행동과 그 행동을 판단할 근거를 구별한다. |
| 사고구술 | `voice`는 같은 자료로 판단하는 과정을 교사가 일인칭으로 보여 주는 말이다. |
| 형성과 적용 | `hint`는 지금 막힌 곳에 건넬 질문이다. `retry`는 **도움 없이 다시 확인**에서 교사가 제시할 새 과제와 관찰 근거를 함께 담는다. |

관련 기준이 있는 96개는 `code`에 해당 학교급과 기능에 맞는 기준 하나를 기록한다. 서로 다른 코드는 85개다. 일반 연결 93개와 수업 적용 예 3개(C4 고등·H4 초등·S1 초등)를 구분한다. 해당 학교급에 그 기능을 연결한 기준이 없는 교사 응용 예시 12개는 `code`를 생략한다.

별도 자료가 필요한 18개에만 `material`을 둔다. `text`에는 학생이 직접 읽을 자료를 문자열로 담고, `stage`에는 다음 두 값 중 하나를 쓴다. 교사용 판별 근거는 `check`에 둔다.

| `material.stage` | 제시 시점 | 해당 기능과 학교급 |
| --- | --- | --- |
| `initial` | 첫 질문과 함께 제시하는 16개 | 초등 E2·E4·F2, 중학교 B4·E4·F2·F4·H2·H3, 고등학교 D2·D3·E2·E3·E4·F2·F4 |
| `afterChoice` | 학생의 선택과 이유를 들은 뒤 **선택 뒤 자료 보기**로 여는 2개 | 초등 F1, 중학교 G3 |

[reader.js](../site/src/reader.js)에서 학교급별 예시와 성취기준 상세의 수업 질문을 함께 대조한다. 통합 검색에 문구를 추가할 때는 결과가 가리키는 학교급과 탭도 확인한다. `focus`와 `material.text`는 **핵심 판단**, `retry`는 **형성과 적용**으로 연결한다. 선택 뒤 자료는 검색하거나 학교급·탭을 바꿔 들어와도 기본으로 닫혀 있어야 한다.

원고를 고치면 [갈래별 점검표](성취기준-갈래별-사고기능-점검.html)의 내장 데이터와 학교급별 표시도 갱신한다. 예를 들어 F2 중학교 자료는 `sk.F2.ex.middle.material`에 있다. `npm test`로 도감을 다시 만든 뒤 `node site/tests/teacher.cjs --review`로 점검표의 예시 108개를 도감과 대조한다.

#### 읽기 예문의 후속 질문과 구별하기

후속 발문은 네 갈래 원고의 `lessons`에서 편집한다. 예문 전체의 `focus`는 글을 읽을 때의 안내다. `lessons[학교급].focus`에는 이번 답에서 확인할 행동을 쓴다. `lessons[학교급].check`는 교사용 관찰점이고 기본 활동의 `check`는 학생에게 다시 묻는 말이다.

| 항목 | 사용 범위와 확인 방법 |
| --- | --- |
| `focus` | 90개 모두에 둔다. 초점·후속 질문·관찰점은 각각 90개가 서로 구별되어야 한다. |
| `setup` | 수업 조건이 있는 8개에만 둔다. 두 단계 공개 3개와 자료 2개 외에 설명서 중학교, 단체 대화 중학교, 서평 고등학교가 해당한다. |
| `reveal` | 통계표 초등은 `table`, 물방울 초등은 `firstParagraph`, 줄을 선 장면 고등은 `beforeLastSentence`를 `range`에 둔다. 문단은 줄바꿈으로 나눈다. 대화 장면의 마지막 한 문장은 별도 줄에 둔다. 첫 질문은 `lesson.question`, 다음 질문은 `lesson.reveal.question`이다. |
| `material` | 과학 설명문 고등은 세 장면, 시조 고등은 세 장을 각각 `lines` 세 항목으로 쓴다. 두 자료 모두 `title`이 필요하고, 인용 작품에는 `source`와 `url`도 둔다. |

처음 읽기는 기존 주소에 학교급과 `&first=1`을 붙인다. 예를 들어 `#reading/inferential/chart?school=primary&first=1`이다. 새로 열고 뒤로 갔다 돌아오거나 출력할 때 제목과 해설이 먼저 드러나지 않는지 확인한다. 검색과 학교급 선택은 `reader.js`의 `exampleFields`, 일반 카드와 갈래 비교는 `reading.js`의 `lessonContent`를 공유한다. 갈래별 점검표를 갱신할 때는 내장 자료 `pp`와 화면의 표시·검색도 대조한다.

- 읽기 예문의 `lessons`에 학교급마다 `question`, `check`, 읽기 방식 `key`, 기준 `code`를 기록한다. 기준은 해당 학교급에 속하고 그 예문의 `[key].standards`에도 있어야 한다. 검사에서는 학교급, 갈래 묶음, 읽기 방식의 60가지 조합에 빠진 예가 없는지 확인한다.
- 기능별 예시 108개와 읽기 후속 질문 90개의 `question`에는 물음표가 있어야 하며 두 자료를 통틀어 같은 질문을 반복할 수 없다. 학교급별 기능 예시의 `check`, `voice`, `hint`도 각 필드에서 중복을 피하고 `hint`에는 물음표를 넣는다.
- 예를 들어 `#reading/critical/survey?school=middle`에서 중학교의 질문이 ‘현재 질문과 같은 방식’으로 나타나는지 확인한다. 이 예문의 `lessons.middle`은 `critical`과 `9국02-05`를 가리킨다. 학교급을 바꾸면 해당 발문을 우선 표시하며, 예문마다 다섯 방식의 기본 질문은 계속 볼 수 있다.

### 세부 판단과 학생 수행 비교 수정하기

기능 해설은 [A·B·C](../site/curriculum/teacher-abc.json), [D1·D2·D4·H·S](../site/curriculum/teacher-dhs.json), [D3](../site/curriculum/teacher-d3.json), [E·F·G](../site/curriculum/teacher-efg.json)에 나뉜다. `decisions` 배열의 첫 항목이 그 기능의 1번 판단이다. 기존 215개 판단의 번호와 뜻을 유지하고 새 판단은 해당 기능의 맨 뒤에 붙인다. 설명을 고친 뒤에는 같은 번호를 쓰는 `judgment-*.txt`, 읽기 활동의 `links`, 학생 수행 비교의 `targets`가 여전히 같은 판단을 가리키는지 확인한다.

읽기 이해 D1~D4를 제외한 32개 기능의 원고에 `practice`를 한 묶음씩 둔다. 23묶음은 판단 하나에, 9묶음은 판단 두 개에 연결한다. 사례와 세부 판단 사이를 오가는 링크 한 쌍을 한 건으로 세면 총 41건이다. 성취기준 구절과 판단 사이의 990건은 따로 집계한다. 학교급별 수업 예시 108묶음은 `school-examples.json`에서, 읽기 활동 150개의 학생 답 300개는 각 활동의 `evidence`에서 편집한다.

| `practice` 항목 | 작성하고 확인할 내용 |
| --- | --- |
| `targets` | 해당 기능에서 이 사례로 확인할 판단 번호를 중복 없이 정수 배열로 적는다. S3.10은 `[10]`, F2.7과 F2.8을 함께 살피는 등산화 광고는 `[7, 8]`로 쓴다. |
| `title`, `situation`, `question` | 장면 제목, 두 수행에 공통으로 주는 상황과 자료, 학생에게 건넬 질문을 적는다. 질문에 물음표를 넣는다. |
| `partial`, `answer`, `distinction` | 두 학생의 말·행동·결과물을 각각 적는다. 두 수행의 공통점과 차이, 아직 판단하기 어려운 점을 교사에게 설명한다. B4처럼 두 기록에 다른 오류가 있을 수도 있고, H4처럼 같은 결론에 이르기까지 받은 도움이 다를 수도 있다. |
| `followUp`, `voice`, `check` | 첫 수행에 이어 물을 질문 하나를 물음표로 끝낸다. 교사가 단서를 고르고 판단하는 과정을 일인칭으로 쓴다. 마지막에는 조건을 바꾸고 도움 없이 할 수 있는지 확인할 행동을 적는다. |

읽기 활동에서 `check`는 학생에게 다시 물을 말이다. 학생 수행 비교에서 그 역할은 `followUp`이 맡는다. `practice.check`는 **다른 상황에서 확인하기**에 표시된다. [집필 지침](reading-editorial-guide.md)에서 두 반응에 따른 발문 예시를 대조한다.

기본 검사는 32개 사례의 기능과 판단 번호, 수행 64개의 중복, 각 항목의 누락을 확인한다. 화면에서 `학생 수행 비교`를 검색하면 32개가 나오는지, 제목이나 학생의 반응 일부로도 원하는 사례를 찾을 수 있는지 확인한다.

[자모와 소리](https://ll7098ll.github.io/literacy-atlas/#B1/practice?school=primary)에서 [B1.2](https://ll7098ll.github.io/literacy-atlas/#B1/j2?school=primary)와 [B1.3](https://ll7098ll.github.io/literacy-atlas/#B1/j3?school=primary)을 각각 열고 같은 사례로 돌아와 본다. 왕복 후에도 `#B1/practice?school=primary`처럼 초등학교 선택이 유지되어야 한다. 키보드로 사례를 접고 펼쳐 보고, 너비 320px에서도 두 번째 판단 링크까지 보이는지 살핀다.

### 읽기 예문 수정하기

- [reading-types.json](../site/curriculum/reading-types.json)에 유형 이름과 검색 별칭이 있다. 예문은 [주장·보도](../site/curriculum/reading-media.json), [정보·실용](../site/curriculum/reading-information.json), [문학](../site/curriculum/reading-literature.json), [생활·디지털](../site/curriculum/reading-digital.json) 파일에서 편집한다. 예문 `id`는 영문 소문자만 허용하며 공유 주소에도 쓰인다. `genre`, `title`, `text`, 읽을 때 살필 점인 `focus`를 함께 쓴다. 비교 화면에서 처음 보여 줄 짝은 `reading.js`의 `compare` 함수에서 정한다.
- 예문 하나에 사실(`literal`), 추론(`inferential`), 감상(`appreciative`), 비판(`critical`), 창의(`creative`) 다섯 항목을 둔다. `evaluative`는 감상·비판·창의를 묶는 상위 분류로만 쓴다. 평가적 이해로 검색했을 때 한 기준에 여러 갈래의 판단이 연결되어도 한 번만 센다.
- [reading-focus.json](../site/curriculum/reading-focus.json)에서 읽기 방식별로 여섯 가지 사고 초점을 관리한다. `name`은 좁혀 보기 목록에, `prompt`는 ‘다른 갈래에서도 묻기’에 표시된다. 각 초점의 `facets`에는 세부 초점 이름, 판단을 구별하는 발문 `cue`, 예문 ID 목록 `passages`를 기록한다. 새 예문 ID는 읽기 방식마다 정확히 한 세부 초점에 넣는다. 빌드가 초점별 예문 목록을 만들고 중복과 누락을 검사한다.
- [사고 기능과 읽기 발문 집필 지침](reading-editorial-guide.md)을 참고한다. 모든 기본 활동에 `evidence`를 둔다. `partial`, `answer`, `distinction`에는 각각 더 들어 볼 답, 판단이 드러난 답, 두 답에서 구별해 들을 점을 쓴다. 활동의 `check`에는 첫 답에서 아직 드러나지 않은 판단을 확인할 질문을 쓴다. 활동과 연결된 모든 기준을 하나씩 점검한다. 모든 활동의 `alignment`에 `standards`의 코드 순서대로 기준별 근거를 쓴다. 학생의 첫 답으로 확인할 수 있는 점과 후속 질문이나 실제 수행이 필요한 점을 가른다. 판단 번호가 겹쳐도 그 판단을 어떤 대상과 조건에 적용하는지 확인한다. 구절의 다섯째 값이 `example`이면 도감이 제시한 수업 적용 예다. 해당 수행을 뒷받침할 과제가 없으면 연결을 거둔다.
- `evidence.seen`에는 첫 답으로 이미 확인한 점을, `evidence.after`에는 다시 물은 뒤 더 살필 근거를 쓴다. 각각 150개의 문자열이다. 두 예시가 한 학생의 전후 기록처럼 읽히지 않는지 확인한다.
- `evidence.setup`은 기본 활동 8개의 ‘읽기 전 안내’다. 추론은 `chart`·`manual`·`novel`, 감상은 `sources`·`science`·`fable`·`novel`·`comments`에 쓴다. 이 안내는 교사가 보여 줄 대목을 정할 때 읽는다. 학교급별 후속 발문의 `lessons[학교급].setup`은 그 수업의 조건이고 `reveal`은 ‘처음 읽기’에서 실제로 다음 부분을 여는 데 쓴다.
- [갈래별 점검표](성취기준-갈래별-사고기능-점검.html)의 `records` 안에 있는 `pp`를 빌드 결과의 `passages`와 맞춘 뒤 `node site/tests/teacher.cjs --review`로 대조한다. 도감과 점검표에서 같은 관찰 메모의 일부를 검색해 해당 활동과 메모가 열리는지 확인한다. 점검표에서 ‘읽기 전 안내’는 7편의 8개 활동에 나온다.
- 질문이나 되묻기에서 도감의 다른 작품을 함께 읽도록 했다면 해당 항목의 `compareWith`에 그 예문의 ID를 넣는다. 이 값은 `reading.js`의 기본 짝보다 우선한다. 예를 들어 수필과 희곡의 감상 항목에는 `"compareWith": "poem"`을 지정해 ‘갈래 비교’를 열 때 시 「골목 어귀」를 먼저 보여 준다.
- 다섯 읽기 방식마다 기능명(`name`), 행동(`action`), 질문(`question`), 사고구술(`voice`), 되묻기(`check`)를 쓴다. 질문에는 물음표를 넣는다. 되묻기는 학생에게 바로 건넬 질문 하나로 마친다. 기본 검사에서 150개 활동의 필드별 중복과 학생 답 300개 및 해설 150개의 중복을 확인한다.
- `links`에는 기능과 판단 번호(`D1.5`), `standards`에는 기준 코드(`4국02-04`), `refs`에는 문헌 번호(`P02`)를 배열로 담는다. 세 배열 모두 하나 이상의 값이 필요하다. 문헌마다 연구 대상과 과제를 학생 답과 대조한다. `codes`에 ‘전체’가 있는 교육과정(P01)도 포함해 모든 문헌의 참고 대목과 적용 범위를 `refNotes`에 `refs` 순서대로 적는다. P01 설명에는 이 활동의 `standards` 중 실제로 참고한 코드를 적는다. 교사판은 설명에서 언급한 기준의 원문 쪽을 찾아 같은 쪽은 한 번만 보여 준다. 기본 발문에 해당하지 않으면 어떤 후속 활동에서만 참고하는지 밝힌다. 학생이 실제로 하는 일과 연결할 근거가 없으면 해당 활동에서 그 문헌을 뺀다. 성취기준 검색의 읽기 유형은 각 질문의 `standards`에서 계산한다.
- 기능명이나 초점 질문을 바꾸면 [읽기 이해 대조표](../읽기-이해-세부기능-근거와-적용.md)도 함께 갱신한다. 기본 검사는 대조표의 예문 링크와 초점 질문, 각 질문의 판단과 관련 기준에 공통으로 등장하는 기능, 문헌의 관련 기능 또는 공통 근거를 확인한다. 같은 기능 안에서도 판단이 다를 수 있으므로 질문·교사 시범·되묻기가 실제로 같은 판단을 다루는지 원고를 읽어 확인한다.

### 문헌과 연구 대상 확인하기

- 현행 97건을 문헌 번호로 나누면 국내 연구(`K`) 51건, 해외 연구(`R`) 31건, 참조 문서(`P`) 15건이다. 실제로 확인한 범위는 `초록` 55건, `본문 일부` 29건, `공식 문서` 13건이다. 번호와 확인 범위는 따로 집계한다.
- [research.json](../site/curriculum/research.json)의 문헌 번호와 HTTPS 주소는 각각 고유해야 한다. 기능 코드(`codes`)는 공백으로 구분하고, 확인 범위(`level`), 연구 방법(`method`), 결과(`result`), 한계(`limit`)를 구분해 기록한다. 외부 주소가 실제로 열리는지는 별도로 확인한다.
- 문헌의 `schools`에는 연구 대상·교재·지침의 학교급을 확인한 경우에만 해당 키를 배열로 담는다. 해외 학년 표기는 국내 학년 구간과 겹치는 범위로 분류한다. 학교급을 특정하기 어려운 문헌은 분류를 생략하고 전체 목록에서 열람한다.

### 교육과정 원문과 PDF 쪽수 대조하기

일반적인 해설 수정에는 이 단계가 필요 없다. 빌드는 루트의 `[별책5] 국어과 교육과정.pdf`와 `official.json`의 SHA-256 값을 대조한다. 불일치하면 파일의 판본과 손상 여부를 먼저 확인한다.

**현재 판본은 파일을 덮어쓰지 않고 대조할 수 있다.** `pypdf` 6.14.2의 기본 추출 결과로는 [extract.py](../site/curriculum/extract.py)의 기준 상자 순서 검사가 실패했다. PyMuPDF 1.28.2로 쪽별 텍스트를 읽고 같은 함수에 전달하면 저장된 원문 전체와 일치한다. Python 3에서 `python -m pip install pypdf pymupdf`로 두 모듈을 준비한다. `extract.py`가 불러오는 `pypdf`도 필요하다.

프로젝트 루트에서 `python -B -X utf8`을 실행하고 아래 코드를 입력한다. 원문 전체가 일치하면 ‘원문 대조 일치’가 출력된다.

```python
import json, sys, pymupdf
sys.path.insert(0, 'site/curriculum')
from extract import PDF, HERE, extract
doc = pymupdf.open(PDF)
actual = extract([page.get_text() for page in doc])
doc.close()
expected = json.loads((HERE / 'official.json').read_text(encoding='utf-8'))
print('원문 대조 일치' if actual == expected else '원문 대조 불일치')
```

기존 JSON을 다시 생성해야 할 때만 비교용 사본을 보관하고 아래 명령을 터미널에서 한 줄씩 실행한다. 추출 검사가 실패하면 해당 단계에서 멈추고 쪽별 줄바꿈과 코드 순서를 확인한다.

```sh
python -X utf8 site/curriculum/extract.py
python -X utf8 site/curriculum/note-pages.py
npm test
```

[extract.py](../site/curriculum/extract.py)는 교육부 고시 제2022-33호의 222쪽 PDF를 기준으로 `official.json`을 다시 쓴다. [note-pages.py](../site/curriculum/note-pages.py)는 공통 고려 사항 240문단을 대조해 `note-pages.json`에 PDF 시작·끝 쪽수를 쓴다. [note-focus.json](../site/curriculum/note-focus.json)은 도감에서 먼저 보여 줄 문단 번호를 1부터 세어 기록하는 별도 원고다. 예를 들어 `9국02-02`의 첫 표시 문단이 PDF 53쪽과 맞는지 살핀다.

## 검사 범위와 추가 점검

`npm test`는 빌드 후 [도감 본문](../site/tests/teacher.cjs), [성취기준 색인](../site/tests/standard-index.cjs), [연결 지도](../site/tests/connections.cjs)를 검사한다. HTML의 원문과 `official.json`의 일치 여부, 구절과 판단의 연결, 분류별 건수, 코드 변형 및 검색 결과를 확인한다. 예문 수나 문헌 수를 의도적으로 바꾸면 변경 전후 차이를 확인하고 테스트의 기대값과 화면 안내, README를 함께 갱신한다.

검색을 수정했다면 `고1`·`고2`·`고3`이 모두 고등학교 기준 119개를 찾고 `고1 공통`은 29개, `고3 선택`은 90개를 찾는지 확인한다. 고등학교 학년 표기는 학교급을 고르는 약칭이다. `고1 문학`에는 공통 과목의 문학 영역과 선택 과목 ‘문학’이 함께 포함된다.

브라우저 검사는 기존 `index.html`을 열므로 먼저 `npm test`를 실행한다. 기본 브라우저는 Microsoft Edge다.

| 명령 | 준비 및 확인 범위 |
| --- | --- |
| `npm run test:browser` | Node.js용 Playwright로 탐색·비교·키보드·모바일 복귀와 해설 437개 화면, 학교급별 108개 예시의 핵심 판단·사고구술·형성과 적용·성취기준 탭을 검사한다. 학생 수행 비교 32묶음의 표시와 검색, 세부 판단과의 양방향 이동도 확인한다. |
| `npm run test:reading` | 읽기 활동 150개의 답과 해설, 되묻기, 연결, 갈래 비교와 9개 화면 폭을 검사한다. 320px와 1280px에서 각각 전체 150개와 학교급을 고른 450개 화면을 대조한다. 후속 발문 검색 290건, 처음 읽기의 공개 전후·복사·키보드·인쇄와 비교 자료도 확인한다. |
| `npm run test:standards` | Python용 Playwright와 Edge로 오프라인에서 36칸과 선택 과목 9개, 검색·복귀와 13개 화면 폭을 검사한다. |
| `npm run release` | `npm test` 후 Python 3으로 ZIP을 다시 만들고 임시 폴더에 풀어 두 파일의 내용이 일치하는지 확인한다. 브라우저 검사는 별도로 실행한다. |

Node.js용 Playwright는 `npm install --no-save --package-lock=false playwright`, Python용은 `python -m pip install playwright`로 준비할 수 있다. [Node.js 검사 도구](../site/tests/render.cjs)는 `PLAYWRIGHT_MODULE`로 모듈 경로, `BROWSER_BIN`으로 브라우저 실행 파일, `ATLAS_URL`로 검사 주소를 바꿀 수 있다. 로컬 파일을 검사할 때는 `ATLAS_URL`을 비워 둔다. Node.js 브라우저 검사는 `site/qa/`에 화면을 저장하며 Python 검사는 `npm run test:standards -- --screenshots`를 쓸 때만 저장한다.
