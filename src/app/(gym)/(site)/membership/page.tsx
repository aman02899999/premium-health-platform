import type { Metadata } from "next";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { formatINR } from "@/lib/site";
import { FaqList } from "@/components/home/Blocks";
import { PlanGrid } from "@/components/home/PlanGrid";
import { PlanFinder } from "@/components/home/PlanFinder";
import { razorpayConfigured } from "@/lib/payments/razorpay";
import { SectionHeading } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { PersonalTraining } from "@/components/home/PersonalTraining";
import { applyOffer } from "@/lib/offers";
import { MEMBERSHIP_GUIDES } from "@/lib/blog/gym-choice";
import { GuideLinks } from "@/components/blog/GymChoiceExtras";
import { todayIST } from "@/lib/growth/dates";
import Link from "next/link";
import { ArrowRight, FileDown, Printer, ShieldCheck, Dumbbell, Users } from "lucide-react";
import { PlanMatrix, PlanSummaries } from "@/components/membership/PlanCompare";
import { planFaqs } from "@/lib/content/plans";


export const revalidate = 21600; // 6h: keep the ISR write budget (see src/lib/isr-budget.test.ts)

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const from = Math.min(...applyOffer(c.plans, todayIST(), c.offers).map((p) => p.price));
  return pageMeta(c, {
    title: "Gym Membership Fees in Sector 93 Noida — Single & Couple Plans",
    description: `${c.business.name} gym membership plans from ${formatINR(from)} total. Single and couple plans for 1, 3, 6, 12 and 15 months with trainer guidance and diet charts.`,
    path: "/membership",
  });
}

export default async function MembershipPage() {
  const c = await getContent();
  const plans = applyOffer(c.plans, todayIST(), c.offers);
  const policy = planFaqs(c.business);
  const faqs = c.faqs.filter((f) => ["couple", "trial", "diet", "beginner", "timings"].includes(f.id));
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Membership", path: "/membership" }]), faqJsonLd([...policy, ...faqs])]} />
      <section aria-labelledby="membership-heading" className="relative isolate overflow-hidden bg-[#080f1b] px-4 pb-16 pt-36 sm:px-6 sm:pt-44">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_15%,#344253,transparent_55%)]"/>
        <div aria-hidden className="absolute right-[-8rem] top-8 -z-10 h-[32rem] w-[32rem] rounded-full border border-[#e5c78b]/15"/>
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-[#e5c78b]">Royal Fitness / Membership</p>
          <h1 id="membership-heading" className="font-display mt-5 max-w-4xl text-5xl leading-[.95] tracking-tight text-white sm:text-7xl">Invest in your <span className="text-[#e5c78b]">strength.</span></h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">Compare current single and couple memberships, explore what each plan includes, and choose the duration that suits your routine. Your first session is free.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#membership-options" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-br from-[#f4dfb7] to-[#c49a60] px-6 py-3 text-sm font-bold text-[#101827] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Compare plans <ArrowRight aria-hidden className="h-4 w-4"/></a>
            <Link href="/?utm_source=membership&utm_medium=cta&utm_campaign=free_trial#trial" className="inline-flex min-h-12 items-center rounded-full border border-[#e5c78b]/45 px-6 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Book a free trial</Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              {icon:Dumbbell,title:"Train at Royal",description:"Find a duration that fits your schedule."},
              {icon:Users,title:"Single or couple",description:"Compare the applicable prices and benefits."},
              {icon:ShieldCheck,title:"Know before joining",description:"Read plan inclusions and membership terms."}
            ].map(item=><div key={item.title} className="rounded-2xl border border-[#e5c78b]/20 bg-gradient-to-br from-[#223145] to-[#101925] p-5 shadow-lg"><item.icon aria-hidden className="h-6 w-6 text-[#e5c78b]"/><h2 className="mt-3 font-bold text-white">{item.title}</h2><p className="mt-1 text-sm text-white/70">{item.description}</p></div>)}
          </div>
        </div>
      </section>
      <section id="membership-options" aria-labelledby="membership-options-heading" className="rfc-chapter-light mx-auto max-w-7xl scroll-mt-32 px-4 py-12 sm:px-6">
        <h2 id="membership-options-heading" className="font-display mb-6 text-center text-3xl text-white sm:text-4xl">Find your membership</h2>
        <PlanFinder plans={plans} payOnline={razorpayConfigured()} />
        <PlanGrid plans={plans} note={c.planNote} payOnline={razorpayConfigured()} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/contact#trial" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:border-brand">
            Book a free trial first
          </Link>
          <a href="/api/membership/plans-pdf" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:border-brand">
            <FileDown className="h-4 w-4" /> Plans &amp; terms (PDF)
          </a>
        </div>
        <div className="mx-auto max-w-xl text-center [&_ul]:space-y-1">
          <GuideLinks title="Still comparing gyms?" links={MEMBERSHIP_GUIDES} />
        </div>
      </section>
      {/* The detail stays one tap away instead of filling five more screens on a phone. */}
      <section className="mx-auto max-w-5xl space-y-3 px-4 pb-12 sm:px-6">
        <details className="glass group rounded-2xl px-5 py-4 open:ring-1 open:ring-brand/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white [&::-webkit-details-marker]:hidden">
            Compare every plan side by side
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand/50 text-brand transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="mt-4">
            <PlanMatrix plans={plans} />
            <p className="mt-4 text-center text-sm">
              <Link href="/membership/price-sheet" className="inline-flex items-center gap-2 text-white/70 underline hover:text-brand">
                <Printer className="h-4 w-4" /> Printable price sheet
              </Link>
            </p>
          </div>
        </details>
        <details className="glass group rounded-2xl px-5 py-4 open:ring-1 open:ring-brand/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white [&::-webkit-details-marker]:hidden">
            Which plan fits me? (in plain words)
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand/50 text-brand transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="mt-4">
            <PlanSummaries plans={plans} />
          </div>
        </details>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeading eyebrow="Plan rules" title="Usage, cancellation" highlight="& freeze" intro={<>The short version of our <Link href="/refund-policy" className="underline hover:text-brand">Refund &amp; Cancellation Policy</Link>.</>} />
        <FaqList faqs={policy} />
      </section>
      <section className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <SectionHeading eyebrow="Personal training" title="Train 1:1 with" highlight="Aman Sharma" intro="Head coach with 15+ years of experience. A plan built around your goal, and a coach at your side every session." />
        <PersonalTraining business={c.business} />
      </section>
      {faqs.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="Before you join" title="Common" highlight="questions" />
          <FaqList faqs={faqs} />
        </section>
      )}
    </>
  );
}
