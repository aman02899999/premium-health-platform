"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ExternalLink, Star } from "lucide-react";
import { RECIPE_DATA } from "@/lib/fitness/recipes-data";
import { DIET_LABEL, RECIPE_COLLECTIONS, collectionById, filterRecipes, type RecipeCollectionId, type RecipeEdit } from "@/lib/fitness/recipes";

const BLANK = (slug: string): RecipeEdit => ({ slug, show: "auto", featured: false, title: "", note: "" });
const isBlank = (e: RecipeEdit) => e.show === "auto" && !e.featured && !e.title.trim() && !e.note.trim();

/**
 * Admin → Recipes. Every recipe card in one searchable list: hide or show it, mark it as a
 * coach's pick (shown first), rename it, or add a short note under the title. Only changed rows
 * are saved (site_content.recipeEdits); "Auto" means the card shows as shipped.
 */
export function RecipesEditor({ edits, onChange }: { edits: RecipeEdit[]; onChange: (v: RecipeEdit[]) => void }) {
  const [q, setQ] = useState("");
  const [collection, setCollection] = useState<RecipeCollectionId | "">("");
  const [changedOnly, setChangedOnly] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(40);

  const bySlug = useMemo(() => new Map(edits.map((e) => [e.slug, e])), [edits]);
  const rows = useMemo(() => {
    const list = filterRecipes(RECIPE_DATA, { q, collection });
    return changedOnly ? list.filter((r) => bySlug.has(r.slug)) : list;
  }, [q, collection, changedOnly, bySlug]);

  const visible = RECIPE_DATA.filter((r) => {
    const e = bySlug.get(r.slug);
    return e?.show === "show" || (e?.show !== "hide" && !r.hiddenByDefault);
  }).length;

  const update = (slug: string, patch: Partial<RecipeEdit>) => {
    const next = { ...(bySlug.get(slug) ?? BLANK(slug)), ...patch };
    const rest = edits.filter((e) => e.slug !== slug);
    onChange(isBlank(next) ? rest : [...rest, next]);
  };

  return (
    <section className="rounded-2xl bg-coal p-5 ring-1 ring-white/10 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-white">Fitness Recipes</h2>
          <p className="mt-1 max-w-2xl text-sm text-white/50">
            {visible} of {RECIPE_DATA.length} recipe cards are live at /recipes. Hide one, switch one on, mark a coach&apos;s pick (shown first), rename it or add a short note. Beef cards start hidden.
            Press Save at the top when you&apos;re done.
          </p>
        </div>
        <a href="/recipes" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          View page <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <input className="field min-w-[12rem] flex-1" type="search" placeholder="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search recipes" />
        <select className="field w-auto" value={collection} onChange={(e) => setCollection(e.target.value as RecipeCollectionId | "")} aria-label="Collection">
          <option value="">All collections</option>
          {RECIPE_COLLECTIONS.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input type="checkbox" checked={changedOnly} onChange={(e) => setChangedOnly(e.target.checked)} /> Changed only ({edits.length})
        </label>
      </div>

      <ul className="mt-4 divide-y divide-white/10">
        {rows.slice(0, limit).map((r) => {
          const e = bySlug.get(r.slug) ?? BLANK(r.slug);
          const live = e.show === "show" || (e.show !== "hide" && !r.hiddenByDefault);
          return (
            <li key={r.slug} className="py-3">
              <div className="flex items-center gap-3">
                <Image src={r.image} alt="" width={48} height={60} sizes="48px" className={`h-[60px] w-12 shrink-0 rounded object-cover object-top ${live ? "" : "opacity-40"}`} />
                <button type="button" onClick={() => setOpen(open === r.slug ? null : r.slug)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate font-semibold text-white">{e.title.trim() || r.title}</span>
                  <span className="block truncate text-xs text-white/45">
                    {DIET_LABEL[r.diet]} · {collectionById(r.collection).title}
                    {r.hiddenByDefault ? " · hidden by default" : ""}
                    {live ? "" : " · not live"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => update(r.slug, { featured: !e.featured })}
                  aria-pressed={e.featured}
                  title="Coach's pick (shown first)"
                  className={`rounded-full p-2 ${e.featured ? "text-amber-300" : "text-white/30 hover:text-white/60"}`}
                >
                  <Star className="h-5 w-5" fill={e.featured ? "currentColor" : "none"} />
                </button>
                <select className="field w-auto py-1.5 text-sm" value={e.show} onChange={(ev) => update(r.slug, { show: ev.target.value as RecipeEdit["show"] })} aria-label={`Show ${r.title}`}>
                  <option value="auto">Auto</option>
                  <option value="show">Show</option>
                  <option value="hide">Hide</option>
                </select>
              </div>
              {open === r.slug && (
                <div className="mt-3 grid gap-3 pl-[3.75rem] sm:grid-cols-2">
                  <label className="text-sm text-white/70">
                    New title (blank = as printed)
                    <input className="field mt-1" value={e.title} placeholder={r.title} onChange={(ev) => update(r.slug, { title: ev.target.value })} />
                  </label>
                  <label className="text-sm text-white/70">
                    Short note under the title
                    <input className="field mt-1" value={e.note} placeholder="e.g. Aman's go-to after leg day" onChange={(ev) => update(r.slug, { note: ev.target.value })} />
                  </label>
                  <a href={`/recipes/${r.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand hover:underline">
                    Open recipe page
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 40)} className="mt-4 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:border-brand">
          Show more ({rows.length - limit} left)
        </button>
      )}
      {rows.length === 0 && <p className="mt-4 text-sm text-white/50">No recipe matches.</p>}
    </section>
  );
}
