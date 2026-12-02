import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { isDbConfigured } from "@/health/db";
import { loadLogo } from "@/lib/og";
import { SITE_URL } from "@/lib/site";
import { CERT_SIZE, CertificateArt } from "@/lib/challenge/certificate-art";
import { certificate } from "@/lib/challenge/store";
import { certificateImageHeaders } from "@/lib/challenge/certificate-download";

// The Certificate of Achievement as a PNG (A4 landscape ratio) people can download and share.
// The QR opens the public verify page, so an edited image can be checked against our record.
// Wording: "Certificate of Achievement", never "certified" (no accreditation).
const FONTS = join(process.cwd(), "src/lib/social/fonts");
const font = (f: string) => readFile(join(FONTS, f));

export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  if (!isDbConfigured) return new Response("Not found", { status: 404 });
  const cert = await certificate(code);
  if (!cert) return new Response("Not found", { status: 404 });
  // A cancelled certificate has no image to download; the verify page explains why.
  if (cert.revoked) return new Response("This certificate was cancelled", { status: 410, headers: { "Cache-Control": "no-store" } });
  const verifyUrl = `${SITE_URL}/challenge/certificate/${cert.code}`;
  const [logo, qr, cinzel, vibes, inter, interBold] = await Promise.all([loadLogo(), QRCode.toDataURL(verifyUrl, { margin: 1, width: 300 }), font("cinzel-latin-700-normal.woff"), font("great-vibes-latin-400-normal.woff"), font("inter-medium.ttf"), font("inter-extrabold.ttf")]);
  const issued = new Date(cert.issuedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  return new ImageResponse(
    <CertificateArt name={cert.name} level={cert.level} month={cert.month} correct={cert.correct} verifyUrl={verifyUrl} code={cert.code} issued={issued} logo={logo} qr={qr} />,
    {
      ...CERT_SIZE,
      fonts: [
        { name: "Cinzel", data: cinzel, weight: 700 },
        { name: "Great Vibes", data: vibes, weight: 400 },
        { name: "Inter", data: inter, weight: 500 },
        { name: "Inter", data: interBold, weight: 800 },
      ],
      headers: certificateImageHeaders(cert.code, new URL(req.url).searchParams.get("download") === "1"),
    },
  );
}
