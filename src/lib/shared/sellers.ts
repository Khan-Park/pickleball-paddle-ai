/**
 * 판매처 이름(T-056). 구매 주소의 도메인으로 화면에 쓸 이름을 정한다.
 * 화면 가격이 어느 판매처 값인지 밝히고, 보조 링크에 이름을 붙이는 데 쓴다. 추천 엔진은 이 파일을 쓰지 않는다(핵심 규칙 1).
 * 표에 없는 도메인이면 null(화면에서는 "판매처"로 쓴다).
 */
const SELLER_NAMES: Record<string, string> = {
  "pnpino.com": "피앤피노",
};

export function sellerName(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return SELLER_NAMES[host] ?? null;
  } catch {
    return null;
  }
}

/** 화면에 쓰는 이름. 모르는 판매처면 "판매처" */
export function sellerLabel(url: string | undefined): string {
  return sellerName(url) ?? "판매처";
}
