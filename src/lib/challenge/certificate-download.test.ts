import { describe, expect, it } from "vitest";
import { certificateImageUrl, certificateImageHeaders, certificateFileName } from "./certificate-download";

describe("certificate download", () => {
  it("names the file after the code", () => {
    expect(certificateFileName("RFC-6248F346")).toBe("royal-certificate-RFC-6248F346.png");
  });
  it("builds the view and download URLs", () => {
    expect(certificateImageUrl("RFC-1A2B3C4D")).toBe("/api/challenge/certificate/RFC-1A2B3C4D");
    expect(certificateImageUrl("RFC-1A2B3C4D", true)).toBe("/api/challenge/certificate/RFC-1A2B3C4D?download=1");
  });
  it("asks the browser to save the file only when download is asked for", () => {
    expect(certificateImageHeaders("RFC-1A2B3C4D", false)["Content-Disposition"]).toBeUndefined();
    expect(certificateImageHeaders("RFC-1A2B3C4D", true)["Content-Disposition"]).toBe('attachment; filename="royal-certificate-RFC-1A2B3C4D.png"');
    expect(certificateImageHeaders("RFC-1A2B3C4D", true)["Cache-Control"]).toBe("public, max-age=86400");
  });
  it("keeps odd characters out of the header", () => {
    expect(certificateImageHeaders('RFC-1"\r\nX', true)["Content-Disposition"]).toBe('attachment; filename="royal-certificate-RFC-1X.png"');
  });
});
