import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronRight, Clock, Download, Flame, Salad, Star, Users } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { RECIPE_DATA } from "@/lib/fitness/recipes-data";
import { getRecipes } from "@/lib/fitness/recipes-server";
import { DIET_LABEL, GOAL_LABEL, SITUATION_LABEL, collectionById, recipeBySlug, recipeNeighbours } from "@/lib/fitness/recipes";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return RECIPE_DATA.filter((r) => !r.hiddenByDefault).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = recipeBySlug(await getRecipes(), (await params).slug);
  if (!r) return {};
  const c = await getContent();
  const bits = [r.minutes !== undefined && `${r.minutes} min`, r.protein !== undefined && `about ${r.protein} g protein`].filter(Boolean).join(", ");
  return {
    ...pageMeta(c, {
      title: `${r.title} — ${DIET_LABEL[r.diet]} Fitness Recipe`,
      description: `${r.subtitle ?? `${r.title}: a ${DIET_LABEL[r.diet].toLowerCase()} high-protein recipe card.`}${bits ? ` ${bits}.` : ""} Ingredients and steps from Royal Fitness Club, Noida.`.slice(0, 300),
      path: `/recipes/${r.slug}`,
      image: r.image,
    }),
    // The recipe text lives on the card image, so these pages are thin for search engines until
    // the ingredients and steps are typed out. Keep them out of the index; /recipes is indexed.
    robots: { index: false, follow: true },
  };
}

