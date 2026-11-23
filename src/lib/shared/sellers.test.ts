import { describe, expect, it } from "vitest";
import paddles from "../../../data/paddles.json";
import { sellerLabel, sellerName } from "./sellers";

describe("판매처 이름(T-056)", () => {
  it("도메인으로 이름을 정하고, www는 무시한다", () => {
    expect(sellerName("https://pnpino.com/products/x")).toBe("피앤피노");
    expect(sellerName("https://www.pnpino.com/products/x")).toBe("피앤피노");
  });

  it("모르는 도메인·빈 값·잘못된 주소는 '판매처'로 쓴다", () => {
    expect(sellerName("https://shop.example.com/x")).toBeNull();
    expect(sellerLabel("https://shop.example.com/x")).toBe("판매처");
    expect(sellerLabel(undefined)).toBe("판매처");
    expect(sellerLabel("not a url")).toBe("판매처");
  });

  it("지금 데이터의 구매 링크는 모두 이름이 있는 판매처다(새 판매처를 넣으면 이름 표도 채운다)", () => {
    const list = (Array.isArray(paddles) ? paddles : (paddles as { paddles: unknown[] }).paddles) as { id: string; purchase?: { url: string } }[];
    const unnamed = list.filter((p) => p.purchase && sellerName(p.purchase.url) === null).map((p) => p.id);
    expect(unnamed).toEqual([]);
  });
});
