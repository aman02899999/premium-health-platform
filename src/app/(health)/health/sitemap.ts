import type { MetadataRoute } from "next";
import { SITE } from "@/health/lib/site";
import { DISEASES } from "@/health/data/diseases-index";
import { diseaseIndexable, referenceIndexable } from "@/health/lib/content-quality";
import { HERBS } from "@/health/data/herbs";
import { MEDICINES } from "@/health/data/medicines";
import { FOODS } from "@/health/data/nutrition";
import { LAB_TESTS, SYMPTOMS } from "@/health/data/clinical";
import { ARTICLES, PRODUCTS, AYURVEDA_TOPICS } from "@/health/data/editorial";
import { BLOG_CATEGORIES } from "@/health/data/blog-enrichment";
import { getSeedNews } from "@/health/data/news";
import { POSTS } from "@/health/data/posts-index.generated";
import { postPath } from "@/health/lib/post-types";
import { approvedDiseaseSlugs } from "@/health/lib/disease-reviews";
import { DIGITAL_PRODUCTS, BUSINESS_LISTINGS } from "@/health/lib/monetization/config";
import { YOGA_POSES } from "@/health/data/yoga-poses";
import { AGE_BANDS } from "@/health/data/baby-care";

const STATIC_ROUTES = [
  "", "/health/diseases", "/health/solutions", "/health/herbs", "/health/medicines", "/health/nutrition", "/health/diet", "/health/recipes",
  "/health/lab-tests", "/health/symptoms", "/health/ayurveda", "/health/homeopathy", "/health/blog", "/health/news",
  "/health/products", "/health/health-calculators", "/health/health-calculators/pregnancy-due-date-calculator", "/health/health-calculators/ovulation-calculator", "/health/health-calculators/bmi-calculator", "/health/health-calculators/calorie-calculator", "/health/health-calculators/body-fat-calculator", "/health/search", "/health/yoga", "/health/womens-health",
  "/health/mens-health", "/health/child-health", "/health/mental-wellness", "/health/about", "/health/contact",
  "/health/privacy", "/health/terms", "/health/disclaimer", "/health/affiliate-disclosure",
  // Unique India pages — SEO important
  "/health/thali-builder", "/health/millet-swap", "/health/india-risk", "/health/yoga-timer", "/health/meditation", "/health/yoga/poses", "/health/ritucharya",
  "/health/herb-interaction", "/health/barcode-scanner", "/health/child-growth", "/health/health-qa", "/health/baby-care", "/health/baby-care/vaccines",
  "/health/live-advisory", "/health/dosha-meals", "/health/fasting-planner", "/health/hinglish-search",
  "/health/nutrition-tracker", "/health/workout-builder", "/health/food-database", "/health/health-search",
  "/health/drug-lookup", "/health/exercises",
  // Marketing / earning — pro
  "/health/premium", "/health/deals", "/health/lead", "/health/referral",
  "/health/blog/search", "/health/blog/author", "/health/blog/guides",
  // Monetization pages (order and purchase help pages are robots-disallowed, so not listed)
  "/health/store",
  "/health/providers",
  "/health/newsletter",
  "/health/consultation",
  "/health/partner-with-us",
  "/health/advertise",
  // Developer platform pages are noindex and left out on purpose (owner, 27 Nov 2026).
];

