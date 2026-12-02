import { describe, expect, it } from "vitest";
import { websiteIntent } from "./website-intent";

const home = "https://example.com/";
describe("website intent analytics", () => {
  it("distinguishes trial, membership, coaching and library interest", () => {
    expect(websiteIntent("#trial", home)).toEqual({intent:"trial",surface:"/"});
    expect(websiteIntent("/join?plan=annual",home)?.intent).toBe("membership");
    expect(websiteIntent("/health/premium?utm_campaign=global",home)?.intent).toBe("coaching");
    expect(websiteIntent("/library",home)?.intent).toBe("library");
  });
  it("does not send query strings or private URLs", () => {
    expect(websiteIntent("/membership?email=private@example.com", home)).toEqual({intent:"membership",surface:"/"});
    expect(websiteIntent("/membership","https://example.com/admin")).toBeNull();
    expect(websiteIntent("/account/orders",home)).toBeNull();
    expect(websiteIntent("https://other.example/membership",home)).toBeNull();
  });
  it("recognizes an international enquiry and programme selection", () => {
    const page = home+"health/premium";
    expect(websiteIntent("/health/consultation",page)?.intent).toBe("coaching");
    expect(websiteIntent("/diet-chart?plan=trial#order",page)?.intent).toBe("coaching");
  });
});
