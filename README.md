<div align="center">

![문해력 도감 교사판 Banner](./docs/assets/banner.svg)

# 문해력 도감 · 교사판

**2022 개정 초·중·고 국어과 성취기준 257개 교사용 해설 · 사고 기능 36개 · 갈래별 예문 30편 통합 도감**  
*Korean 2022 Revised K-12 Literacy Atlas for Teachers (257 Standards · 36 Thinking Functions · Offline-Ready)*

[![Curriculum](https://img.shields.io/badge/2022_국어과-257_성취기준-0A6057?style=flat-square)](https://ll7098ll.github.io/literacy-atlas/#standards)
[![Commentary](https://img.shields.io/badge/교사용_해설-1,285_문단-114F4A?style=flat-square)](./docs/teacher-guide.md)
[![Thinking](https://img.shields.io/badge/사고_기능-36_기능_·_215_판단-AA611E?style=flat-square)](https://ll7098ll.github.io/literacy-atlas/#functions)
[![Build](https://img.shields.io/badge/Build-Node_22_Zero--Deps-162B34?style=flat-square&logo=node.js&logoColor=white)](./docs/maintenance.md)
[![Deploy](https://github.com/ll7098ll/literacy-atlas/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/ll7098ll/literacy-atlas/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0A6057?style=flat-square)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0A6057?style=flat-square&logo=githubpages&logoColor=white)](https://ll7098ll.github.io/literacy-atlas/)

**[🌐 문해력 도감 열기](https://ll7098ll.github.io/literacy-atlas/) · [🏷️ v2.0.0 정식 릴리스](https://github.com/ll7098ll/literacy-atlas/releases/tag/v2.0.0) · [📦 오프라인 ZIP 다운로드](https://github.com/ll7098ll/literacy-atlas/releases/download/v2.0.0/literacy-atlas-v2.0.0.zip)**

[✨ 핵심 기능](#-핵심-기능) · [🔄 아키텍처](#-아키텍처-및-워크플로) · [🧭 수업 준비 활용](#-수업-준비에-바로-쓰기) · [📊 수록 범위](#-수록-범위와-해석) · [🚀 빠른 시작](#-빠른-시작-및-오프라인-실행) · [📁 프로젝트 구조](#-프로젝트-구조) · [📚 문서 안내](#-문서-안내)

</div>

---

**2026년 12월 18일 검토 결과**　성취기준 257개와 수업 예시 108개, 읽기 활동 150개, 문헌 97건을 대조했습니다. [조사 결과와 보류 사유](docs/서술-검토와-오류수정-조사계획.md)에서 전체 집계를 확인하거나 [조사대장 내려받기](https://github.com/ll7098ll/literacy-atlas/raw/refs/heads/main/outputs/20261218-74364c5/서술-조사대장.xlsx)에서 기준 코드와 문헌 번호로 찾아보세요.

## ✨ 핵심 기능

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f1.svg" width="32" align="left" hspace="10" alt="257개 성취기준별 5항목 교사용 해설" />
      <strong>257개 성취기준별 5항목 교사용 해설</strong><br/><br/>
      초등 87·중학 51·고등 119개 전 성취기준(공식 개별 해설이 없는 104개 포함)마다 <code>의미 · 관련 지식 · 사고 과정과 기능 · 지도 방법 · 도달 모습과 확인 근거</code> 총 1,285문단을 제공합니다.
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f2.svg" width="32" align="left" hspace="10" alt="36개 사고 기능 · 215가지 세부 판단 · 990건 구절 연결" />
      <strong>36개 사고 기능 · 215가지 세부 판단 · 990건 구절 연결</strong><br/><br/>
      성취기준 구절 599개에서 관련 판단을 찾아볼 수 있습니다. 학생 수행 비교 32묶음에서는 같은 과제에서 두 학생이 각각 무엇을 해냈고 다음에 무엇을 물어볼지 살펴봅니다.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f3.svg" width="32" align="left" hspace="10" alt="갈래별 예문 30편 · 읽기 이해 150 세부 기능 · 108 수업 예시" />
      <strong>갈래별 예문 30편 · 108개 학교급별 수업 예시</strong><br/><br/>
      예문 30편을 다섯 방식으로 읽는 활동 150개와 학교급별 후속 질문 90개를 담았습니다. 후속 질문마다 학생의 답에서 살필 행동을 짚어 줍니다. 사고 기능 36개에는 초·중·고에서 관찰할 행동과 도움 없이 다시 해 볼 과제를 하나씩 실었습니다.
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f4.svg" width="32" align="left" hspace="10" alt="무의존 단일 HTML · 오프라인 ZIP · 원문 자동 검증" />
      <strong>무의존 단일 HTML · 오프라인 ZIP · 자동 검증</strong><br/><br/>
      Node.js로 단일 <code>index.html</code>을 만들고 Python 3으로 오프라인 ZIP을 묶습니다. GitHub Actions에서 원문과 구절 연결, 배포할 파일 5개를 검사합니다.
    </td>
  </tr>
</table>

---

## 🔄 아키텍처 및 워크플로

<div align="center">

![문해력 도감 Architecture & Workflow](./docs/assets/architecture.svg)

</div>

<br/>

`site/build.mjs`가 교육부 고시 제2022-33호 원문 데이터와 교사용 원고를 단일 `index.html`로 조립합니다. `npm run release`로 검사와 빌드를 실행하면 로컬에 `문해력-도감.zip`이 생성됩니다.

- **웹 배포**　`main`에 푸시하면 [Pages 워크플로](.github/workflows/pages.yml)가 공식 원문, 성취기준 257개 색인, 구절 연결 990건과 배포 파일 5개를 검증한 뒤 웹사이트를 갱신합니다.
- **정식 릴리스**　`v2.0.1` 같은 버전 태그를 푸시하면 [릴리스 워크플로](.github/workflows/release.yml)가 해당 커밋에서 오프라인 ZIP을 만들고 검증해 [GitHub Releases](https://github.com/ll7098ll/literacy-atlas/releases)에 자동으로 첨부합니다. [태그 사용법과 게시 전 검사](docs/deployment.md#버전-태그로-정식-릴리스-게시하기)를 참고하세요.

---

## 🖼️ 화면 미리보기

<div align="center">

[![문해력 도감 첫 화면. 성취기준 검색창, 펼친 책의 해설과 기능 바로가기, 학교급과 읽기 이해별 색인](./docs/images/home.png)](https://ll7098ll.github.io/literacy-atlas/)

<sub>🌐 <a href="https://ll7098ll.github.io/literacy-atlas/"><b>문해력 도감 열기 ↗</b></a> · 📘 <a href="./docs/teacher-guide.md"><b>교사 활용 안내</b></a> · 📄 <a href="https://ll7098ll.github.io/literacy-atlas/docs/lesson-notes.pdf"><b>인쇄용 수업 예시 2쪽 ↗</b></a> · 📦 <a href="https://github.com/ll7098ll/literacy-atlas/releases/download/v2.0.0/literacy-atlas-v2.0.0.zip"><b>v2.0.0 오프라인 ZIP 받기</b></a></sub>

</div>

---

## 🧭 수업 준비에 바로 쓰기

**추론은 학교급에 따라 어떻게 달라질까요?** 상단의 **연결 지도**에서 보라색 **추론**을 눌러 보세요. 초등에서는 인물의 마음을 짐작하고, 중학교에서는 글쓴이의 관점을 읽고, 고등학교에서는 여러 해석을 근거와 견주는 예시가 펼쳐집니다. 학교급별로 기준을 바꾼 뒤 **세부 판단 비교**를 누르면 어떤 판단을 함께 쓰는지 확인할 수 있습니다.

지도에서 청록색은 초등, 파란색은 중등, 주황색은 고등 성취기준입니다. 사고 기능의 테두리에는 연결된 학교급의 색이 표시됩니다. **학교급 비교**에서 기능별 기준 수를 한눈에 보거나 성취기준과 사고 기능 본문에서 해당 항목의 연결을 살펴보세요.

**면담과 요약에서 무엇을 골라 남길까요?** 지도에서 [6국01-04 대상과 매체에 맞는 면담](https://ll7098ll.github.io/literacy-atlas/#map/peers/6국01-04)을 누르면 사고 기능을 하나 이상 공유하는 다른 기준 70개가 펼쳐집니다. 초등 16개, 중등 12개, 고등 42개입니다. **구조와 요지**로 좁힌 뒤 중학교 **9국02-02**를 눌러 두 기준의 원문과 풀이를 비교해 보세요. **9국02-02에서 이어 보기**를 누르면 요약을 출발점으로 다른 기준을 찾을 수 있습니다.

**학교급에 맞는 과제를 골라 보세요.** [중학교 출처 확인](https://ll7098ll.github.io/literacy-atlas/#F2?school=middle)에서 기사·카드뉴스·그래프의 수치가 어느 조사에서 왔는지 학생과 함께 짚어 보세요. [형성과 적용](https://ll7098ll.github.io/literacy-atlas/#F2/growth?school=middle)의 **도움 없이 다시 확인**에서는 같은 비율이 서로 다른 조사에서 나온 경우를 다룹니다.

**학생의 첫 반응에서 무엇을 더 물어볼까요?** [자모와 소리](https://ll7098ll.github.io/literacy-atlas/#B1/practice?school=primary)에서 ‘니은’이라는 이름을 아는 학생이 ‘너’를 듣고 첫소리에 맞는 ㄴ 카드를 고르는지 살펴보세요. [연극에서 작은 역을 맡은 친구](https://ll7098ll.github.io/literacy-atlas/#S3/practice)에서는 친구가 바로잡은 까닭을 다음 말에 반영하는지 들어 봅니다. **사고 기능** 화면에서 `학생 수행 비교`를 검색하면 32묶음을 찾을 수 있습니다.

**학생이 이미 해낸 일은 무엇일까요?** [수건 실험](https://ll7098ll.github.io/literacy-atlas/#reading/critical/experiment)에서 “한쪽은 접었어요”라고 하면 두 수건의 모양이 달랐다는 점을 찾은 셈입니다. 바람만으로 결과를 설명할 수 있을지도 판단했는지 들어 보세요. 읽기 활동 150개의 **교사용 관찰 메모**를 펼치면 첫 답에서 확인한 점과 다시 물은 뒤 살필 점을 나란히 볼 수 있습니다. [집필 지침](docs/reading-editorial-guide.md)

성취기준 원문 아래에서 **교사용 해설**을 누르면 다섯 항목을 이어 읽을 수 있습니다. **사고 과정**, **지도 방법**, **도달 모습**으로 바로 이동하고, **구절 풀이**와 **학생 반응**에서 판단 근거를 더 살펴볼 수 있습니다. [초등 읽기 동기](https://ll7098ll.github.io/literacy-atlas/#6국02-05), [중학교 공감적 대화](https://ll7098ll.github.io/literacy-atlas/#9국01-04), [고등학교 문학 작품의 내용과 형식](https://ll7098ll.github.io/literacy-atlas/#12문학01-06)에서 기준의 성격에 따라 관찰할 근거가 어떻게 달라지는지 살펴보세요.

**처음 예상한 근거를 들어 보세요.** [아침 독서 통계표](https://ll7098ll.github.io/literacy-atlas/#reading/inferential/chart?school=primary&first=1)는 표만 먼저 보여 줍니다. 예상과 근거를 들은 뒤 **다음 부분 보기**를 누르고, 새 소식을 읽은 학생이 처음 생각을 그대로 두거나 바꾼 까닭을 들어 보세요. [학교급별 발문 활용법](docs/teacher-guide.md)에서 물방울의 출처와 줄을 선 장소를 짐작하는 수업도 확인할 수 있습니다.

| 수업을 준비하며 떠오른 질문 | 도감에서 해 볼 일 |
| :--- | :--- |
| 초등 5학년 읽기 기준은 어디에 있을까? | [초등 5~6학년 읽기](https://ll7098ll.github.io/literacy-atlas/#standards?grade=6국&area=읽기)의 다섯 기준을 살펴보세요. 첫 화면에서 `초5 읽기`로 검색해도 됩니다. |
| 중학교에서 두 기사를 어떻게 대조할까? | [중학교 읽기 9국02-06](https://ll7098ll.github.io/literacy-atlas/#9국02-06)에서 출발해 [자료 대조](https://ll7098ll.github.io/literacy-atlas/#F3/voice?school=middle)를 엽니다. 도서관 방문 횟수와 이용자 수로 각각 어떤 질문에 답할 수 있을지 생각해 보세요. |
| 고등학교에서 주장과 근거의 관계를 어떻게 따져 볼까? | [공통국어 1의 논증 검토](https://ll7098ll.github.io/literacy-atlas/#G1?school=high)에서 자율 학습 참여와 성적의 관계를 살펴봅니다. [독서와 작문](https://ll7098ll.github.io/literacy-atlas/#standards?grade=12독작)에서는 글을 고쳐 쓸 때 확인할 기준을 찾습니다. |
| 설문 응답자의 80%가 찬성하면 전교생 대부분이 찬성한 걸까? | [도서관 건의문](https://ll7098ll.github.io/literacy-atlas/#reading/literal/survey)에서 응답자 40명의 범위를 확인하고, [비판적 읽기](https://ll7098ll.github.io/literacy-atlas/#reading/critical/survey)에서 누구의 의견이 조사 결과에 빠져 있는지 짚어 보세요. |
| 같은 감상 질문을 시와 기사에 던지면 어떻게 다를까? | [시 「골목 어귀」](https://ll7098ll.github.io/literacy-atlas/#reading/appreciative/poem)에서 **갈래 비교**를 누릅니다. 시의 반복 표현과 기사 속 인터뷰가 각각 어떤 장면을 떠올리게 하는지 비교합니다. |

[성취기준 찾기](https://ll7098ll.github.io/literacy-atlas/#standards)에서는 학교급·학년군·영역 또는 선택 과목을 고릅니다. [사고 기능](https://ll7098ll.github.io/literacy-atlas/#functions)에서 `/`를 누르면 기능명, 예문, 해설을 함께 검색할 수 있습니다. **이 해설의 주소 복사**로 동료에게 특정 항목을 공유하세요.

---

## 🔍 수업 질문의 근거 확인하기

도감 오른쪽 위 **도감 안내**에서 검토표 두 종류와 인쇄용 자료를 열 수 있습니다. 읽기 활동에는 성취기준 연결 302쌍과 문헌 연결 269쌍이 있습니다. 각 연결에서 학생 답으로 확인할 수 있는 범위와 추가 질문이 필요한 부분을 구별해 두었습니다.

- [**성취기준별 검토표 ↗**](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html)에서 기준 코드를 검색하면 구절을 특정 기능과 연결한 이유, 학생의 반응에서 확인할 점, 해석할 때 유의할 점이 나옵니다. **12월 16·18일 연결 추가**를 선택하면 [12화언01-13](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html#12화언01-13)를 비롯한 8개 기준의 8개 구절에서 새로 연결한 판단 9건을 볼 수 있습니다.
- [**갈래별 사고 기능 점검표 ↗**](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-갈래별-사고기능-점검.html)에서 **갈래별 예문 30편**을 선택하면 한 글에 붙은 다섯 질문과 학교급별 후속 질문을 함께 볼 수 있습니다. **성취기준 257개**에서 **미지정 구절 포함**을 선택하면 특정 판단으로 좁히지 않은 이유를 살펴보세요.

---

## 📊 수록 범위와 해석

| 구분 | 교사판에 담은 내용 |
| :--- | :--- |
| [**교육과정 원문**](https://ll7098ll.github.io/literacy-atlas/%5B별책5%5D%20국어과%20교육과정.pdf) | 초등학교 87개, 중학교 51개, 고등학교 119개로 총 257개 성취기준. 개별 해설 153개, 공통 고려 사항 45묶음 240문단 |
| [**성취기준별 교사용 해설**](docs/teacher-guide.md) | 257편, 다섯 항목씩 총 1,285문단. 공식 개별 해설이 없는 104개 기준도 포함합니다. ‘해석 범위와 교육과정 근거’에서 내용 체계와 교수·학습 및 평가 쪽수, 국가교육과정정보센터의 [성취수준 자료 6종](site/curriculum/guide-sources.json)을 확인할 수 있습니다. |
| [**사고 기능**](https://ll7098ll.github.io/literacy-atlas/#functions) | 9개 영역의 기능 36개, 세부 판단 215가지, 교사 시범 발화 72편, 어려움과 원인 72건 |
| [**학생 수행 비교**](https://ll7098ll.github.io/literacy-atlas/#B4/practice) | 읽기 이해 D1~D4를 제외한 32개 기능에 한 묶음씩, 학생의 말·행동·결과물 64개를 실었습니다. 사례와 세부 판단 사이의 연결은 41건입니다. [교사 활용 안내](docs/teacher-guide.md)에서 필요한 도움이 어떻게 달라지는지 살펴보세요. |
| [**구절과 판단의 연결**](https://ll7098ll.github.io/literacy-atlas/docs/성취기준-연결-검토표.html) | 623개 구절 중 599개에 세부 판단을 연결했습니다. 한 구절에 여러 판단을 연결할 수 있어 전체 연결은 990건입니다. 이 중 15건을 수업에서 선택할 수 있는 ‘적용 예’로 표시했습니다. 나머지 24개 구절에는 판단 번호를 붙이지 않았습니다. |
| [**학교급별 수업 예시**](docs/teacher-guide.md) | 36개 기능마다 초·중·고 한 묶음씩 총 108개입니다. 모두 ‘이번에 볼 행동’과 ‘도움 없이 다시 확인’을 담았습니다. 16개는 첫 질문과 함께 자료를 보여 주고, 2개는 학생이 선택한 뒤에 자료를 엽니다. |
| [**읽기 이해**](읽기-이해-세부기능-근거와-적용.md) | 주장·보도 8편, 정보·실용 8편, 문학 8편, 생활·디지털 6편. 다섯 읽기 방식의 초점 30개를 세부 초점 80개로 나눴습니다. 기본 활동 150개에 학생 답 300개, 답 비교와 다시 묻기 각 150개, 관찰 메모 150쌍을 담았습니다. 학교급별 후속 질문 90개는 같은 글로 새 과제를 할 때 씁니다. |
| [**연구·참고 문헌**](https://ll7098ll.github.io/literacy-atlas/#D3/research?all=1) | 국내 연구 51건, 해외 연구 31건, 참조 문서 15건을 합해 97건입니다. 초록·요약 55건, 본문 일부 29건, 공식 문서의 관련 부분 13건으로 확인 범위와 해석의 한계를 표시했습니다. |

> **해석 및 활용 시 유의사항**  
> **성취기준 원문, 교육과정 개별 해설, 적용 시 고려 사항**은 교육부 고시 제2022-33호 별책 5를 따릅니다. **교사용 해설, 기능 연결, 예문과 시범 발화**는 도감에서 쓴 편집 원고입니다. 도달한 모습은 수업에서 참고할 관찰 예시입니다. 평가적 이해 안에 감상·비판·창의적 읽기를 묶은 분류는 수업 질문을 설계하기 위한 것입니다. 교실에서 효과나 난도를 검증하지 않았으므로 학생의 수준을 판정하거나 학습 순서를 정하는 데 사용하지 마세요.

---

## 🚀 빠른 시작 및 오프라인 실행

### 방법 1. 웹에서 바로 열기 (권장)
별도 설치 없이 [**문해력 도감 교사판 ↗**](https://ll7098ll.github.io/literacy-atlas/)에 접속해 검색·교사용 해설·검토표·인쇄용 수업 예시 PDF를 바로 이용할 수 있습니다.

### 방법 2. 오프라인에서 열기

1. [**v2.0.0 오프라인 ZIP 다운로드**](https://github.com/ll7098ll/literacy-atlas/releases/download/v2.0.0/literacy-atlas-v2.0.0.zip)를 눌러 `literacy-atlas-v2.0.0.zip`을 받습니다. 변경 사항은 [v2.0.0 정식 릴리스](https://github.com/ll7098ll/literacy-atlas/releases/tag/v2.0.0)에서 확인할 수 있습니다.
2. 압축을 모두 풀고 `index.html`과 `[별책5] 국어과 교육과정.pdf`를 같은 폴더에 둡니다.
3. `index.html`을 브라우저로 열면 인터넷 없이 도감 검색, 교사용 해설과 교육과정 원문 PDF를 이용할 수 있습니다.

성취수준 자료와 외부 문헌을 보거나 도감 안내에서 검토표와 수업 예시를 열려면 인터넷 연결이 필요합니다. 검토표와 수업 예시도 오프라인에서 보려면 [v2.0.0 저장소 전체 ZIP](https://github.com/ll7098ll/literacy-atlas/archive/refs/tags/v2.0.0.zip)을 내려받아 압축을 풀고 `docs` 폴더에서 해당 파일을 여세요.

### 방법 3. 로컬에서 빌드 및 검증하기
Node.js 22 이상에서 저장소 최상위 폴더로 이동해 실행합니다. 기본 빌드와 검증에는 별도 패키지 설치가 필요 없습니다.

```bash
# 1. 단일 HTML 빌드 및 원문·구절 연결·색인 자동 검증
npm test

# 2. 로컬 미리보기 서버 실행 (http://127.0.0.1:4178/)
npm start

# 3. 오프라인 배포용 ZIP 생성 및 무결성 검증 (Python 3 필요)
npm run release

# 4. GitHub Pages 배포용 dist/ 5파일 스테이징 및 라이브 대조
npm run stage
npm run verify:live
```

원고는 [`site/curriculum/`](site/curriculum/), 화면은 [`site/src/`](site/src/)에서 수정합니다. `index.html`은 빌드할 때마다 다시 생성됩니다.

---

## 📁 프로젝트 구조

```text
literacy-atlas/
├── index.html                           # 빌드 생성 단일 파일 문해력 도감 교사판 (GitHub Pages 메인)
├── [별책5] 국어과 교육과정.pdf            # 교육부 고시 제2022-33호 국어과 교육과정 원문 PDF
├── 문해력-도감.zip                        # 오프라인 묶음 (index.html + 교육과정 PDF)
├── package.json                         # Node.js 22 무의존 빌드·검증·배포 스크립트
├── .github/workflows/pages.yml          # main 푸시 시 원문 검증 후 GitHub Pages 자동 배포
├── .github/workflows/release.yml        # 버전 태그 푸시 시 ZIP 자동 생성과 정식 릴리스 게시
├── site/
│   ├── build.mjs                        # 원고·화면·색인을 단일 index.html로 조립하는 빌더
│   ├── serve.mjs                        # 로컬 미리보기 서버 (127.0.0.1:4178)
│   ├── pages.mjs · stage.mjs            # GitHub Pages 5파일 화이트리스트 및 스테이징 검증
│   ├── package.py · release.json        # 오프라인 ZIP 생성 및 압축 무결성 검증
│   ├── publish-release.cjs              # 태그 및 첨부 파일 검증과 GitHub 릴리스 게시
│   ├── verify-live.mjs                  # 라이브 Pages 파일 SHA-256 대조 스크립트
│   ├── curriculum/                      # 257개 성취기준 원문, 교사용 해설(PSV), 사고 기능·예문(JSON)
│   ├── src/                             # 교사판 HTML·CSS·JS (검색, 색인, 비교, 읽기 이해 뷰)
│   └── tests/                           # 원문 일치·색인·브라우저 E2E 자동 검증 테스트
├── docs/
│   ├── assets/                          # README 배너, 아키텍처 다이어그램, 기능 아이콘 SVG
│   ├── images/home.png                  # 문해력 도감 첫 화면 스크린샷
│   ├── teacher-guide.md                 # 교사 활용 안내
│   ├── reading-editorial-guide.md       # 학생 수행 비교와 읽기 발문 집필 지침
│   ├── maintenance.md                   # 데이터 구조, 원고 편집 예시 및 검증 방법
│   ├── deployment.md                    # GitHub Pages 배포와 복구 절차
│   ├── 서술-검토와-오류수정-조사계획.md     # 조사 범위, 수정 결과와 보류 사유
│   ├── 읽기-활동-연결-검토기록.md          # 7~16절 · 읽기 활동과 기준, 문헌의 관계
│   ├── 성취기준-수업예시-문헌-검토기록.md    # 17~22절 · 기준별 판정과 출처
│   ├── project-history.md               # 기획 자료 01~16과 개편 기록
│   ├── lesson-notes.pdf                 # 인쇄용 수업 예시 2쪽 PDF
│   ├── 성취기준-연결-검토표.html           # 257개 성취기준 구절-판단 연결 근거 검토표
│   └── 성취기준-갈래별-사고기능-점검.html    # 갈래별 예문 30편·후속 질문 점검표
├── 01~16-*.md / *.html / *.csv          # 초기 기획안, UX 조사, 성취기준 해설 집필 계획·점검표
└── 읽기-이해-세부기능-근거와-적용.md       # 읽기 이해 5방식·150 세부 기능 대조표
```

---

## 📚 문서 안내

| 필요한 일 | 문서 |
| :--- | :--- |
| 요약 수업, 건의문 발문, 시와 기사 비교 준비 | [교사 활용 안내](docs/teacher-guide.md) · [수업 예시 PDF](https://ll7098ll.github.io/literacy-atlas/docs/lesson-notes.pdf) |
| 질문별 근거와 갈래별 예문 찾기 | [읽기 이해 세부 기능 대조표](읽기-이해-세부기능-근거와-적용.md) · [사고 기능과 사고구술 근거 조사](12-사고기능-세분화와-사고구술-근거조사.md) |
| 서술 오류와 근거 확인 | [검토 결과와 조사 계획](docs/서술-검토와-오류수정-조사계획.md) · [조사대장 XLSX](outputs/20261218-74364c5/서술-조사대장.xlsx) |
| 읽기 활동별 기준과 문헌을 연결하거나 해제한 이유 | [읽기 활동 연결 검토 기록](docs/읽기-활동-연결-검토기록.md) |
| 성취기준별 근거 쪽수, 수업 예시와 연구의 적용 범위 | [성취기준·수업 예시·문헌 검토 기록](docs/성취기준-수업예시-문헌-검토기록.md) |
| 이전 판과 현재 교사판의 차이 확인 | [기획 자료 01~16과 개편 기록](docs/project-history.md) |
| 기준별 서술 방향과 검토 항목 | [집필 계획](16-성취기준-해설-집필계획.md) · [257개 기준별 집필 점검표](16-부록-성취기준별-집필점검표.md) |
| 원고 편집과 검증 | [데이터 구조, 편집 예시와 검사 방법](docs/maintenance.md) |
| 웹사이트 갱신과 문제 해결 | [GitHub Pages 배포와 복구](docs/deployment.md) · [배포 기록](https://github.com/ll7098ll/literacy-atlas/actions/workflows/pages.yml) |

---

## 📄 라이선스

저장소 소스 코드와 자체 문서는 [MIT 라이선스](./LICENSE)를 따릅니다. 교육과정 원문·교과서 인용·참고 문헌 등 외부 자료의 권리는 각 출처와 원저작자에게 있습니다.
