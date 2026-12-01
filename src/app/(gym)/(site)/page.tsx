import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { hiGymLanguages } from "@/lib/content/hindi-gym";
import { ArrowRight, BadgeCheck, Cctv, Clock, DoorOpen, Dumbbell, Globe2, MapPin, Phone, Salad, Snowflake, Star, Users } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { HUB } from "@/lib/hub";
import { faqJsonLd } from "@/lib/seo";
import { formatTime, hoursDays, fullAddress, publishedPosts, telHref, whatsappHref } from "@/lib/site";
import { HeroOfferCard } from "@/components/home/HeroOfferCard";
import { SmartImage } from "@/components/ui/SmartImage";
import { heroOffer } from "@/lib/hero-offer";
import { PlanGrid } from "@/components/home/PlanGrid";
import { ImmersiveShowcase } from "@/components/home/ImmersiveShowcase";
import { FitnessHelp } from "@/components/home/FitnessHelp";
import { FitnessOnboarding } from "@/components/home/FitnessOnboarding";
import { PlanFinder } from "@/components/home/PlanFinder";
import { razorpayConfigured } from "@/lib/payments/razorpay";
import { Gallery3D } from "@/components/home/Gallery3D";
import { LeadForm } from "@/components/home/LeadForm";
import { FaqList, RatingBadge } from "@/components/home/Blocks";
import { PROGRAM_GUIDES } from "@/lib/content/program-guides";
import { Icon } from "@/components/Icon";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { TiltCard } from "@/components/ui/TiltCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { PortalOverlay } from "@/components/portal/PortalOverlay";
import { shopOpen } from "@/lib/shop/server";
import { applyOffer } from "@/lib/offers";
import { faqsWithOffer } from "@/lib/content/ai-facts";
import { todayIST } from "@/lib/growth/dates";

import { PORTAL_BOOT } from "@/lib/portal";
import { isDbConfigured } from "@/health/db";
import { approvedReviews } from "@/lib/reviews/store";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { SocialVideos } from "@/components/social/SocialVideos";
import { QuickLinks } from "@/components/home/QuickLinks";
import { resolveQuickLinks } from "@/lib/quick-links";

export const revalidate = 21600; // 6h: keep the ISR write budget (see src/lib/isr-budget.test.ts)

/** Same canonical as the layout, plus the Hindi version of this page (/hi/gym) for hreflang. */
export const metadata: Metadata = {
  description: "Join Royal Fitness Club in Sector 93, Noida for strength training, cardio and personal coaching. Book a free gym trial or explore online coaching.",
  alternates: { canonical: SITE_URL, languages: hiGymLanguages() },
};

const DEFAULT_HERO_IMAGE = "/gallery/royal-fitness-hero-web.webp";
const FOUNDER_HERO_IMAGE = "/gallery/aman-sharma-royal-fitness-gym.webp";

const FACILITIES = [
  { icon: Snowflake, title: "Fully Air-Conditioned", text: "Train hard even in peak Noida summer." },
  { icon: BadgeCheck, title: "Certified Trainers", text: "Qualified coaches correcting form on the floor." },
  { icon: Cctv, title: "CCTV Secured", text: "Safe for everyone, morning to late evening." },
  { icon: Dumbbell, title: "Strength + Cardio", text: "Free weights, machines and cardio in one place." },
  { icon: Salad, title: "Diet Guidance", text: "Indian veg & non-veg meal plans that fit home food." },
  { icon: DoorOpen, title: "Emergency Exit", text: "Clearly marked exits and a safety-first setup." },
];

