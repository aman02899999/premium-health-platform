import type { Metadata } from "next";
import Link from "next/link";
import { AddToCart } from "@/components/library/AddToCart";
import { PageHero } from "@/components/ui/Section";
import { getContent } from "@/lib/content/store";
import { librarySigningConfigured, uploadedBookSlugs } from "@/lib/library/storage";
import { TRANSFORMATION_BUNDLE } from "@/lib/library/transformation-bundle";
import { razorpayConfigured } from "@/lib/payments/razorpay";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await getContent(), {
    title: TRANSFORMATION_BUNDLE.title,
    description: "A four-week PDF guide with gym and home workouts, Indian meal ideas and printable trackers.",
    path: `/library/${TRANSFORMATION_BUNDLE.slug}`,
  });
}

export default async function TransformationBundlePage() {
  const bundle = TRANSFORMATION_BUNDLE;
  const available = razorpayConfigured() && librarySigningConfigured()
    && await uploadedBookSlugs().then((slugs) => slugs.has(bundle.slug)).catch(() => false);

  return (
    <>
      <PageHero eyebrow="Premium Library" title={bundle.title} intro="Build a four-week routine you can follow at the gym or at home." />
      <section className="mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-6">
        <Link href="/library" className="text-sm font-semibold text-brand underline">Browse the Premium Library</Link>
        <div className="glass brand-border mt-5 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl text-white">Inside the {bundle.pages}-page PDF</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/75">
            <li>Gym and home A/B workouts with warm-up and progression guidance</li>
            <li>Seven days of Indian meal ideas and four recipes</li>
            <li>Five printable worksheets for planning and tracking your routine</li>
          </ul>
          <p className="mt-6 text-sm text-white/65">Introductory price</p>
          <p className="font-display mb-5 text-3xl text-white">₹{bundle.price}</p>
          {available ? (
            <AddToCart id={bundle.slug} buyLabel={`Buy PDF · ₹${bundle.price}`} />
          ) : (
            <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">This PDF is currently unavailable for purchase.</p>
          )}
        </div>
      </section>
    </>
  );
}
