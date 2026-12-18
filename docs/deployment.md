# GitHub Pages 배포와 정식 릴리스

[서비스](https://ll7098ll.github.io/literacy-atlas/) · [배포 실행 기록](https://github.com/ll7098ll/literacy-atlas/actions/workflows/pages.yml) · [배포 설정 파일](../.github/workflows/pages.yml) · [편집과 검증](maintenance.md)

**공개 저장소의 `main`에 푸시하면 GitHub Actions가 검사 후 GitHub Pages를 갱신한다.** 저장소 주소는 `github.com/ll7098ll/literacy-atlas`, 서비스 주소는 `ll7098ll.github.io/literacy-atlas/`다. 저장소 설정의 **Pages → Build and deployment → Source**는 **GitHub Actions**를 사용한다.

## 공개 범위

| 위치 | 제공하는 내용 |
| --- | --- |
| GitHub 저장소 | 원고와 소스, 기획 문서, 과거 시안, [오프라인 묶음](../문해력-도감.zip), 커밋 이력을 누구나 볼 수 있다. |
| GitHub Pages | [교사판](https://ll7098ll.github.io/literacy-atlas/)과 [교육과정 PDF](https://ll7098ll.github.io/literacy-atlas/%5B별책5%5D%20국어과%20교육과정.pdf), [성취기준별 검토표](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html), [갈래별 점검표](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-갈래별-사고기능-점검.html), [수업 예시 PDF](https://ll7098ll.github.io/literacy-atlas/docs/lesson-notes.pdf) 총 다섯 파일을 제공한다. |
| 오프라인 ZIP과 `npm start` | [오프라인 파일 목록](../site/release.json)의 `index.html`과 교육과정 PDF만 제공한다. 검색과 해설은 HTML에 포함된다. ‘도감 안내’의 추가 자료는 웹 주소로 연결된다. |

페이지 경로에서 원고 파일이 열리지 않아도 공개 저장소에서는 열 수 있다. 학생 식별 정보, 개인 메모, 인증 키를 커밋하지 않는다. 폴더를 통째로 업로드할 필요가 없다.

## 새 판 올리기

Node.js 22 이상, npm, Python 3을 준비한다. 저장소 최상위 폴더에서 다음 명령으로 원고와 산출물을 확인한다.

```sh
npm run release
node site/tests/teacher.cjs --review
npm run test:browser
npm run test:reading
npm run test:standards
npm run stage
git status --short
```

1. `npm run release`는 빌드와 기본 검사를 거쳐 `문해력-도감.zip`을 갱신하고, 압축을 다시 풀어 원본 두 파일과 대조한다. 브라우저 검사는 [준비 방법](maintenance.md)을 따라 별도로 실행한다.
2. `npm run stage`는 빌드와 기본 검사를 실행하고 [웹 배포 목록](../site/pages.mjs)에 있는 다섯 파일만 `dist/`에 복사한다. [복사 도구](../site/stage.mjs)는 `dist/`나 `dist/docs/`에 목록 밖의 항목이 있으면 중단한다. 검토표에서 도감과 교육과정으로 연결되는 상대 경로를 유지하려면 `docs/` 구조를 그대로 둔다. 이 단계에서는 웹사이트가 바뀌지 않는다.
3. 수정한 원고, 코드, 문서와 갱신된 `index.html`, `문해력-도감.zip`을 선택해 커밋하고 `main`에 반영한다. `dist/`는 빌드 때 생성하므로 커밋하지 않는다.
4. [배포 실행 기록](https://github.com/ll7098ll/literacy-atlas/actions/workflows/pages.yml)에서 해당 커밋의 **build**와 **deploy**가 모두 성공했는지 확인한다. 같은 판을 다시 배포하려면 **Run workflow**에서 `main`을 선택한다.

## 버전 태그로 정식 릴리스 게시하기

[오프라인 릴리스 워크플로](../.github/workflows/release.yml)는 `v2.0.1`처럼 `v`와 숫자 세 부분으로 된 태그를 GitHub에 푸시하면 실행된다. 주석 태그와 경량 태그를 모두 지원한다. 일반 브랜치 푸시, 태그 삭제, `v2.0.1-rc.1` 같은 사전 버전은 정식 릴리스를 만들지 않는다. 태그는 이 워크플로가 포함된 커밋에 붙인다.

예를 들어 다음 버전이 `v2.0.1`이라면 배포할 커밋에서 아래 명령을 실행한다. 태그를 한 번에 하나씩 푸시한다.

```sh
git tag -a v2.0.1 -m "문해력 도감 교사판 v2.0.1"
git push origin refs/tags/v2.0.1
```

1. **build**는 태그를 푸시한 시점의 커밋을 가져온다. [게시 동작 검사](../site/tests/release.cjs)와 `npm run release`를 실행하고, 다시 빌드한 HTML과 교육과정 PDF가 커밋에 들어 있는 두 파일과 일치하는지 확인한다. ZIP을 풀어 파일명과 내용을 검사한 뒤 SHA-256을 기록한다.
2. **publish**는 태그가 여전히 같은 커밋을 가리키는지 확인한다. [게시 스크립트](../site/publish-release.cjs)가 초안에 `literacy-atlas-v2.0.1.zip`을 올리고 업로드한 파일의 크기와 SHA-256을 확인한 뒤 정식 릴리스로 공개한다. 게시 단계는 GitHub가 제공하는 토큰의 `contents: write` 권한을 사용한다.
3. [릴리스 실행 기록](https://github.com/ll7098ll/literacy-atlas/actions/workflows/release.yml)과 [정식 릴리스](https://github.com/ll7098ll/literacy-atlas/releases)에서 태그, 기준 커밋, 첨부 파일을 확인한다. GitHub가 별도로 제공하는 소스 압축본에는 저장소 전체가 들어 있다. 교사용 ZIP에는 `index.html`과 별책 5 PDF 두 파일만 들어 있다.

릴리스 버전과 첨부 파일명은 태그에서 정한다. 워크플로는 저장소의 원고, README, 버전 표시나 도감 안내의 링크를 고치지 않는다. 특정 버전으로 연결할 때는 태그를 달기 전에 [README](../README.md), [도감 안내](../site/src/reader.js), [브라우저 검사](../site/tests/teacher-browser.cjs)의 주소와 표시를 함께 확인하고 다시 빌드한다.

### 게시 없이 검사하거나 실패한 실행 복구하기

- **Actions → 문해력 도감 오프라인 릴리스 → Run workflow**를 실행하면 빌드와 검사만 진행한다. 결과의 **Artifacts → offline-zip**에서 검사용 ZIP을 7일간 받을 수 있다. 태그와 릴리스는 생기지 않는다.
- 업로드 중 일시적으로 오류가 나면 해당 태그의 실행에서 **Re-run all jobs**를 선택한다. 기존 자동 초안이 같은 커밋과 파일에 해당하면 이어서 게시한다. 같은 이름과 해시의 첨부는 재사용한다.
- 이름이 같은 파일의 내용이 다르거나 기존 초안의 내용이 다르면 덮어쓰지 않고 중단한다. 태그가 가리키는 커밋과 릴리스에 기록된 SHA-256을 대조한다. 원고나 빌드 결과를 고쳤다면 수정한 커밋에 새 버전 태그를 붙인다.

## 배포 확인

같은 커밋을 체크아웃한 폴더에서 `npm run verify:live`를 실행한다. [확인 스크립트](../site/verify-live.mjs)는 웹 배포 파일 다섯 개의 응답 형식과 SHA-256을 로컬 파일과 대조한다. Pages의 README, 편집 안내 원본, 교육과정 JSON 경로에서는 404 응답을 확인한다.

- [6국02-01](https://ll7098ll.github.io/literacy-atlas/#6국02-01)에서 **기준 비교**를 열어 중학교 요약 기준을 확인한다.
- [9국02-02](https://ll7098ll.github.io/literacy-atlas/#9국02-02)에서 공통 고려 사항의 PDF 53쪽 링크를 연다. 브라우저에 따라 PDF를 내려받아 열 수도 있다.
- [읽기 예문](https://ll7098ll.github.io/literacy-atlas/#reading/literal/survey)에서 질문을 바꾸고 새로고침해 선택한 화면이 유지되는지 확인한다.
- [중학교 출처 확인](https://ll7098ll.github.io/literacy-atlas/#F2?school=middle)에서 **이번에 볼 행동**과 첫 자료를 읽고 [형성과 적용](https://ll7098ll.github.io/literacy-atlas/#F2/growth?school=middle)에서 **도움 없이 다시 확인**을 찾는다. [9국02-04](https://ll7098ll.github.io/literacy-atlas/#9국02-04)의 수업 질문과 갈래별 점검표에도 같은 자료가 있는지 확인한다.
- [초등학교 자료 선택](https://ll7098ll.github.io/literacy-atlas/#F1?school=primary)과 [중학교 지식 탐구](https://ll7098ll.github.io/literacy-atlas/#G3?school=middle)에서는 **선택 뒤 자료 보기**가 처음에 닫혀 있어야 한다. 키보드로 연 다음 탭을 바꾸거나 자료 속 문구를 검색해 다시 들어와도 선택 전에는 내용이 보이지 않는지 확인한다.
- **사고 기능** 화면에서 `학생 수행 비교`를 검색해 32묶음을 확인한다. [자모와 소리](https://ll7098ll.github.io/literacy-atlas/#B1/practice?school=primary)에서 **B1.2**와 **B1.3**을 각각 열고 사례로 돌아와도 초등학교 선택이 유지되는지 확인한다. [연극 장면](https://ll7098ll.github.io/literacy-atlas/#S3/practice?school=middle)에서 주소를 복사해 다시 열면 중학교가 선택되고 해당 사례가 펼쳐져야 한다.
- **도감 안내 → 오프라인에서 도감 열기**에서 정식 릴리스와 ZIP 다운로드 링크가 같은 버전을 가리키는지 확인한다.
- **도감 안내 → 교사용 자료**에서 수업 예시 PDF를 열고 두 검토표의 검색과 이동을 확인한다. 성취기준별 검토표에서 **12월 16·18일 연결 추가**를 선택하면 8개 기준이 남는다. [9국01-04 검토 기록](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html#9국01-04)에서 ‘도감에서 해설 보기’를 누르면 같은 기준이 열려야 한다.

검토표의 내장 데이터와 인쇄용 PDF는 `npm run release`로 갱신되지 않는다. 원고가 바뀌면 두 검토표가 어느 시점의 내용을 보여 주는지 표시하고, 인쇄용 예문의 본문과 학교급별 질문도 최신 원고와 대조한다.

### 처음 읽기와 비교 자료 확인

공개 뒤 [통계표 초등](https://ll7098ll.github.io/literacy-atlas/#reading/inferential/chart?school=primary&first=1)을 새 창으로 열어 현장 학습 소식이 두 번째 단계에서만 표시되는지 확인한다. 다음 부분을 연 뒤 같은 주소를 새로고침하면 첫 표로 돌아와야 한다. [시조 고등](https://ll7098ll.github.io/literacy-atlas/#reading/critical/sijo?school=high)의 비교 작품과 [과학 설명문 고등](https://ll7098ll.github.io/literacy-atlas/#reading/creative/science?school=high)의 세 장면은 오프라인 HTML에도 들어 있다. 외부 강의자료 링크를 열 때는 인터넷 연결이 필요하다.

## 실패와 복구

| 증상 | 조치 |
| --- | --- |
| 원문이나 연결 검사 실패 | 첫 오류에 표시된 기준 코드나 예문 ID로 [원고](../site/curriculum/)를 찾는다. 이전 성공 판은 계속 제공된다. |
| HTML 대조 실패 | 로컬에서 `npm run release`를 다시 실행한다. 원고와 함께 최신 HTML과 ZIP을 커밋했는지 확인한다. |
| 홈페이지와 로컬 파일이 다름 | 배포 기록의 커밋과 `git rev-parse HEAD`를 비교한다. 새 배포가 완료된 뒤 다시 검사한다. |
| PDF만 열리지 않음 | 파일명 `[별책5] 국어과 교육과정.pdf`의 대괄호와 공백을 확인한다. 오프라인에서는 ZIP을 모두 풀고 HTML과 PDF를 같은 폴더에 둔다. |
| 잘못된 내용이 배포됨 | 문제가 생긴 변경을 되돌리는 커밋을 만들고, 검사를 다시 거쳐 `main`에 반영한다. 원격 이력을 강제로 덮어쓸 필요가 없다. |