export default async function HomePage() {
  const [c, storeOpen] = await Promise.all([getContent(), shopOpen()]);
  const b = c.business;
  const posts = publishedPosts(c).slice(0, 3);
  const wa = whatsappHref(b);
  // Verified reviews from members and plan clients (see /reviews); the admin's own testimonials otherwise.
  const reviews = isDbConfigured ? (await approvedReviews(3).catch(() => [])) : [];
  const plans = applyOffer(c.plans, todayIST(), c.offers);
  const faqs = faqsWithOffer(c.faqs, plans);
  const offer = heroOffer(plans);
  const quickTiles = resolveQuickLinks(c.quickLinks, plans);
  const heroImage = c.hero.image || DEFAULT_HERO_IMAGE;
  const conceptHero = heroImage === DEFAULT_HERO_IMAGE;
  const founderHero = heroImage === FOUNDER_HERO_IMAGE;
  const founder = c.trainers.find((t) => /founder/i.test(t.role))?.name ?? "Aman Sharma";

  return (
    <>
      {/* Optional chooser (?portal=1); ordinary visitors land directly on the gym page. */}
      <script dangerouslySetInnerHTML={{ __html: PORTAL_BOOT }} />
      <PortalOverlay gymName={b.name} storeOpen={storeOpen} />
      <JsonLd data={faqJsonLd(faqs)} />

      {/* ---------- HERO ---------- */}
      {/* The lightweight hero image loads independently of the interactive studio. */}
      <section aria-label="Royal Fitness Club" className="relative isolate min-h-[100svh] overflow-hidden bg-[#080f1a]">
        <div className={`absolute inset-x-0 top-0 -z-20 h-[48svh] lg:inset-y-0 lg:left-auto lg:h-auto ${conceptHero ? "lg:w-full" : "lg:w-[66%]"}`}>
          <SmartImage src={heroImage} alt={founderHero ? `${founder}, founder and head coach, training at ${b.name}` : ""} priority sizes={conceptHero ? "100vw" : "(min-width: 1024px) 66vw, 100vw"} className={`rfc-cinematic-photo ${conceptHero ? "object-[80%_25%] lg:object-right" : "object-[center_25%] saturate-[.85] contrast-[1.08]"}`} />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(0deg,var(--color-ink)_38%,rgba(6,17,28,.55)_62%,rgba(6,17,28,.15)_100%)] lg:bg-[linear-gradient(90deg,var(--color-ink)_0%,var(--color-ink)_40%,rgba(6,17,28,.7)_56%,rgba(6,17,28,.1)_80%,rgba(6,17,28,.35)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-56 bg-gradient-to-t from-ink to-transparent lg:block" />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_15%,#d6ab6630,transparent_42%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[4%] hidden w-px bg-gradient-to-b from-transparent via-[#d6ab6650] to-transparent lg:block" />
        <div aria-hidden className="pointer-events-none absolute right-[6%] top-[20%] hidden h-[60%] w-[35%] rounded-[50%] border border-[#d6ab6620] lg:block" />
        <span aria-hidden className="hero-93 pointer-events-none absolute -z-10 hidden select-none lg:block">93</span>

        <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-28 pt-[27svh] sm:px-6 lg:justify-center lg:pb-24 lg:pt-40">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.3em] text-[#e5c78b]"><span aria-hidden className="h-px w-8 bg-[#e5c78b]"/>Royal Fitness / Performance Club</div>
            <Reveal>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/40 bg-black/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-brand backdrop-blur">
                <MapPin className="h-3.5 w-3.5" /> {c.hero.eyebrow}
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.94] tracking-[-.045em] text-white [text-shadow:0_8px_32px_#0007]">
                {c.hero.title}
                <br />
                <span className="bg-gradient-to-br from-[#fff0c9] via-[#d9b879] to-[#9e7546] bg-clip-text text-transparent">{c.hero.highlight}</span>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-6 max-w-xl text-lg text-white/75 sm:text-xl">{c.hero.subtitle}</p>
            </Reveal>
            <Reveal delay={300} className="mt-6 flex flex-wrap gap-3 lg:mt-9">
              <Link href="#trial" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f4dfb7] via-[#e5c78b] to-[#c49a60] px-7 py-4 text-base font-bold text-[#101827] shadow-[0_12px_40px_-15px_#e5c78b] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                {c.hero.primaryCta} <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/membership" className="glass inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-semibold text-white hover:ring-1 hover:ring-brand/60">
                {c.hero.secondaryCta}
              </Link>
            </Reveal>
            <Link href="/health/premium?utm_source=homepage&utm_medium=hero&utm_campaign=global_coaching" className="mt-4 inline-flex items-center gap-2 rounded-full border border-sky/40 bg-ink/60 px-5 py-3 text-sm font-bold text-sky hover:border-sky focus-visible:outline-2 focus-visible:outline-sky"><Globe2 aria-hidden className="h-4 w-4" /> Online coaching from home <ArrowRight aria-hidden className="h-4 w-4" /></Link>
            <Reveal delay={400} className="mt-6 lg:mt-10">
              <RatingBadge value={b.rating.value} count={b.rating.count} source={b.rating.source} href={/google/i.test(b.rating.source) ? b.googleMapsUrl : undefined} />
            </Reveal>
          </div>
          {offer && <HeroOfferCard offer={offer} />}
          {founderHero && <p className="pointer-events-none absolute right-6 top-36 hidden text-sm text-white/80 lg:block">{founder}, founder &amp; head coach</p>}
        </div>
      </section>

      {/* ---------- STATS ---------- */}
      <section className="relative z-10 -mt-10 px-4 sm:px-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-white/10 rounded-3xl border border-[#d6ab6638] bg-gradient-to-br from-[#1b2a3a] via-[#111a27] to-[#0a111c] shadow-[0_20px_60px_-25px_#000] md:grid-cols-4 md:divide-x">
          {c.stats.map((s) => (
            <div key={s.label} className="min-w-0 px-3 py-5 text-center sm:p-8">
              <div className="font-display text-[clamp(1.6rem,8.5vw,2.25rem)] leading-tight text-brand-gradient [overflow-wrap:anywhere] sm:text-5xl">
                <CountUp value={s.value} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-[11px] uppercase tracking-wider text-white/60 sm:text-xs sm:tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- QUICK ACCESS ---------- */}
      {/* One tap to each paid feature (Admin → Home & Hero → Quick-access buttons). */}
      <QuickLinks tiles={quickTiles} />

      {/* ---------- CUSTOMER JOURNEYS ---------- */}
      <section aria-labelledby="journey-heading" className="rfc-chapter-light mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-[#c8a56b]/25 bg-[#0a111c] p-5 sm:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_0%,#263a50,transparent_58%)]"/>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.25em] text-[#e5c78b]">Your fitness journey / 01</p>
              <h2 id="journey-heading" className="font-display mt-3 text-4xl leading-tight text-white sm:text-5xl">Choose your next move.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">Meet our team in Noida, join the club or explore coaching from home.</p>
            </div>
            <Link href="/portal" className="inline-flex min-h-11 items-center gap-2 py-2 text-sm font-semibold text-[#e5c78b] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">Explore our platforms <ArrowRight aria-hidden className="h-4 w-4" /></Link>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {[
              { href: "#trial", title: "Experience the club", text: "Request a free trial session, see our equipment and meet the team.", label: "Book a free trial", icon: MapPin, tag: "01 / Visit in person" },
              { href: "/membership?utm_source=homepage&utm_medium=journey&utm_campaign=membership", title: "Become a member", text: "Compare current membership plans and choose a training schedule that suits you.", label: "View memberships", icon: Dumbbell, tag: "02 / Train at Royal" },
              { href: "/health/premium?utm_source=homepage&utm_medium=journey&utm_campaign=global_coaching", title: "Coaching from home", text: "Explore personal training and nutrition programmes. Ask about international availability.", label: "Explore online coaching", icon: Globe2, tag: "03 / Train anywhere" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="rfc-cinematic-card group relative isolate flex min-h-[250px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#c8a56b]/25 bg-gradient-to-br from-[#233549] via-[#111b2a] to-[#090f19] p-6 shadow-[0_14px_0_-9px_#09101b,0_24px_40px_-24px_#000] transition-colors hover:border-[#e5c78b]/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5c78b]">
                <span aria-hidden className="absolute -right-5 -top-5 text-[#e5c78b]/[.045]"><item.icon className="h-40 w-40"/></span>
                <span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#e5c78b]">{item.tag}</span>
                <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#e5c78b]/35 bg-[#e5c78b]/10 shadow-[inset_0_1px_0_#ffffff22,0_6px_12px_#0005]"><item.icon aria-hidden className="h-6 w-6 text-[#e5c78b]" /></span>
                <h3 className="mt-4 text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-white/75">{item.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#e5c78b]">{item.label}<ArrowRight aria-hidden className="h-4 w-4" /></span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-white/70">
            <span>Prefer to start independently?</span>
            <Link href="/tools" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#e5c78b] hover:underline focus-visible:outline-2">Free fitness tools <ArrowRight aria-hidden className="h-4 w-4"/></Link>
            <Link href="/diet-plans" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#e5c78b] hover:underline focus-visible:outline-2">Diet plans <ArrowRight aria-hidden className="h-4 w-4"/></Link>
            <Link href="/library" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#e5c78b] hover:underline focus-visible:outline-2">Premium library <ArrowRight aria-hidden className="h-4 w-4"/></Link>
          </div>
        </div>
      </section>

      {/* ---------- MEMBERSHIP ---------- */}

      {/* Show membership decisions before media browsing. */}
      <section className="cv-auto mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6">
        <SectionHeading eyebrow="Membership" title="Plans &" highlight="prices" intro="Every plan in one list. No hidden charges, and your first session is free." />
        <PlanFinder plans={plans} payOnline={razorpayConfigured()} />
        <PlanGrid plans={plans} note={c.planNote} payOnline={razorpayConfigured()} />
        <p className="mt-6 text-center">
          <Link href="/membership" className="inline-flex items-center gap-2 py-2 font-semibold text-brand hover:underline">
            Compare plans side by side <ArrowRight className="h-4 w-4" />
          </Link>
        </p>
      </section>

      <ImmersiveShowcase />
      <FitnessOnboarding />
      <FitnessHelp />

      {/* ---------- VIDEOS ---------- */}
      {/* YouTube + Instagram, playable on the page. Pictures until tapped, so the page stays fast. */}
      <section id="videos" className="rfc-chapter-light cv-auto mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Watch & learn" title="Free videos from" highlight="our coaches" intro="Myth busters, diet tips and workouts in easy Hinglish. Tap any video to watch it right here." />
        <SocialVideos tone="dark" instagramHandle={b.instagram} />
      </section>

      {/* ---------- PROGRAMS ---------- */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="What we offer" title="Programs for" highlight="every goal" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.programs.map((p) => (
            <li key={p.id}>
              <Link href={PROGRAM_GUIDES[p.id] ? `/programs/${p.id}` : `/programs#${p.id}`} className="glass flex h-full items-center gap-4 rounded-2xl p-4 hover:ring-1 hover:ring-brand/50">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/15">
                  <Icon name={p.icon} className="h-5 w-5 text-brand" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-white">{p.title}</span>
                  <span className="line-clamp-1 text-sm text-white/60">{p.summary}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- VISIT US ---------- */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading center={false} eyebrow="Why Royal Fitness" title="A neighbourhood gym with" highlight="premium standards" />
            <ul className="grid grid-cols-2 gap-3">
              {FACILITIES.map((f) => (
                <li key={f.title} className="flex items-center gap-3 text-sm font-semibold text-white">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/15">
                    <f.icon className="h-4 w-4 text-brand" />
                  </span>
                  {f.title}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass brand-border rounded-[2rem] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand">Opening hours</p>
            <ul className="mt-4 space-y-3">
              {b.hours.map((h) => (
                <li key={h.label + h.open} className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                  <span className="flex items-center gap-2 text-white/80">
                    <Clock className="h-4 w-4 text-brand" /> {h.label || h.days}
                  </span>
                  <span className="font-semibold text-white">
                    {formatTime(h.open)} – {formatTime(h.close)}
                  </span>
                </li>
              ))}
              <li className="text-sm text-white/60">{hoursDays(b.hours)}</li>
            </ul>
            <p className="mt-5 flex gap-2 text-white/75">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand" /> {fullAddress(b)}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={telHref(b.phone)} className="btn-brand inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold">
                <Phone className="h-4 w-4" /> {b.phone}
              </a>
              <a href={b.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-white hover:border-brand">
                <MapPin className="h-4 w-4" /> Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- GALLERY ---------- */}
      <section className="cv-auto overflow-hidden py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Inside the club" title="Take a" highlight="3D tour" intro="Swipe, drag or tap to explore. Tap the centre photo to view it full screen." />
          <Gallery3D items={c.gallery} />
        </div>
      </section>

      {/* ---------- TESTIMONIALS ---------- */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Member love" title="Rated" highlight={`${b.rating.value}★ on ${b.rating.source || "Google"} (${b.rating.count}+ ratings)`} />
        {reviews.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={i * 80}>
                <TiltCard className="h-full rounded-3xl" max={6}>
                  <ReviewCard r={r} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : c.testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.testimonials.map((t, i) => (
              <Reveal key={t.id} delay={i * 80}>
                <TiltCard className="h-full rounded-3xl" max={6}>
                  <figure className="glass flex h-full flex-col rounded-3xl p-7">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, k) => (
                        <Star key={k} className={`h-4 w-4 ${k < t.rating ? "fill-brand text-brand" : "text-white/25"}`} />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-white/80">“{t.text}”</blockquote>
                    <figcaption className="mt-5">
                      <span className="block font-semibold text-white">{t.name}</span>
                      {t.result && <span className="text-sm text-brand">{t.result}</span>}
                    </figcaption>
                  </figure>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="text-center">
            <p className="mx-auto max-w-xl text-white/65">Read what our members say about us on Google and share your own experience.</p>
          </Reveal>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/reviews" className="inline-flex items-center gap-2 rounded-full bg-brand-strong px-6 py-3 font-semibold text-white hover:bg-brand">
            <BadgeCheck className="h-4 w-4" /> Reviews from members
          </Link>
          <a href={b.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-brand/50 px-6 py-3 font-semibold text-brand hover:bg-brand hover:text-white">
            <Star className="h-4 w-4" /> Read & write Google reviews
          </a>
          <a href={`https://www.instagram.com/${b.instagram}/`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-semibold text-white hover:border-brand">
            <Users className="h-4 w-4" /> See transformations on Instagram
          </a>
        </div>
      </section>

      {/* ---------- FREE TOOLS + BLOG ---------- */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Free for everyone" title="Tools &" highlight="guides" />
        <div className="grid gap-10 lg:grid-cols-2">
          <ul className="flex flex-wrap gap-2" aria-label="Free fitness tools">
            {HUB.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:border-brand">
                  <Icon name={t.icon} className="h-4 w-4 text-brand" /> {t.title}
                </Link>
              </li>
            ))}
          </ul>
          {posts.length > 0 && (
            <ul className="divide-y divide-white/10" aria-label="Latest articles">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="flex items-center justify-between gap-4 py-3 font-semibold text-white hover:text-brand">
                    {p.title} <ArrowRight className="h-4 w-4 shrink-0 text-brand" />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/blog" className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-brand hover:underline">
                  All articles <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            </ul>
          )}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="FAQ" title="Questions," highlight="answered" />
        <FaqList faqs={faqs} />
      </section>

      {/* ---------- TRIAL CTA ---------- */}
      <section id="trial" className="rfc-chapter-light cv-auto mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading center={false} eyebrow="Free trial" title="Your first workout is" highlight="on the house" intro="Leave your number and we'll call to fix a time that suits you. Or skip the form and WhatsApp us directly." />
            <a href={wa} target="_blank" rel="noopener noreferrer" data-no-capture className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3.5 font-bold text-[#0b141a]">
              <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
            </a>
          </div>
          <Reveal delay={120}>
            <LeadForm whatsapp={b.whatsapp} gymName={b.name} source="home" hours={b.hours} address={fullAddress(b)} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
