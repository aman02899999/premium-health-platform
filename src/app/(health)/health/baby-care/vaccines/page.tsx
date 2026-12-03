import type { Metadata } from "next";
import Link from "next/link";
import { Syringe } from "lucide-react";
import { Breadcrumbs, DisclaimerBar, DoctorBox } from "@/health/components/ui";
import { PremiumAwareAd } from "@/health/components/ads/PremiumAwareAd";
import { AgeBandNav, BabyCareReviewNote, BabyCareSources } from "@/health/components/baby-care/BabyCare";
import { BABY_CARE_PATH, UIP_SCHEDULE } from "@/health/data/baby-care";
import { getContent } from "@/lib/content/store";
import { readBabyCare } from "@/lib/content/baby-care-settings";

export const revalidate = 86400; // 1 day; admin saves refresh it at once (ISR budget)

const path = `${BABY_CARE_PATH}/vaccines`;

export const metadata: Metadata = {
  title: "Baby Vaccine Schedule India: Birth to 2 Years (UIP)",
  description: "India's free Universal Immunization Programme schedule from birth to 2 years in one table: BCG, polio, hepatitis B, pentavalent, rotavirus, PCV, MR and boosters.".slice(0, 155),
  alternates: { canonical: path },
};

export default async function VaccinesPage() {
  const settings = readBabyCare((await getContent()).babyCare);
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Breadcrumbs schema items={[{ label: "Home", href: "/health" }, { label: "Baby & Child Care", href: BABY_CARE_PATH }, { label: "Vaccine schedule" }]} />

      <header className="mt-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">Baby &amp; Child Care</p>
        <h1 className="font-display mt-1 flex items-center gap-2 text-3xl font-black md:text-4xl">
          <Syringe className="h-7 w-7 shrink-0" /> Vaccine schedule in India: birth to 2 years
        </h1>
        <p className="text-stone-500" lang="hi">टीकाकरण सारणी: जन्म से 2 साल</p>
        <p className="mt-2 text-[15px] leading-relaxed text-stone-700 dark:text-stone-200">
          These vaccines are given free at government health centres and anganwadi sessions under the Universal Immunization Programme (UIP). Use this table to keep
          track. Your health worker or paediatrician sets the exact dates on your child&apos;s immunisation card, and that card is what to follow.
        </p>
      </header>

      <div className="mt-4">
        <AgeBandNav />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-700">
        <table className="w-full min-w-[20rem] text-left text-sm">
          <caption className="sr-only">Universal Immunization Programme schedule, birth to 2 years</caption>
          <thead className="bg-stone-100 dark:bg-stone-800">
            <tr>
              <th scope="col" className="p-3 font-bold">Age</th>
              <th scope="col" className="p-3 font-bold">Vaccines under the UIP</th>
            </tr>
          </thead>
          <tbody>
            {UIP_SCHEDULE.map((row) => (
              <tr key={row.age} className="border-t border-stone-200 align-top dark:border-stone-700">
                <th scope="row" className="whitespace-nowrap p-3 font-semibold">{row.age}</th>
                <td className="p-3">{row.vaccines.join(" · ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-stone-500">
        Pentavalent protects against diphtheria, whooping cough, tetanus, hepatitis B and Hib. JE (Japanese encephalitis) is given only in districts where it is common.
        Boosters continue after age 2 (DPT at 5 to 6 years, Td at 10 and 16 years). Private clinics may offer extra vaccines: ask your paediatrician which ones suit your child.
      </p>

      <PremiumAwareAd />

      <section className="space-y-3 text-[15px] leading-relaxed">
        <h2 className="font-display text-xl font-bold">Good to know</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Keep the immunisation card safe and take it to every visit. A photo on your phone is a good backup.</li>
          <li>If a dose was missed, it is usually not too late. Go to your health centre and ask for catch-up doses rather than starting again.</li>
          <li>A mild fever, fussiness or a sore spot for a day or two after a vaccine is common. Ask your health worker what to watch for before you leave.</li>
          <li>A cold or mild illness is usually not a reason to delay. Tell the health worker how your child is, and let them decide.</li>
        </ul>
      </section>

      <div className="mt-6">
        <DoctorBox
          title="Call your doctor or go to hospital after a vaccine if"
          points={[
            "Your child has trouble breathing, swelling of the face or lips, or a widespread rash soon after the injection",
            "Your child has a fit, is very floppy or hard to wake, or cries without stopping for 3 hours or more",
            "A baby under 3 months has a temperature of 38°C or higher",
          ]}
        />
      </div>

      <p className="mt-6 text-sm">
        <Link href={BABY_CARE_PATH} className="font-bold text-emerald-700 underline">← Back to Baby &amp; Child Care</Link>
      </p>

      <div className="mt-8 space-y-4">
        <BabyCareReviewNote reviewer={settings.reviewer} />
        <BabyCareSources />
        <DisclaimerBar compact />
      </div>
    </div>
  );
}
