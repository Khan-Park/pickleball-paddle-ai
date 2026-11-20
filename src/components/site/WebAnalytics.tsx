import { WEB_ANALYTICS_TOKEN } from "@/lib/shared/site";

/**
 * 방문 통계(T-030, Cloudflare Web Analytics). 비콘은 페이지별 방문 수·유입 경로만 센다.
 * - 주소의 쿼리는 기록하지 않는다고 Cloudflare FAQ에 있다. 답변은 주소가 아니라 sessionStorage에 있다
 * - token이 있고 배포용 빌드일 때만 넣는다. 개발 서버의 확인 방문이 통계에 섞이지 않게 한다
 * - 안내 문구는 비콘이 켜져 있을 때만 보인다(쓰지 않는 통계를 쓴다고 적지 않는다)
 */
export const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

export const ANALYTICS_NOTICE = "방문 통계를 위해 Cloudflare Web Analytics를 사용합니다. 방문자 개인을 알아볼 수 있는 정보는 수집하지 않는 방식입니다.";

export function analyticsEnabled(token: string = WEB_ANALYTICS_TOKEN, env: string | undefined = process.env.NODE_ENV): boolean {
  return token.trim() !== "" && env === "production";
}

/** 루트 레이아웃 </body> 앞에 한 번 둔다. HTML에 바로 들어가고, 모듈 스크립트라 화면 그리기를 막지 않는다 */
export function WebAnalyticsBeacon({ token = WEB_ANALYTICS_TOKEN, enabled = analyticsEnabled(token) }: { token?: string; enabled?: boolean }) {
  if (!enabled) return null;
  return <script type="module" defer src={BEACON_SRC} data-cf-beacon={JSON.stringify({ token })} />;
}

/**
 * 모든 화면 아래 한 줄 안내(사용자 결정 2026-11-20). 레이아웃에서 화면 내용 뒤에 둔다.
 * 하단 고정 버튼·비교함이 있는 화면에서는 그 높이만큼 아래 여백을 줘서 가려지지 않게 한다.
 */
export function AnalyticsNotice({ enabled = analyticsEnabled() }: { enabled?: boolean }) {
  if (!enabled) return null;
  return (
    <footer
      data-testid="analytics-notice"
      className="mx-auto w-full max-w-xl px-5 pt-2 pb-6 text-caption leading-relaxed text-muted lg:max-w-6xl lg:px-8 max-lg:[body:has([data-testid=sticky-start])_&]:pb-24 max-lg:[body:has([data-testid=sticky-buy])_&]:pb-36 [body:has([data-testid=compare-tray])_&]:pb-40"
    >
      <p>{ANALYTICS_NOTICE}</p>
    </footer>
  );
}
