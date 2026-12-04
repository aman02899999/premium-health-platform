"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Flame, Search, Star, X } from "lucide-react";
import {
  DIET_LABEL,
  GOAL_LABEL,
  RECIPE_COLLECTIONS,
  SITUATION_LABEL,
  filterRecipes,
  type Recipe,
  type RecipeCollectionId,
  type RecipeDiet,
  type RecipeGoal,
  type RecipeSituation,
} from "@/lib/fitness/recipes";

export type RecipeCard = Pick<Recipe, "slug" | "title" | "subtitle" | "collection" | "diet" | "goal" | "situation" | "minutes" | "kcal" | "protein" | "image" | "keywords" | "featured">;

const PAGE = 24;

const DIET_DOT: Record<RecipeDiet, string> = { veg: "bg-emerald-400", egg: "bg-amber-300", "non-veg": "bg-red-400" };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
        active ? "border-brand bg-brand-strong text-white" : "border-white/15 text-white/75 hover:border-brand hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export function RecipeExplorer({ recipes }: { recipes: RecipeCard[] }) {
  const [q, setQ] = useState("");
  const [diet, setDiet] = useState<RecipeDiet | "">("");
  const [collection, setCollection] = useState<RecipeCollectionId | "">("");
  const [goal, setGoal] = useState<RecipeGoal | "">("");
  const [situation, setSituation] = useState<RecipeSituation | "">("");
  const [highProtein, setHighProtein] = useState(false);
  const [quick, setQuick] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(
    () => filterRecipes(recipes, { q, diet, collection, goal, situation, highProtein, quick }),
    [recipes, q, diet, collection, goal, situation, highProtein, quick],
  );
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const r of recipes) c.set(r.collection, (c.get(r.collection) ?? 0) + 1);
    return c;
  }, [recipes]);

  const reset = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };
  const anyFilter = q || diet || collection || goal || situation || highProtein || quick;
  const pickCollection = (id: RecipeCollectionId | "") =>
    reset(() => {
      setCollection(id);
      if (id !== "goal") setGoal("");
      if (id !== "instant") setSituation("");
    });

  return (
    <div>
      <div className="glass brand-border rounded-3xl p-4 sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search recipes</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => reset(() => setQ(e.target.value))}
            placeholder="Search: paneer, oats, chicken, chilla…"
            className="field w-full rounded-full py-3 pl-12 pr-4"
          />
        </label>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Diet">
          <Chip active={!diet} onClick={() => reset(() => setDiet(""))}>All</Chip>
          {(Object.keys(DIET_LABEL) as RecipeDiet[]).map((d) => (
            <Chip key={d} active={diet === d} onClick={() => reset(() => setDiet(diet === d ? "" : d))}>
              <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${DIET_DOT[d]}`} aria-hidden />
              {DIET_LABEL[d]}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-white/10" aria-hidden />
          <Chip active={highProtein} onClick={() => reset(() => setHighProtein(!highProtein))}>25 g+ protein</Chip>
          <Chip active={quick} onClick={() => reset(() => setQuick(!quick))}>10 min or less</Chip>
        </div>

        <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Collection">
          <Chip active={!collection} onClick={() => pickCollection("")}>All collections</Chip>
          {RECIPE_COLLECTIONS.filter((c) => counts.get(c.id)).map((c) => (
            <Chip key={c.id} active={collection === c.id} onClick={() => pickCollection(collection === c.id ? "" : c.id)}>
              {c.short} <span className="ml-1 text-white/45">{counts.get(c.id)}</span>
            </Chip>
          ))}
        </div>

        {collection === "goal" && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Goal">
            {(Object.keys(GOAL_LABEL) as RecipeGoal[]).map((g) => (
              <Chip key={g} active={goal === g} onClick={() => reset(() => setGoal(goal === g ? "" : g))}>{GOAL_LABEL[g]}</Chip>
            ))}
          </div>
        )}
        {collection === "instant" && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Situation">
            {(Object.keys(SITUATION_LABEL) as RecipeSituation[]).map((s) => (
              <Chip key={s} active={situation === s} onClick={() => reset(() => setSituation(situation === s ? "" : s))}>{SITUATION_LABEL[s]}</Chip>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-white/60" aria-live="polite">
          {list.length} {list.length === 1 ? "recipe" : "recipes"}
        </p>
        {anyFilter && (
          <button
            type="button"
            onClick={() =>
              reset(() => {
                setQ("");
                setDiet("");
                setCollection("");
                setGoal("");
                setSituation("");
                setHighProtein(false);
                setQuick(false);
              })
            }
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            <X className="h-4 w-4" /> Clear filters
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="glass mt-4 rounded-3xl p-8 text-center text-white/70">No recipe matches that. Try one word, like &ldquo;paneer&rdquo; or &ldquo;oats&rdquo;.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {list.slice(0, shown).map((r, i) => (
            <li key={r.slug}>
              <Link href={`/recipes/${r.slug}`} className="glass brand-border group flex h-full flex-col overflow-hidden rounded-2xl sm:rounded-3xl">
                <span className="relative block aspect-[54/31] overflow-hidden bg-black/40">
                  <Image
                    src={r.image}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 300px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    priority={i < 4}
                  />
                  {r.featured && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-strong px-2 py-0.5 text-[11px] font-bold text-white">
                      <Star className="h-3 w-3" aria-hidden /> Coach&apos;s pick
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col p-3 sm:p-4">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/55">
                    <span className={`inline-block h-2 w-2 rounded-full ${DIET_DOT[r.diet]}`} aria-hidden />
                    {DIET_LABEL[r.diet]}
                    {r.goal ? ` · ${GOAL_LABEL[r.goal]}` : r.situation ? ` · ${SITUATION_LABEL[r.situation]}` : ""}
                  </span>
                  <span className="mt-1 text-[15px] font-bold leading-snug text-white group-hover:text-brand sm:text-base">{r.title}</span>
                  <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-xs text-white/60">
                    {r.minutes !== undefined && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {r.minutes} min
                      </span>
                    )}
                    {r.protein !== undefined && <span>~{r.protein} g protein</span>}
                    {r.kcal !== undefined && (
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5" aria-hidden /> ~{r.kcal} kcal
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {shown < list.length && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-brand rounded-full px-6 py-3 font-bold">
            Show more ({list.length - shown} left)
          </button>
        </div>
      )}
    </div>
  );
}
