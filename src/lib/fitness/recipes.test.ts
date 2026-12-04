import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { RECIPE_DATA } from "./recipes-data";
import { RECIPE_COLLECTIONS, applyRecipeEdits, filterRecipes, recipeBySlug, recipeNeighbours, validateRecipeEdits, type RecipeEdit } from "./recipes";

const all = applyRecipeEdits(RECIPE_DATA, []);

describe("recipe catalogue", () => {
  it("has the 324 unique cards from the owner's zip, each slug once", () => {
    expect(RECIPE_DATA.length).toBe(324);
    expect(new Set(RECIPE_DATA.map((r) => r.slug)).size).toBe(RECIPE_DATA.length);
  });

  it("never ships the same picture twice", () => {
    expect(new Set(RECIPE_DATA.map((r) => r.image)).size).toBe(RECIPE_DATA.length);
  });

  it("has an image file on disk for every recipe", () => {
    const missing = RECIPE_DATA.filter((r) => !existsSync(path.resolve(__dirname, "../../../public", r.image.slice(1))));
    expect(missing.map((r) => r.slug)).toEqual([]);
  });

  it("gives every recipe a title, a known collection and a diet", () => {
    for (const r of RECIPE_DATA) {
      expect(r.title.trim(), r.slug).not.toBe("");
      expect(RECIPE_COLLECTIONS.map((c) => c.id), r.slug).toContain(r.collection);
      expect(["veg", "egg", "non-veg"], r.slug).toContain(r.diet);
    }
  });

  it("marks anything with meat, fish or seafood in the title as non-veg", () => {
    const meat = /\b(chicken|fish|prawn|shrimp|tuna|salmon|cod|beef|turkey|mutton|lamb|bacon)\b/i;
    const wrong = RECIPE_DATA.filter((r) => meat.test(r.title) && r.diet !== "non-veg").map((r) => r.slug);
    expect(wrong).toEqual([]);
  });

  it("keeps beef recipes hidden by default (owner decision, 3 Dec 2026)", () => {
    const beef = RECIPE_DATA.filter((r) => /beef|cheeseburger/i.test(r.title));
    expect(beef.length).toBe(7);
    expect(beef.every((r) => r.hiddenByDefault)).toBe(true);
    expect(all.some((r) => /beef|cheeseburger/i.test(r.title))).toBe(false);
  });

  it("only uses nutrition numbers in a sane range", () => {
    for (const r of RECIPE_DATA) {
      if (r.kcal !== undefined) expect(r.kcal, r.slug).toBeGreaterThan(10), expect(r.kcal, r.slug).toBeLessThan(1500);
      if (r.protein !== undefined) expect(r.protein, r.slug).toBeGreaterThanOrEqual(0), expect(r.protein, r.slug).toBeLessThan(120);
      // Protein can't be nearly all of a meal's calories (4 kcal per gram). The "100 g protein"
      // cards failed this, so their printed numbers are left off rather than shown.
      if (r.kcal !== undefined && r.protein !== undefined) expect(r.protein * 4, r.slug).toBeLessThanOrEqual(r.kcal * 0.8);
    }
  });
});

describe("applyRecipeEdits", () => {
  const first = RECIPE_DATA.find((r) => !r.hiddenByDefault)!;
  const beef = RECIPE_DATA.find((r) => r.hiddenByDefault)!;

  it("hides, renames and features from the admin's list", () => {
    const edits: RecipeEdit[] = [{ slug: first.slug, show: "hide", featured: false, title: "", note: "" }];
    expect(applyRecipeEdits(RECIPE_DATA, edits).some((r) => r.slug === first.slug)).toBe(false);
    const renamed = applyRecipeEdits(RECIPE_DATA, [{ slug: first.slug, show: "auto", featured: true, title: "  Coach's pick  ", note: "Aman's favourite" }]);
    expect(renamed[0].slug).toBe(first.slug);
    expect(renamed[0].title).toBe("Coach's pick");
    expect(renamed[0].featured).toBe(true);
    expect(renamed[0].note).toBe("Aman's favourite");
  });

  it("lets the admin switch a hidden-by-default recipe on", () => {
    const shown = applyRecipeEdits(RECIPE_DATA, [{ slug: beef.slug, show: "show", featured: false, title: "", note: "" }]);
    expect(shown.some((r) => r.slug === beef.slug)).toBe(true);
  });

  it("ignores junk from storage instead of crashing", () => {
    const junk = [null, 5, { slug: "no-such-recipe", show: "hide" }, { show: "hide" }] as unknown as RecipeEdit[];
    expect(applyRecipeEdits(RECIPE_DATA, junk).length).toBe(all.length);
    expect(applyRecipeEdits(RECIPE_DATA, undefined).length).toBe(all.length);
  });
});

describe("filterRecipes", () => {
  it("filters by diet, collection, goal and situation", () => {
    expect(filterRecipes(all, { diet: "veg" }).every((r) => r.diet === "veg")).toBe(true);
    expect(filterRecipes(all, { collection: "instant" }).every((r) => r.collection === "instant")).toBe(true);
    expect(filterRecipes(all, { goal: "fat-loss" }).every((r) => r.goal === "fat-loss")).toBe(true);
    expect(filterRecipes(all, { situation: "hostel" }).length).toBeGreaterThan(0);
  });

  it("searches titles and ingredients, ignoring case and accents of spacing", () => {
    const paneer = filterRecipes(all, { q: "PANEER" });
    expect(paneer.length).toBeGreaterThan(5);
    expect(filterRecipes(all, { q: "zzzz-nothing" })).toEqual([]);
  });

  it("high-protein and quick toggles only keep recipes with a printed number that qualifies", () => {
    expect(filterRecipes(all, { highProtein: true }).every((r) => (r.protein ?? 0) >= 25)).toBe(true);
    expect(filterRecipes(all, { quick: true }).every((r) => (r.minutes ?? 999) <= 10)).toBe(true);
  });
});

describe("lookups", () => {
  it("finds a visible recipe and its neighbours in the same collection", () => {
    const r = all[3];
    expect(recipeBySlug(all, r.slug)?.slug).toBe(r.slug);
    const n = recipeNeighbours(all, r.slug);
    expect(n.prev?.collection ?? r.collection).toBe(r.collection);
    expect(n.next?.collection ?? r.collection).toBe(r.collection);
    expect(recipeBySlug(all, "nope")).toBeUndefined();
  });
});

describe("validateRecipeEdits", () => {
  it("accepts a missing list and a good list, rejects bad shapes", () => {
    expect(validateRecipeEdits(undefined)).toBeNull();
    expect(validateRecipeEdits([{ slug: RECIPE_DATA[0].slug, show: "hide", featured: false, title: "", note: "" }])).toBeNull();
    expect(validateRecipeEdits("x")).toMatch(/list/);
    expect(validateRecipeEdits([{ slug: "no-such", show: "hide", featured: false, title: "", note: "" }])).toMatch(/no-such/);
    expect(validateRecipeEdits([{ slug: RECIPE_DATA[0].slug, show: "maybe", featured: false, title: "", note: "" }])).toMatch(/show/i);
  });
});
