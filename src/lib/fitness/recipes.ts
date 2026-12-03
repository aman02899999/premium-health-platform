// Fitness Recipes: the owner's recipe cards (Royal Fitness Club, Dec 2026), shown at /recipes.
// The cards themselves carry the ingredients and steps; RECIPE_DATA holds what we filter and
// search on. Nutrition numbers are the estimates printed on each card or in the owner's index
// sheets: we show them labelled as estimates and never invent one.
// The admin panel (a client component) loads this file too, for the recipe picker.

import { RECIPE_DATA } from "./recipes-data";

export type RecipeDiet = "veg" | "egg" | "non-veg";
export type RecipeGoal = "fat-loss" | "lean-muscle-gain" | "maintenance";
export type RecipeSituation = "college" | "hostel" | "office";
export type RecipeCollectionId = "recipe-cards" | "goal" | "low-cal" | "situation" | "instant" | "quick";

export type RecipeRecord = {
  slug: string;
  title: string;
  /** The one-line description printed under the title on the card. */
  subtitle?: string;
  collection: RecipeCollectionId;
  volume: number;
  goal?: RecipeGoal;
  situation?: RecipeSituation;
  diet: RecipeDiet;
  /** Minutes, as printed (instant meals: once the cooked ingredients are ready). */
  minutes?: number;
  servings: number;
  /** Estimates printed on the card / index sheet. */
  kcal?: number;
  protein?: number;
  image: string;
  w: number;
  h: number;
  /** Lower-case words from the card's ingredient list, for search only (never shown). */
  keywords: string;
  /** Off until the admin switches it on (owner decision: beef recipes, 3 Dec 2026). */
  hiddenByDefault?: boolean;
};

/** What the admin saves in site_content.recipeEdits (Admin → Recipes). */
export type RecipeEdit = { slug: string; show: "auto" | "show" | "hide"; featured: boolean; title: string; note: string };

export type Recipe = Omit<RecipeRecord, "hiddenByDefault"> & { featured: boolean; note: string };

export const RECIPE_COLLECTIONS: { id: RecipeCollectionId; title: string; short: string; blurb: string }[] = [
  { id: "instant", title: "Instant Meals", short: "Instant", blurb: "5 to 8 minute meals for college, hostel and office days, once the basics are cooked." },
  { id: "goal", title: "Goal-Based Recipes", short: "By goal", blurb: "Pick by goal: fat loss, lean muscle gain or maintenance." },
  { id: "low-cal", title: "Lower-Calorie, High-Protein", short: "Low-cal", blurb: "Lighter plates that still bring the protein." },
  { id: "situation", title: "Situation-Based Meals", short: "No-cook & busy days", blurb: "For days you can't cook, are travelling or are short on time." },
  { id: "quick", title: "Desi Quick Cards", short: "Desi quick", blurb: "Chilla, poha, oats and chana: simple Indian breakfasts and bowls." },
  { id: "recipe-cards", title: "Recipe Cards", short: "Recipe cards", blurb: "Everyday high-protein meals, snacks, teas and shakes." },
];

export const DIET_LABEL: Record<RecipeDiet, string> = { veg: "Veg", egg: "Egg", "non-veg": "Non-veg" };
export const GOAL_LABEL: Record<RecipeGoal, string> = { "fat-loss": "Fat loss", "lean-muscle-gain": "Lean muscle gain", maintenance: "Maintenance" };
export const SITUATION_LABEL: Record<RecipeSituation, string> = { college: "College", hostel: "Hostel", office: "Office 9 to 5" };

export const collectionById = (id: RecipeCollectionId) => RECIPE_COLLECTIONS.find((c) => c.id === id)!;

const SHOW = new Set(["auto", "show", "hide"]);

/** The recipes the public sees, after the admin's edits: featured first, then in catalogue order. */
export function applyRecipeEdits(records: readonly RecipeRecord[], edits: readonly RecipeEdit[] | null | undefined): Recipe[] {
  const bySlug = new Map<string, RecipeEdit>();
  for (const e of Array.isArray(edits) ? edits : []) {
    if (e && typeof e === "object" && typeof e.slug === "string") bySlug.set(e.slug, e);
  }
  const out: Recipe[] = [];
  for (const { hiddenByDefault, ...r } of records) {
    const e = bySlug.get(r.slug);
    const show = e && SHOW.has(e.show) ? e.show : "auto";
    if (show === "hide" || (show === "auto" && hiddenByDefault)) continue;
    const title = typeof e?.title === "string" && e.title.trim() ? e.title.trim() : r.title;
    out.push({ ...r, title, featured: e?.featured === true, note: typeof e?.note === "string" ? e.note.trim() : "" });
  }
  return [...out.filter((r) => r.featured), ...out.filter((r) => !r.featured)];
}

export type RecipeFilter = {
  q?: string;
  diet?: RecipeDiet | "";
  collection?: RecipeCollectionId | "";
  goal?: RecipeGoal | "";
  situation?: RecipeSituation | "";
  /** Printed protein of 25 g or more. */
  highProtein?: boolean;
  /** Printed time of 10 minutes or less. */
  quick?: boolean;
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function filterRecipes<T extends Pick<Recipe, "title" | "keywords" | "diet" | "collection" | "goal" | "situation" | "protein" | "minutes"> & { subtitle?: string }>(list: readonly T[], f: RecipeFilter): T[] {
  const words = norm(f.q ?? "").split(" ").filter(Boolean);
  return list.filter((r) => {
    if (f.diet && r.diet !== f.diet) return false;
    if (f.collection && r.collection !== f.collection) return false;
    if (f.goal && r.goal !== f.goal) return false;
    if (f.situation && r.situation !== f.situation) return false;
    if (f.highProtein && !((r.protein ?? 0) >= 25)) return false;
    if (f.quick && !((r.minutes ?? Infinity) <= 10)) return false;
    if (words.length) {
      const hay = ` ${norm(`${r.title} ${r.subtitle ?? ""} ${r.keywords}`)} `;
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
}

export const recipeBySlug = <T extends { slug: string }>(list: readonly T[], slug: string) => list.find((r) => r.slug === slug);

/** Previous and next recipe in the same collection (catalogue order). */
export function recipeNeighbours<T extends { slug: string; collection: string }>(list: readonly T[], slug: string): { prev?: T; next?: T } {
  const me = list.find((r) => r.slug === slug);
  if (!me) return {};
  const same = list.filter((r) => r.collection === me.collection);
  const i = same.indexOf(me);
  return { prev: same[i - 1], next: same[i + 1] };
}

/** Admin save check: null when fine, else a message. Slugs must be real recipes. */
const KNOWN_SLUGS = new Set(RECIPE_DATA.map((r) => r.slug));

export function validateRecipeEdits(input: unknown, known: ReadonlySet<string> = KNOWN_SLUGS): string | null {
  if (input === undefined || input === null) return null;
  if (!Array.isArray(input)) return '"recipeEdits" must be a list';
  for (const e of input as Partial<RecipeEdit>[]) {
    if (!e || typeof e !== "object" || typeof e.slug !== "string") return "Each recipe edit needs a recipe";
    if (!known.has(e.slug)) return `Unknown recipe "${e.slug}"`;
    if (!SHOW.has(String(e.show))) return `Recipe "${e.slug}": show must be auto, show or hide`;
  }
  return null;
}