export default async function RecipePage({ params }: Props) {
  const recipes = await getRecipes();
  const r = recipeBySlug(recipes, (await params).slug);
  if (!r) notFound();
  const col = collectionById(r.collection);
  const { prev, next } = recipeNeighbours(recipes, r.slug);
  const related = recipes.filter((x) => x.slug !== r.slug && x.collection === r.collection && x.diet === r.diet).slice(0, 4);
  const tags = [DIET_LABEL[r.diet], r.goal && GOAL_LABEL[r.goal], r.situation && SITUATION_LABEL[r.situation], col.title].filter(Boolean) as string[];
  const alt = `Recipe card: ${r.title}.${r.subtitle ? ` ${r.subtitle}` : ""} The card lists the ingredients and the steps.`;
  const share = `https://wa.me/?text=${encodeURIComponent(`${r.title}: high-protein recipe card ${absoluteUrl(`/recipes/${r.slug}`)}`)}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Fitness Recipes", path: "/recipes" },
            { name: r.title, path: `/recipes/${r.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Recipe",
            name: r.title,
            image: [absoluteUrl(r.image)],
            ...(r.subtitle ? { description: r.subtitle } : {}),
            author: { "@type": "Organization", name: "Royal Fitness Club" },
            recipeYield: `${r.servings} serving${r.servings > 1 ? "s" : ""}`,
            recipeCategory: col.title,
            ...(r.minutes !== undefined ? { totalTime: `PT${r.minutes}M` } : {}),
            suitableForDiet: r.diet === "veg" ? "https://schema.org/VegetarianDiet" : undefined,
            url: absoluteUrl(`/recipes/${r.slug}`),
          },
        ]}
      />
      <article className="mx-auto max-w-6xl px-4 pb-12 pt-32 sm:px-6 sm:pt-40">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-white/50">
          <Link href="/recipes" className="hover:text-brand">Fitness Recipes</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-brand">{col.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,540px)_1fr] lg:gap-12">
          <figure className="mx-auto w-full max-w-[540px]">
            <a href={r.image} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-3xl bg-black/40 ring-1 ring-white/10" aria-label={`Open the ${r.title} card full size`}>
              <Image src={r.image} alt={alt} width={r.w} height={r.h} priority sizes="(min-width: 600px) 540px, 100vw" className="h-auto w-full" />
            </a>
            <figcaption className="mt-2 text-center text-xs text-white/50">Tap the card to open it full size. Food photo is illustrative.</figcaption>
          </figure>

          <div>
            <p className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/75">{t}</span>
              ))}
              {r.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-strong px-3 py-1 text-xs font-bold text-white">
                  <Star className="h-3 w-3" aria-hidden /> Coach&apos;s pick
                </span>
              )}
            </p>
            <h1 className="font-display mt-4 text-4xl text-white sm:text-5xl">{r.title}</h1>
            {r.subtitle && <p className="mt-3 text-lg text-white/70">{r.subtitle}</p>}
            {r.note && <p className="mt-4 rounded-2xl bg-brand/10 p-4 text-white/85 ring-1 ring-brand/30">{r.note}</p>}

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="glass rounded-2xl p-4">
                <dt className="flex items-center gap-1 text-[11px] uppercase tracking-widest text-white/45"><Users className="h-3 w-3" aria-hidden /> Makes</dt>
                <dd className="mt-1 font-semibold text-white">{r.servings} serving{r.servings > 1 ? "s" : ""}</dd>
              </div>
              {r.minutes !== undefined && (
                <div className="glass rounded-2xl p-4">
                  <dt className="flex items-center gap-1 text-[11px] uppercase tracking-widest text-white/45"><Clock className="h-3 w-3" aria-hidden /> Time</dt>
                  <dd className="mt-1 font-semibold text-white">{r.minutes} min</dd>
                </div>
              )}
              {r.protein !== undefined && (
                <div className="glass rounded-2xl p-4">
                  <dt className="text-[11px] uppercase tracking-widest text-white/45">Protein*</dt>
                  <dd className="mt-1 font-semibold text-white">~{r.protein} g</dd>
                </div>
              )}
              {r.kcal !== undefined && (
                <div className="glass rounded-2xl p-4">
                  <dt className="flex items-center gap-1 text-[11px] uppercase tracking-widest text-white/45"><Flame className="h-3 w-3" aria-hidden /> Calories*</dt>
                  <dd className="mt-1 font-semibold text-white">~{r.kcal} kcal</dd>
                </div>
              )}
            </dl>
            {(r.protein !== undefined || r.kcal !== undefined) && (
              <p className="mt-2 text-xs text-white/50">*Estimate printed on the card{r.collection === "instant" ? ", once the cooked ingredients are ready" : ""}. Your brands and portions change the real number.</p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <a href={r.image} download={`${r.slug}-royal-fitness-recipe.webp`} className="btn-brand inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold">
                <Download className="h-4 w-4" aria-hidden /> Save the card
              </a>
              <a href={share} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:border-brand">
                Share on WhatsApp
              </a>
              <Link href="/nutrition" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:border-brand">
                <Salad className="h-4 w-4 text-brand" aria-hidden /> Log it in the Food Tracker
              </Link>
            </div>

            <section className="mt-8 rounded-3xl bg-ember/10 p-5 ring-1 ring-ember/30">
              <h2 className="flex items-center gap-2 font-bold text-red-300">
                <AlertTriangle className="h-5 w-5" aria-hidden /> Before you cook
              </h2>
              <p className="mt-2 text-sm text-white/80">
                Check the ingredients on the card for allergies (milk, nuts, soy, egg, fish, gluten). Recipes are general fitness food, not treatment. If you have diabetes, kidney or heart disease, are
                pregnant or take regular medicines, see your doctor or dietitian before changing your diet. Cook chicken, fish and eggs until fully done.
              </p>
            </section>

            <Link href="/diet-chart?plan=trial#order" className="glass brand-border group mt-6 flex items-center justify-between gap-4 rounded-3xl p-5">
              <span>
                <span className="text-xs font-bold uppercase tracking-widest text-brand">Want a full week like this?</span>
                <span className="mt-1 block font-bold text-white">Get your 7-day diet trial, made by our coaches</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>

        {(prev || next) && (
          <nav aria-label="More in this collection" className="mt-10 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link href={`/recipes/${prev.slug}`} className="glass flex items-center gap-3 rounded-2xl p-4 text-white hover:text-brand">
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden /> <span className="truncate">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/recipes/${next.slug}`} className="glass flex items-center justify-end gap-3 rounded-2xl p-4 text-right text-white hover:text-brand">
                <span className="truncate">{next.title}</span> <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
              </Link>
            )}
          </nav>
        )}

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-3xl text-white">More {DIET_LABEL[r.diet].toLowerCase()} {col.short.toLowerCase()} recipes</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {related.map((x) => (
                <li key={x.slug}>
                  <Link href={`/recipes/${x.slug}`} className="glass brand-border group flex h-full flex-col overflow-hidden rounded-2xl">
                    <span className="relative block aspect-[54/31] overflow-hidden bg-black/40">
                      <Image src={x.image} alt="" fill sizes="(max-width: 767px) 50vw, 260px" className="object-cover object-top" />
                    </span>
                    <span className="p-3 text-sm font-bold text-white group-hover:text-brand">{x.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-10 text-center">
          <Link href="/recipes" className="inline-flex items-center gap-2 font-semibold text-brand hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All fitness recipes
          </Link>
        </p>
      </article>
    </>
  );
}
