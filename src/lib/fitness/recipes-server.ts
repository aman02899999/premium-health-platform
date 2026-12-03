import "server-only";
import { getContent } from "@/lib/content/store";
import { RECIPE_DATA } from "./recipes-data";
import { applyRecipeEdits, type Recipe } from "./recipes";

/** The recipes the public sees right now: the catalogue with the admin's edits applied. */
export async function getRecipes(): Promise<Recipe[]> {
  const c = await getContent();
  return applyRecipeEdits(RECIPE_DATA, c.recipeEdits);
}