// lastmod only where a real date exists. Stamping every URL with the time of the request told
// search engines that 300+ pages changed on every crawl, so they learn to ignore the signal.
// Listing pages take the date of their newest guide; reference pages without a date get none.
// Rebuilt daily so pages a doctor approves in Admin reach every server (an approval also refreshes
// this file at once on the server that saved it).
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const approved = new Set(await approvedDiseaseSlugs());
  const dates = [...ARTICLES.map((a) => a.updatedAt), ...POSTS.map((p) => p.lastReviewed)].filter(Boolean).sort();
  const newest = dates[dates.length - 1];
  const newestHi = POSTS.filter((p) => p.lang === "hi").map((p) => p.lastReviewed).sort().pop();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => {
    const url = r === "" ? `${SITE.url}/health` : `${SITE.url}${r}`;
    const isRoot = r === "";
    const isBlog = r === "" || r.startsWith("/health/blog");
    const isHigh = ["/health/diseases", "/health/blog", "/health/news", "/health/solutions", "/health/thali-builder", "/health/millet-swap", "/health/health-qa", "/health/health-search"].includes(r);
    return {
      url,
      ...(isBlog && newest ? { lastModified: newest } : {}),
      changeFrequency: isRoot ? "daily" : isHigh ? "daily" : "weekly",
      priority: isRoot ? 1 : isHigh ? 0.9 : 0.7,
    } as MetadataRoute.Sitemap[0];
  });

  const push = (base: string, slugs: string[], priority = 0.8, freq: "daily" | "weekly" | "monthly" = "monthly") => {
    for (const s of slugs) {
      entries.push({ url: `${SITE.url}${base}/${s}`, changeFrequency: freq, priority });
    }
  };

  // Template-only disease pages are noindex until rewritten, so they are not listed.
  push("/health/diseases", DISEASES.map((d) => d.slug).filter((s) => diseaseIndexable(s) || approved.has(s)), 0.85, "weekly");
  // Short reference pages stay out until expanded (content-quality.ts THIN_SECTIONS).
  push("/health/herbs", HERBS.map((h) => h.slug), 0.75, "monthly");
  push("/health/yoga/poses", YOGA_POSES.map((p) => p.slug), 0.7, "monthly");
  push("/health/baby-care", AGE_BANDS.map((b) => b.slug), 0.75, "monthly");
  push("/health/medicines", MEDICINES.map((m) => m.slug).filter((x) => referenceIndexable("medicines", x)), 0.75, "monthly");
  push("/health/nutrition", FOODS.map((f) => f.slug).filter((x) => referenceIndexable("nutrition", x)), 0.7, "monthly");
  push("/health/lab-tests", LAB_TESTS.map((l) => l.slug).filter((x) => referenceIndexable("lab-tests", x)), 0.7, "monthly");
  push("/health/symptoms", SYMPTOMS.map((s) => s.slug).filter((x) => referenceIndexable("symptoms", x)), 0.7, "monthly");
  // Guides and long-form posts, dated by their last update; posts list their Hindi version too.
  for (const a of ARTICLES) {
    const hi = POSTS.find((p) => p.lang === "hi" && p.slug === a.slug);
    const en = `${SITE.url}/health/blog/${a.slug}`;
    entries.push({
      url: en,
      lastModified: a.updatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
      ...(hi ? { alternates: { languages: { "en-IN": en, "hi-IN": `${SITE.url}${postPath("hi", a.slug)}` } } } : {}),
    });
  }
  for (const p of POSTS.filter((x) => x.lang === "hi")) {
    entries.push({ url: `${SITE.url}${postPath("hi", p.slug)}`, lastModified: p.lastReviewed, changeFrequency: "weekly", priority: 0.85, alternates: { languages: { "hi-IN": `${SITE.url}${postPath("hi", p.slug)}`, "en-IN": `${SITE.url}${postPath("en", p.slug)}` } } });
  }
  if (POSTS.some((x) => x.lang === "hi")) entries.push({ url: `${SITE.url}/hi/health/blog`, ...(newestHi ? { lastModified: newestHi } : {}), changeFrequency: "weekly", priority: 0.8 });
  push("/health/products", PRODUCTS.map((p) => p.slug).filter((x) => referenceIndexable("products", x)), 0.6, "monthly");
  push("/health/ayurveda", AYURVEDA_TOPICS.map((a) => a.slug).filter((x) => referenceIndexable("ayurveda", x)), 0.7, "monthly");
  // Monetization — store, affiliate, providers
  push("/health/store", DIGITAL_PRODUCTS.filter((p) => p.active).map((p) => p.slug), 0.75, "weekly");
  // AUDIT FIX (defect #3): /affiliate-products/{slug} has no route — every one of
  // those URLs 404'd for crawlers. Affiliate products are listed on /affiliate-products
  // (kept below) and their canonical detail pages live at /products/{slug}, which are
  // already emitted from /products above. Legacy URLs 308-redirect via next.config.ts.
  push("/health/providers", BUSINESS_LISTINGS.filter((p) => p.active).map((p) => p.slug), 0.6, "monthly");

  // News briefings — date-keyed slugs that rotate daily, so they are emitted per request.
  const newsSlugs = getSeedNews()
    .map((n) => n.slug)
    .filter((s): s is string => Boolean(s));
  push("/health/news", newsSlugs, 0.7, "daily");

  // Blog categories
  for (const cat of BLOG_CATEGORIES) {
    entries.push({
      url: `${SITE.url}/health/blog/category/${encodeURIComponent(cat.toLowerCase().replace(/\s+/g, "-"))}`,
      ...(newest ? { lastModified: newest } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  // Blog latest/trending filters (for SEO discovery)
  entries.push(
    { url: `${SITE.url}/health/blog/latest`, ...(newest ? { lastModified: newest } : {}), changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE.url}/health/blog/trending`, ...(newest ? { lastModified: newest } : {}), changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE.url}/health/blog/category`, ...(newest ? { lastModified: newest } : {}), changeFrequency: "weekly", priority: 0.8 }
  );

  // Duplicate <loc> entries are an SEO defect — emit each URL exactly once.
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
