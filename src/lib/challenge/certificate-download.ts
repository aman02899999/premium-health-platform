// Certificate image links and headers. `?download=1` makes the server send the PNG as an
// attachment, which in-app browsers (Instagram, Facebook) honour when they ignore <a download>.
// One hour of caching, so a cancelled certificate stops showing within the hour.
const safe = (code: string) => code.replace(/[^A-Za-z0-9-]/g, "");

export const certificateFileName = (code: string) => `royal-certificate-${safe(code)}.png`;

export const certificateImageUrl = (code: string, download = false) =>
  `/api/challenge/certificate/${encodeURIComponent(code)}${download ? "?download=1" : ""}`;

export function certificateImageHeaders(code: string, download: boolean): Record<string, string> {
  const h: Record<string, string> = { "Cache-Control": "public, max-age=3600" };
  if (download) h["Content-Disposition"] = `attachment; filename="${certificateFileName(code)}"`;
  return h;
}
