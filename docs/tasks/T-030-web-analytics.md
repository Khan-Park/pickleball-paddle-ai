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
- [ ] 토큰이 있으면 빌드 결과의 모든 HTML(`out/**/*.html`)에 비콘이 정확히 1번 있다(테스트 또는 빌드 검사)
- [ ] 토큰이 비어 있으면 비콘이 없다(테스트)
- [ ] 비콘 주소는 `https://static.cloudflareinsights.com/beacon.min.js` 하나다. 다른 외부 스크립트는 늘지 않는다
- [ ] 안내 문구가 사용자가 정한 위치에 있고, 대가 표시(D-022)의 위치·순서를 바꾸지 않는다(기존 affiliate-notice 테스트 통과)
- [ ] 위 "미확인" 항목의 확인 결과가 이 카드에 있다. 못 푼 것은 "미확인"으로 남긴다
- [ ] `npm run check` 통과, `npm run build` 통과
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
