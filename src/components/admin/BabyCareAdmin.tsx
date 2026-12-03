"use client";

/* eslint-disable @next/next/no-img-element -- small static thumbnails in the admin */
import { AGE_BANDS, BABY_CARDS, artSrc } from "@/health/data/baby-care";
import { DEFAULT_BABY_CARE, readBabyCare, type BabyCareSettings } from "@/lib/content/baby-care-settings";

/**
 * Admin → Baby Care. Hide or show any of the 48 caregiver cards, add a notice at the top of
 * /health/baby-care, and name the paediatrician who reviewed the section. Saved with "Save".
 */
export function BabyCareAdmin({ value, onChange }: { value: BabyCareSettings | undefined; onChange: (v: BabyCareSettings) => void }) {
  const s = readBabyCare(value ?? DEFAULT_BABY_CARE);
  const toggle = (n: number) =>
    onChange({ ...s, hiddenCards: s.hiddenCards.includes(n) ? s.hiddenCards.filter((x) => x !== n) : [...s.hiddenCards, n].sort((a, b) => a - b) });
  const input = "w-full rounded-lg bg-black/40 px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-brand";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-white/80">
          Medically reviewed by
          <input className={`${input} mt-1`} value={s.reviewer} maxLength={160} placeholder="Dr Name, MD (Paediatrics), reg. no." onChange={(e) => onChange({ ...s, reviewer: e.target.value })} />
          <span className="mt-1 block text-xs text-white/45">Only after a paediatrician has read the whole section and agreed to be named. Empty = the site says &ldquo;Not yet medically reviewed&rdquo;.</span>
        </label>
        <label className="block text-sm text-white/80">
          Notice at the top
          <input className={`${input} mt-1`} value={s.notice} maxLength={280} placeholder="e.g. Free baby growth check at the gym this Sunday" onChange={(e) => onChange({ ...s, notice: e.target.value })} />
          <span className="mt-1 block text-xs text-white/45">One line. Empty = hidden.</span>
        </label>
      </div>
      <p className="text-sm text-white/60">
        {48 - s.hiddenCards.length} of 48 cards are shown. Untick a card to hide it from the site.
      </p>
      {AGE_BANDS.map((band) => (
        <fieldset key={band.slug}>
          <legend className="mb-2 text-sm font-semibold text-white">{band.label}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BABY_CARDS.filter((c) => c.band === band.slug).map((c) => {
              const shown = !s.hiddenCards.includes(c.n);
              return (
                <label key={c.n} className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 ring-1 ${shown ? "bg-white/5 ring-white/15" : "bg-black/30 opacity-60 ring-white/5"}`}>
                  <input type="checkbox" checked={shown} onChange={() => toggle(c.n)} className="h-4 w-4 accent-brand" />
                  <img src={artSrc(c)} alt="" width={40} height={40} className="h-10 w-10 rounded object-cover" loading="lazy" />
                  <span className="text-xs leading-tight text-white/85">{c.n}. {c.title}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
