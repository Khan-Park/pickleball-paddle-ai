# T-030 방문 통계(Cloudflare Web Analytics)와 안내 문구

## 목표
배포본에 Cloudflare Web Analytics 비콘(방문을 세는 작은 스크립트)을 넣어, 넣은 날부터 페이지별 방문 수와 유입 경로가 쌓이게 한다. 쿠키 없는 방식을 우선한다는 phase2 M3 계획(docs/plan/phase2.md 4장 "사용 측정")을 따르고, 방문 통계를 쓴다는 안내 문구를 함께 넣는다.

## 왜 지금
- 링크를 주변에 공유했지만 방문을 확인할 곳이 없다. 사이트는 Worker 코드 없이 정적 파일만 올린 구성이라(wrangler.jsonc) Cloudflare의 Metrics·Observability 화면이 비어 있다(2026-11-20 사용자 확인)
- 통계는 넣은 날부터만 쌓이고, 그 전의 방문은 되살릴 수 없다

## 확인한 사실(2026-11-20, 메인이 원문 열람)
- 설치 방법: https://developers.cloudflare.com/web-analytics/get-started/
  - Cloudflare 프록시를 거치지 않는 사이트는 대시보드 Web Analytics → Add a site → 호스트 이름 입력 → JS 스니펫 복사 → 페이지의 `</body>` 앞에 넣는다
  - 자동 설치는 "프록시되는 사이트"와 "Pages 프로젝트"용이다. 우리는 Workers(workers.dev)라 직접 넣는 방식으로 본다
- 페이지 이동 집계: https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/
  - 화면을 새로 고치지 않는 이동(Next.js의 페이지 전환)도 자동으로 센다. 끄는 옵션(`"spa": false`)이 있다
  - 스니펫 형태: `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "..."}'>`
- 개인정보: https://developers.cloudflare.com/web-analytics/about/ 에 "visitors' personal data"를 수집·이용하지 않는다는 문장이 있다

