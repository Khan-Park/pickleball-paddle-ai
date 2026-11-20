import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ANALYTICS_NOTICE, AnalyticsNotice, BEACON_SRC, WebAnalyticsBeacon, analyticsEnabled } from "./WebAnalytics";

describe("방문 통계(T-030)", () => {
  it("token이 있고 배포용 빌드일 때만 켜진다", () => {
    expect(analyticsEnabled("abc", "production")).toBe(true);
    expect(analyticsEnabled("", "production")).toBe(false);
    expect(analyticsEnabled("   ", "production")).toBe(false);
    expect(analyticsEnabled("abc", "development")).toBe(false);
    expect(analyticsEnabled("abc", "test")).toBe(false);
  });

  it("켜지면 비콘 스크립트가 정확히 1개, Cloudflare 주소와 token으로 들어간다", () => {
    const html = renderToStaticMarkup(<WebAnalyticsBeacon token="abc123" enabled />);
    expect(html.match(/<script/g)).toHaveLength(1);
    expect(html).toContain(`src="${BEACON_SRC}"`);
    expect(html).toContain('type="module"');
    expect(html).toContain("data-cf-beacon=\"{&quot;token&quot;:&quot;abc123&quot;}\"");
  });

  it("꺼지면 비콘도 안내 문구도 없다", () => {
    expect(renderToStaticMarkup(<WebAnalyticsBeacon token="abc123" enabled={false} />)).toBe("");
    expect(renderToStaticMarkup(<AnalyticsNotice enabled={false} />)).toBe("");
  });

  it("지금 저장소의 기본값(테스트 환경)에서는 꺼져 있다", () => {
    expect(renderToStaticMarkup(<WebAnalyticsBeacon />)).toBe("");
    expect(renderToStaticMarkup(<AnalyticsNotice />)).toBe("");
  });

  it("켜지면 안내 문구가 한 줄 보이고, 하단 고정 영역이 있는 화면에서는 아래 여백을 둔다", () => {
    const html = renderToStaticMarkup(<AnalyticsNotice enabled />);
    expect(html).toContain(ANALYTICS_NOTICE);
    for (const id of ["sticky-start", "sticky-buy", "compare-tray"]) {
      expect(html).toContain(`[data-testid=${id}]`);
    }
  });

  it("안내 문구는 쿠키를 쓰지 않는다고 단정하지 않는다(쿠키 사용 여부 미확인)", () => {
    expect(ANALYTICS_NOTICE).not.toMatch(/쿠키/);
  });

  it("루트 레이아웃이 안내와 비콘을 한 번씩 넣는다", () => {
    const src = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(src.match(/<AnalyticsNotice \/>/g)).toHaveLength(1);
    expect(src.match(/<WebAnalyticsBeacon \/>/g)).toHaveLength(1);
  });

  it("하단 고정 영역의 data-testid가 실제 부품에 그대로 있다(이름이 바뀌면 여백 규칙이 조용히 깨진다)", () => {
    const files: Record<string, string> = {
      "sticky-start": "src/app/page.tsx",
      "sticky-buy": "src/components/result/StickyBuy.tsx",
      "compare-tray": "src/components/browse/CompareTray.tsx",
    };
    for (const [id, file] of Object.entries(files)) {
      expect(readFileSync(join(process.cwd(), file), "utf8")).toContain(`data-testid="${id}"`);
    }
  });
});
