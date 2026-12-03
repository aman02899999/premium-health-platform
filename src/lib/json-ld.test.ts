import { describe, expect, it } from "vitest";
import { ldJson } from "./json-ld";

describe("ldJson", () => {
  it("can't be broken out of with a closing script tag", () => {
    const out = ldJson({ reviewBody: "Great book </script><img src=x onerror=alert(1)>" });
    expect(out).not.toContain("</script");
    expect(out).not.toContain("<");
    expect(JSON.parse(out).reviewBody).toBe("Great book </script><img src=x onerror=alert(1)>");
  });
});