- FAQ(https://developers.cloudflare.com/web-analytics/faq/, 2026-11-20 열람)
  - 주소의 쿼리(`?` 뒤)는 기록하지 않는다("do not log query strings")
  - 데이터는 지난 6개월까지 볼 수 있다
  - 사용자 정의 이벤트는 아직 지원하지 않는다
  - 계정당 사이트 10개가 기본 한도다
- 우리 주소에는 답변이 없다: 답변은 sessionStorage에만 있고, 주소에 값이 붙는 곳은 `/shared?p=제품id`뿐이다(2026-11-20 코드 확인)

## 미확인(구현 중 확인하고 결과를 이 카드에 적는다)
- 쿠키·기기 저장소를 쓰는지
  - FAQ와 Cloudflare 쿠키 목록 페이지(fundamentals/reference/policies-compliances/cloudflare-cookies)에 Web Analytics 관련 언급이 없다
  - 비콘을 실제로 띄운 뒤 브라우저의 쿠키·저장소를 직접 확인한다
- 국내 법상 안내 의무와 문구 범위(법적 판단은 하지 않는다. 전문가 확인 필요, m2.5-redesign.md의 로컬 저장 안내 문제와 함께)

## 사용자가 할 일
1. Cloudflare 대시보드 → Web Analytics → Add a site → `pickleball-paddle-ai.paddlefit.workers.dev` 입력 → 나온 스니펫의 `token` 값을 알려 준다(페이지에 그대로 공개되는 값이라 비밀값이 아니다)
2. 안내 문구의 위치와 표현을 고른다(아래 "정할 것")
3. 병합 후 push → 배포 후 사이트를 몇 번 열어 보고 대시보드에 방문이 잡히는지 확인한다

## 정할 것(구현 전에 사용자가 고른다)
- **안내 위치**: 모든 화면 아래에 한 줄(사용자 결정 2026-11-20)
  - 지금은 공통 아래쪽 영역이 없고, 결과·둘러보기·저장·공유받은 추천 화면에만 따로 있다
- **문구 초안**: "방문 통계를 위해 Cloudflare Web Analytics를 사용합니다. 쿠키를 쓰지 않고, 개인을 알아볼 수 있는 정보는 모으지 않습니다."
  - 쿠키 부분은 위 미확인이 풀린 뒤에만 쓴다

## 구현 방향
- **비콘 넣는 위치**: 루트 레이아웃(`src/app/layout.tsx`)에 한 번 넣는다
  - Next.js 16의 스크립트 넣는 방법은 `node_modules/next/dist/docs/`에서 먼저 읽고 정한다
- **토큰**: `src/lib/shared/site.ts`에 상수로 둔다
  - 비어 있으면 비콘을 넣지 않는다
  - 개발 서버(`npm run dev`)에서는 넣지 않는다. 내 측정이 통계에 섞이지 않게 하기 위해서다
- **화면 이동 집계**: 기본값(켜짐)을 그대로 둔다

## 수용 기준
- [x] 토큰이 있으면 빌드 결과의 모든 HTML(`out/**/*.html`)에 비콘이 정확히 1번 있다(테스트 또는 빌드 검사)
- [x] 토큰이 비어 있으면 비콘이 없다(테스트)
- [x] 비콘 주소는 `https://static.cloudflareinsights.com/beacon.min.js` 하나다. 다른 외부 스크립트는 늘지 않는다
- [x] 안내 문구가 사용자가 정한 위치에 있고, 대가 표시(D-022)의 위치·순서를 바꾸지 않는다(기존 affiliate-notice 테스트 통과)
- [x] 위 "미확인" 항목의 확인 결과가 이 카드에 있다. 못 푼 것은 "미확인"으로 남긴다
- [x] `npm run check` 통과, `npm run build` 통과
- [ ] (사람 확인) 배포 후 대시보드에 방문이 잡힌다
- [ ] (사람 확인) 시작 화면 Lighthouse를 휴대전화 모드로 다시 잰다. 히어로 사진 재측정과 함께 하고, 결과는 docs/deploy.md에 기록한다

## 건드릴 파일
- `src/app/layout.tsx`, `src/lib/shared/site.ts`, 안내 문구가 들어갈 화면 부품, 관련 테스트
- `docs/deploy.md`(설치 기록), `docs/decisions.md`(결정 한 줄), 이 카드

## 건드리지 말 것
- 추천 엔진(`src/lib/recommend`), `data/`, 구매 링크와 대가 표시의 위치·문구
- 답변 저장 방식(sessionStorage)과 공유 주소 형식(`/shared?p=`)
- 새 패키지 설치(스크립트 태그 하나라 필요 없음)

## 하지 않는 것
- 질문 완료 수, 구매 링크 클릭 수 같은 행동 측정: 이 비콘으로는 보이지 않는다. 클릭은 M3 쿠팡 파트너스(T-029) 화면에서 보고, 그 밖의 이벤트 측정은 따로 정한다
- 지난 방문 되살리기: 방법이 없다

## 참고
- docs/plan/phase2.md 4장 M3 "사용 측정", docs/plan/m2.5-redesign.md(로컬 저장과 개인정보), docs/deploy.md, wrangler.jsonc, CLAUDE.md 핵심 규칙 3·6

## 결과 (2026-11-20, token 받기 전 구현)
- `src/components/site/WebAnalytics.tsx`
  - 비콘: `<script type="module" defer src=…beacon.min.js data-cf-beacon='{"token":…}'>`
  - 안내 한 줄: `<footer data-testid="analytics-notice">`
  - 켜는 조건 `analyticsEnabled`: token이 있고 배포용 빌드일 때만
- 루트 레이아웃: 화면 내용 뒤에 안내, `</body>` 앞에 비콘을 한 번씩 넣었다
- token 상수 `WEB_ANALYTICS_TOKEN`은 `src/lib/shared/site.ts`에 있고 **지금은 비어 있다**. 그래서 배포해도 비콘과 안내는 아직 나오지 않는다. token을 받으면 이 값만 넣는다
- 하단 고정 영역이 있는 화면에서는 안내가 가려지지 않게 아래 여백을 둔다(`body:has(...)`)
  - 시작 화면 고정 버튼: 1024px 미만에서 6rem
  - 결과 화면 구매 버튼: 1024px 미만에서 9rem
  - 둘러보기 비교함: 모든 폭에서 10rem
  - 각 화면의 기존 빈 공간은 그대로 둬서, 안내 위에 빈 공간이 조금 생긴다
- Next.js 문서(`node_modules/next/dist/docs/01-app/02-guides/scripts.md`, `03-api-reference/02-components/script.md`)를 읽었다
  - `next/script` 기본값(afterInteractive)은 HTML이 아니라 브라우저에서 끼워 넣는다
  - Cloudflare 안내대로 HTML에 바로 들어가는 일반 `<script>`(모듈, 화면 그리기를 막지 않음)를 골랐다
- 테스트 8개(`WebAnalytics.test.tsx`)
  - 켜는 조건, 비콘 1개·주소·token, 꺼졌을 때 없음, 지금 기본값은 꺼짐
  - 안내 문구에 쿠키 단정이 없음, 레이아웃에 각 1번
  - 여백 규칙이 가리키는 data-testid가 실제 부품에 있음
- 검사: `npm run check` 610개 통과
- 임시 token 빌드로 확인한 뒤 되돌림. 값 `LOCAL-CHECK-ONLY`는 커밋하지 않았다
  - `npm run build` 통과
  - HTML 8개 모두 비콘 `<script>` 1개(`grep '<script[^>]*beacon.min.js'`). 같은 주소가 React 데이터에도 한 번 더 글자로 들어 있지만 스크립트 태그가 아니다
- 로컬 화면 확인(정적 서버, 375px, 임시 token)
  - 시작 화면: 안내 글자 아래 끝 716px < 고정 버튼 위 끝 735px
  - 둘러보기(비교함 3개): 안내 글자 아래 끝 652px < 비교함 위 끝 674px
  - 결과 화면은 같은 방식이라 열어 보지 않았다(여백 9rem > 기존 빈 공간 8rem)
- 쿠키·저장소 확인(같은 로컬 화면)
  - 비콘 스크립트와 전송(`cloudflareinsights.com/cdn-cgi/rum`)이 일어난 뒤 우리 사이트의 `document.cookie`는 빈 값, localStorage·sessionStorage에 비콘이 만든 키는 없다
  - Cloudflare 쪽 도메인에 쿠키를 두는지는 응답 헤더를 볼 수 없어 **미확인**이다. 그래서 안내 문구에 "쿠키를 쓰지 않는다"는 넣지 않았다
- 남은 일
  - 사용자가 token을 알려 주면 상수에 넣고, 검사·빌드를 돌리고, 커밋한다
  - 배포 후 대시보드 확인과 Lighthouse 재측정(사람 확인 2개)

## token 반영 (2026-11-23)
- 사용자가 Cloudflare에서 받은 스니펫을 전달함
  - 스니펫 형태: `type='module'`, 주소 `https://static.cloudflareinsights.com/beacon.min.js`, `data-cf-beacon` 안의 token
  - 우리 비콘과 같고, 다른 것은 `defer`뿐이다. 모듈 스크립트에는 효과가 없다
- token을 `WEB_ANALYTICS_TOKEN`에 넣었다. 페이지에 공개되는 값이다
- `npm run check` 610개 통과, `npm run build` 통과
- 빌드 결과 HTML 8개 모두 이 token의 비콘 `<script>` 1개와 안내 한 줄 1개가 있다
- 남은 사람 확인: 병합·push·배포 후 대시보드에 방문이 잡히는지, 시작 화면 Lighthouse 재측정

