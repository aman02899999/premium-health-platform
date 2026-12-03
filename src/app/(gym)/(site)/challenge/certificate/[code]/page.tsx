import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Ban, Download, Gift, Share2 } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { certificateFileName, certificateImageUrl } from "@/lib/challenge/certificate-download";
import { isDbConfigured } from "@/health/db";
import { LEGAL, SITE_URL } from "@/lib/site";
import { levelName, monthLabel } from "@/lib/challenge/levels";
import { certificate, passStats } from "@/lib/challenge/store";
import { issuerFacts, linkedInAddUrl, passRateLine } from "@/lib/challenge/trust";

// Public verify page for a Certificate of Achievement. Shows only first name + surname initial.
// A cancelled certificate shows "not valid" and no image.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certificate of Achievement: Royal Knowledge Challenge", robots: { index: false, follow: false } };

const dateIn = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function CertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const cert = isDbConfigured ? await certificate(code) : null;
  if (!cert) notFound();

  if (cert.revoked) {
    return (
      <section className="mx-auto max-w-3xl px-4 pb-10 pt-28 sm:px-6 sm:pt-36">
        <p className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-sm font-semibold text-red-200 ring-1 ring-red-400/40">
          <Ban className="h-4 w-4" aria-hidden /> Not valid
        </p>
        <h1 className="mt-3 font-display text-3xl text-white">This certificate was cancelled</h1>
        <p className="mt-2 text-white/80">
          Certificate {cert.code} ({levelName(cert.level)} level, {monthLabel(cert.month)}) was cancelled by Royal Fitness Club on {dateIn(cert.revoked.at)}. It no longer counts as a pass.
        </p>
        <p className="mt-2 text-sm text-white/60">If this is your certificate and you think it is a mistake, call or WhatsApp 88518 30081.</p>
        <Link prefetch={false} href="/challenge" className="mt-6 inline-block text-sm font-semibold text-sky hover:text-white">About the Royal Knowledge Challenge</Link>
      </section>
    );
  }

  const [stats, content] = await Promise.all([passStats(cert.month, cert.level), getContent()]);
  const rate = passRateLine(cert.level, cert.month, stats);
  const facts = issuerFacts(content.business, content.challengeTrust);
  const image = certificateImageUrl(cert.code);
  const share = `Maine Royal Knowledge Challenge ka ${levelName(cert.level)} level pass kiya! Aap bhi try karo: ${SITE_URL}/challenge`;
  return (
    <section className="mx-auto max-w-3xl px-4 pb-10 pt-28 sm:px-6 sm:pt-36">
      <p className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-400/40">
        <BadgeCheck className="h-4 w-4" aria-hidden /> Verified by Royal Fitness Club
      </p>
      <h1 className="mt-3 font-display text-3xl text-white">Certificate of Achievement</h1>
      <p className="mt-2 text-white/80">
        <strong className="text-white">{cert.name}</strong> passed the {levelName(cert.level)} level of the Royal Knowledge Challenge in {monthLabel(cert.month)}. Issued {dateIn(cert.issuedAt)}. Certificate {cert.code}.
      </p>
      {rate && <p className="mt-2 text-sm font-semibold text-amber-200">{rate}</p>}
      {/* A generated PNG from our own API route: next/image would only re-encode it. */}
      <a href={image} target="_blank" rel="noopener" className="mt-6 block overflow-hidden rounded-2xl ring-1 ring-white/10">
        <picture>
          <img src={image} alt={`Certificate of Achievement for ${cert.name}`} width={1754} height={1240} className="h-auto w-full" />
        </picture>
      </a>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <a href={certificateImageUrl(cert.code, true)} download={certificateFileName(cert.code)} className="btn-brand inline-flex min-h-12 items-center justify-center gap-2 rounded-xl font-semibold">
          <Download className="h-5 w-5" aria-hidden /> Download
        </a>
        <a href={linkedInAddUrl(cert, SITE_URL)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0A66C2] font-semibold text-white">
          <span aria-hidden className="rounded bg-white px-1 text-sm font-black leading-5 text-[#0A66C2]">in</span> Add to LinkedIn
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-black">
          <Share2 className="h-5 w-5" aria-hidden /> Share on WhatsApp
        </a>
      </div>
      {facts.perk && (
        <div className="mt-6 flex gap-3 rounded-xl bg-amber-400/10 p-4 text-sm text-amber-50 ring-1 ring-amber-300/30">
          <Gift className="mt-0.5 h-5 w-5 flex-none text-amber-300" aria-hidden />
          <p>
            <span className="font-semibold text-white">Holder perk: {facts.perk}.</span> Show this page at Royal Fitness Club, Sector 93 Noida. Call or WhatsApp 88518 30081 to plan your visit.
          </p>
        </div>
      )}
      <div className="mt-6 rounded-xl bg-white/[.04] p-4 text-sm text-white/70 ring-1 ring-white/10">
        <p className="font-semibold text-white">Who issues this</p>
        <p className="mt-1">
          {content.business.name}, {content.business.address.locality} {content.business.address.city}, a gym since {content.business.foundedYear}. Udyam registration {LEGAL.udyam} (Government of India MSME).
        </p>
        {facts.credentials && <p className="mt-1">Founder: Aman Sharma, {facts.credentials}.</p>}
        {facts.reviewer && <p className="mt-1">Questions reviewed by {facts.reviewer}.</p>}
      </div>
      <div className="mt-4 rounded-xl bg-white/[.04] p-4 text-sm text-white/70 ring-1 ring-white/10">
        <p className="font-semibold text-white">How this is earned</p>
        <p className="mt-1">20 questions drawn from a bank of approved questions, 30 seconds each, scored on our server. 70% or more passes. One free attempt per level every 30 days (inviting friends can earn a retry). The gym can cancel a certificate if the rules were broken, and this page would then say so.</p>
      </div>
      <p className="mt-4 text-xs text-white/50">This is a Certificate of Achievement from Royal Fitness Club for a fitness knowledge quiz. It is not a professional qualification.</p>
      <Link prefetch={false} href="/challenge" className="mt-4 inline-block text-sm font-semibold text-sky hover:text-white">Take the challenge yourself</Link>
    </section>
  );
}
