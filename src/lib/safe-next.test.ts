import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-next";

const SITE = "https://www.royalfitnesclub.in";
const leaves = (next: string) => new URL(safeNextPath(next, "/account"), SITE).origin !== SITE;

describe("safeNextPath", () => {
  it("keeps the site's own paths, with query and hash", () => {
    expect(safeNextPath("/library/desi-reset?x=1#buy", "/account")).toBe("/library/desi-reset?x=1#buy");
    expect(safeNextPath("/health/profile", "/account")).toBe("/health/profile");
  });

  it("falls back for empty, absolute and protocol-relative values", () => {
    for (const v of [null, undefined, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"]) {
      expect(safeNextPath(v as string, "/account")).toBe("/account");
    }
  });

  it("refuses tab, newline and backslash tricks that the URL parser would turn into //", () => {
    for (const v of ["/\t/evil.example", "/\n/evil.example", "/\r/evil.example", "/%09/../\t/evil.example", "/\\/evil.example", "/./\\evil.example"]) {
      expect(leaves(v)).toBe(false);
    }
    expect(safeNextPath("/\t/evil.example", "/account")).toBe("/account");
  });
});
