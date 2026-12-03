import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { getRecipes } from "@/lib/fitness/recipes-server";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { PageHero } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { DietTools } from "@/components/recipes/DietTools";
import { RecipeExplorer, type RecipeCard } from "@/components/recipes/RecipeExplorer";

export async function generateMetadata(): Promise<Metadata> {
  const [c, recipes] = await Promise.all([getContent(), getRecipes()]);
  return pageMeta(c, {
    title: "Fitness Recipes — High-Protein Veg, Egg & Non-Veg Meals",
    description: `${recipes.length} free high-protein recipe cards from Royal Fitness Club: instant hostel and office meals, fat-loss and muscle-gain plates, desi breakfasts. Filter by veg, egg or non-veg.`,
    path: "/recipes",
  });
}

export default async function RecipesPage() {
  const recipes = await getRecipes();
  const cards: RecipeCard[] = recipes.map(({ slug, title, subtitle, collection, diet, goal, situation, minutes, kcal, protein, image, keywords, featured }) => ({
    slug, title, subtitle, collection, diet, goal, situation, minutes, kcal, protein, image, keywords, featured,
  }));
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Health Hub", path: "/health-hub" }, { name: "Fitness Recipes", path: "/recipes" }]),
          { "@context": "https://schema.org", "@type": "CollectionPage", name: "Fitness Recipes", url: absoluteUrl("/recipes"), numberOfItems: recipes.length },
        ]}
      />
      <PageHero
        eyebrow="Fitness recipes"
        title="Protein wala khana,"
        highlight="made simple"
        intro={`${recipes.length} recipe cards from our coaches: quick hostel and office meals, fat-loss and muscle-gain plates, desi breakfasts. Tap any card for the full recipe.`}
      />
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <DietTools current="/recipes" />
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <RecipeExplorer recipes={cards} />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <p className="glass flex gap-3 rounded-3xl p-6 text-sm text-white/70">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <span>
              Calories and protein are estimates printed on each card. Brands and portions change the real numbers, so check your labels. Food photos are illustrative. If you have diabetes, kidney
              disease, a food allergy, are pregnant or take regular medicines, ask your doctor or dietitian before you change your diet.
            </span>
          </p>
          <Link href="/diet-chart?plan=trial#order" className="glass brand-border group flex flex-col justify-between gap-3 rounded-3xl p-6">
            <span>
              <span className="text-xs font-bold uppercase tracking-widest text-brand">Want it planned for you?</span>
              <span className="mt-1 block text-xl font-bold text-white">Get a 7-day diet trial made around your food</span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
              Start my trial <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
