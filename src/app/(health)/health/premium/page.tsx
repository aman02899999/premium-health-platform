import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Crown, Dumbbell, Globe2, MapPin, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { GlobalGlobe } from "@/components/home/GlobalGlobe";
import { SITE } from "@/health/lib/site";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/health/components/ui";
import { DIET_PLANS } from "@/lib/growth/config";
import { nurtureBusiness } from "@/lib/growth/daily";

export const revalidate = 86400; // 1 day: keep the ISR write budget (see src/lib/isr-budget.test.ts)

const title = "Online Fitness & Nutrition Coaching | Royal Fitness Club";
const description = "Explore personalised Indian nutrition and workout coaching from Royal Fitness Club. Compare programmes or enquire about remote coaching, payment options and check-in timings from your country.";
const canonical = SITE.url + "/health/premium";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: { type: "website", url: canonical, title, description, siteName: "Royal Fitness Club", locale: "en_IN", images: [{url: "/opengraph-image", width: 1200, height: 630, alt: "Royal Fitness Club"}] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
};

// Where the visit came from, so Growth → Leads and Razorpay notes show the health site sent it.
const utm = (medium: string) => `utm_source=health&utm_medium=${medium}&utm_campaign=premium`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function PremiumPage() {
  const biz = await nurtureBusiness().catch(() => null);
  const trial = DIET_PLANS.find((p) => p.trial)!;
  const programmes = DIET_PLANS.filter((p) => p.months > 0);
  const wa = biz?.whatsapp || "918851830081";
  const coach = biz?.coach || "Coach Aman Sharma";
  const gym = biz?.name || "Royal Fitness Club";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/health" },
          { "@type": "ListItem", position: 2, name: "Online coaching", item: canonical }
        ] },
        { "@context": "https://schema.org", "@type": "Service", "@id": canonical + "#service",
          name: "Online fitness and nutrition coaching", description, url: canonical,
          serviceType: "Personal fitness and nutrition coaching",
          provider: { "@type": "Organization", name: gym, url: SITE.url },
          availableChannel: { "@type": "ServiceChannel", serviceUrl: canonical }
        }
      ]} />
      <Breadcrumbs items={[{ label: "Home", href: "/health" }, { label: "Premium" }]} />

      <div className="relative isolate mt-3 overflow-hidden rounded-[2rem] border border-[#e5c78b]/30 bg-[#080f1b] p-6 text-white shadow-2xl sm:p-10 lg:p-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_20%,#354961,transparent_60%)]"/>
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-[28rem] w-[28rem] rounded-full border border-[#e5c78b]/20"/>
        <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 -z-10 h-[22rem] w-[22rem] rounded-full border border-[#e5c78b]/10"/>
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]"><div>
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#e5c78b]"><Crown className="h-4 w-4" /> Premium · by {gym}</p>
        <h1 className="font-display mt-6 max-w-4xl text-5xl font-black leading-[.98] tracking-tight sm:text-6xl lg:text-7xl">Your goals.<br/><span className="text-[#e5c78b]">Your personal coaching plan.</span></h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80">
          Train from home or at your gym. {coach} builds personal Indian diet and workout plans around your goals, food preferences and routine. Our free guides remain free. Outside India? Ask about availability, payment options and check-in timings before purchasing.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/diet-chart?plan=trial&${utm("hero")}#order`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-br from-[#f4dfb7] to-[#c49a60] px-6 py-3 text-sm font-bold text-[#101827] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <Zap className="h-4 w-4" /> Try 7 days for {inr(trial.priceRupees)}
          </Link>
          <Link href={`/diet-chart?plan=3m&${utm("hero")}#order`} className="inline-flex min-h-12 items-center rounded-full border border-[#e5c78b]/40 px-6 py-3 text-sm font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            See the 3-month plan
          </Link>
        </div>
        <p className="mt-3 text-xs text-white/75">Prices in INR. Delivered as a PDF on WhatsApp and email. One trial per person. International payment availability is not guaranteed.</p>
        <Link href={`/health/consultation?${utm("international")}`} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border border-sky-300/50 px-5 py-3 text-sm font-bold text-sky-100 hover:bg-sky-500/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><Globe2 className="h-4 w-4" /> Ask about international coaching <ArrowRight aria-hidden className="h-4 w-4"/></Link>
        </div><GlobalGlobe /></div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-3xl border border-[#e5c78b]/45 bg-gradient-to-br from-[#29384a] via-[#172333] to-[#101925] p-6 text-white shadow-xl sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#e5c78b]">Start here</p>
            <h2 className="mt-1 text-xl font-black">{trial.name} · {inr(trial.priceRupees)}</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {[
                "Your calories, protein, carbs and fat worked out from your body analysis",
                "A 7-day Indian diet chart in katori, roti and spoon measures",
                "A workout week matched to your diet",
                "Grocery list and a daily tracker",
                "A Day-7 review with your coach",
                "Built around your health conditions and food preference",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c78b]" /> {f}</li>
              ))}
            </ul>
            <Link href={`/diet-chart?plan=trial&${utm("trial_card")}#order`} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#e5c78b] px-5 py-3 text-sm font-bold text-[#101827] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Start my 7-day trial
            </Link>
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900">
            <h2 className="text-lg font-black">Full coaching programmes</h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">Your routine and needs can change over time. These programmes include check-ins to review progress and adjust your plan where appropriate.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {programmes.map((p) => (
                <Link
                  key={p.id}
                  href={`/diet-chart?plan=${p.id}&${utm("programme")}#order`}
                  className={`relative rounded-2xl border p-5 shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 ${p.popular ? "border-amber-400 bg-amber-50/60 dark:bg-amber-950/20" : "border-stone-200 dark:border-stone-700"}`}
                >
                  {p.popular && <span className="absolute -top-2.5 right-3 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase text-stone-900">Featured plan</span>}
                  <p className="font-bold">{p.name}</p>
                  <p className="mt-1 text-2xl font-black">{inr(p.priceRupees)}</p>
                  <p className="text-xs text-stone-600 dark:text-stone-300">{inr(Math.round(p.priceRupees / (p.months * 30)))} a day · {p.checkIns} check-ins</p>
                  <p className="mt-2 text-xs text-stone-600 dark:text-stone-300">{p.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">View plan <ArrowRight aria-hidden className="h-4 w-4"/></span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-gradient-to-br from-stone-900 to-stone-800 p-6 text-white">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-300"><MapPin className="h-4 w-4" /> In Noida? Train with us</p>
            <h2 className="mt-1 text-xl font-black">{gym}, Sector 93</h2>
            <p className="mt-2 text-sm text-white/75">
              AC gym with certified trainers, personal training and fat-loss and muscle-gain programmes.
              {biz?.membershipFrom ? ` Membership from ${inr(biz.membershipFrom)} a month.` : ""} Your first session is a free trial.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/membership?${utm("gym")}`} className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-stone-900"><Dumbbell className="h-4 w-4" /> Membership plans</Link>
              <Link href={`/contact?${utm("gym")}`} className="rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10">Book a free trial</Link>
              <a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi, I found you on the health site. I'd like to know about personal training.")}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/25 px-4 py-2 text-sm font-bold hover:bg-white/10">Ask about personal training</a>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-800 dark:bg-emerald-950/30">
            <h3 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-600" /> Our promise</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700 dark:text-stone-300">
              <li>Every calculator and guide on this site stays free</li>
              <li>Your plan is made by a person, not copied from a template</li>
              <li>Herbs and supplements are suggested only as support, never instead of your medicines</li>
              <li>Secure payment through Razorpay</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900">
            <h3 className="flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-amber-500" /> Not sure which plan?</h3>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">Message {coach} on WhatsApp with your goal and we&apos;ll suggest the right one.</p>
            <a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi, I'm on the health site. Which diet plan suits me?")}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Ask on WhatsApp</a>
          </div>
        </aside>
      </div>
    </div>
  );
}
