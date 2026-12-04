// Which Reel videos in public/social/reels are already posted and can stay out of the site image.
//
// A SPECIAL_REELS video is only fetched by Meta on its own day (specialReel(today) in
// social/automation.ts), so once that day has passed the file is dead weight in every container
// copy Google stores (Dec 2026: ~600 MB of Reels in each deploy). The repo keeps every file; only
// the image built for Cloud Run leaves the old ones out. Pure, so it is tested without a disk.

export type ReelRef = { date: string; video: string };

/** India date (YYYY-MM-DD) `days` after `date`. */
export function addIsoDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Today in India as YYYY-MM-DD. */
export function indiaToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}

/**
 * Files (names inside public/social/reels) safe to leave out: every Reel that uses the file was
 * dated more than `graceDays` ago. A file that no Reel lists is kept, because something else may
 * link to it.
 */
export function postedReelFiles(reels: ReelRef[], today: string, graceDays = 2): string[] {
  const cutoff = addIsoDays(today, -graceDays);
  const lastUse = new Map<string, string>();
  for (const r of reels) {
    const m = /^\/social\/reels\/([^/]+)$/.exec(r.video);
    if (!m) continue;
    const prev = lastUse.get(m[1]);
    if (!prev || r.date > prev) lastUse.set(m[1], r.date);
  }
  return [...lastUse].filter(([, date]) => date < cutoff).map(([file]) => file).sort();
}
