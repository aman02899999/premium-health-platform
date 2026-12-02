"use client";

import { ArrowLeft, Download, Mail, Megaphone, MessageCircle, RefreshCw, Send, Upload, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { CampaignRow } from "@/lib/growth/campaigns";

type Segment = { id: string; label: string; hint: string; total: number; whatsapp: number; email: number; marketable: boolean };
type Preset = { id: string; name: string; segment: string; channel: "whatsapp" | "email"; link: string; repeat: string; offer: string; subject: string; why: string };
type Data = { segments: Segment[]; campaigns: CampaignRow[]; imported: { total: number; tags: { tag: string; n: number }[] }; playbook: Preset[]; links: { id: string; label: string; whatsapp: boolean }[] };
type MemberPlan = { add: number; update: number; unchanged: number; remindSoon: number; active: number; expiring: number; lapsedRecent: number; lapsedOld: number };
type Preview = { committed: boolean; columns: Record<string, string>; plan: { add: number; update: number; members: number; total: number }; members: MemberPlan | null; errors: { row: number; message: string }[]; errorCount: number };

const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-4";
const input = "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none";
const btn = "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-40";
/** "142 · 71%": a count with its share of the messages sent. */
function rate(n: number, of: number) {
  if (!of) return <span className="text-white/40">—</span>;
  return (
    <span className="tabular-nums">
      {n} <span className="text-xs text-white/45">· {Math.round((n / of) * 100)}%</span>
    </span>
  );
}

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json as T;
}

function ImportCard({ onDone }: { onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [tag, setTag] = useState("");
  const [status, setStatus] = useState("past");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(commit: boolean) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("tag", tag);
      form.set("status", status);
      form.set("commit", commit ? "1" : "0");
      const p = await call<Preview>("/api/admin/audience", { method: "POST", body: form });
      setPreview(p);
      if (commit) onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={card} id="contacts">
      <h2 className="flex items-center gap-2 font-display text-lg">
        <Upload className="h-5 w-5 text-emerald-300" /> Import old members or contacts
      </h2>
      <p className="mt-1 text-sm text-white/60">A CSV or Excel sheet with columns like <b>Name</b>, <b>Mobile</b> and <b>Email</b>. Add an <b>End date / Expiry</b> column (or <b>Start date</b> + <b>Duration</b>) and each person is sorted automatically: active members go on the member list with renewal reminders, lapsed ones into the &ldquo;left in the last 3 months&rdquo; and &ldquo;left over 3 months ago&rdquo; segments. Nothing is sent when you import.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => (setFile(e.target.files?.[0] ?? null), setPreview(null))} className="text-sm text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white sm:col-span-3" />
        <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="List name, e.g. Members 2023" maxLength={60} className={input} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={input}>
          <option value="past" className="bg-[#111]">Past members</option>
          <option value="current" className="bg-[#111]">Current members (no dates)</option>
          <option value="other" className="bg-[#111]">Other contacts</option>
        </select>
        <button disabled={!file || busy} onClick={() => run(false)} className={`${btn} bg-white/10`}>
          Check file
        </button>
      </div>
      {preview && (
        <div className="mt-3 rounded-xl bg-white/5 p-3 text-sm">
          {preview.members && (
            <div className="mb-2 rounded-lg bg-emerald-500/10 p-2.5">
              <p>
                {preview.committed ? "✅ Member list: " : "Rows with dates → member list: "}
                <b>{preview.members.add}</b> new · <b>{preview.members.update}</b> renewed later · {preview.members.unchanged} unchanged
              </p>
              <p className="mt-1 text-xs text-white/70">
                <b>{preview.members.active}</b> active today ({preview.members.expiring} expiring in 30 days) · <b>{preview.members.lapsedRecent}</b> left in the last 3 months · <b>{preview.members.lapsedOld}</b> left earlier
                {preview.members.remindSoon > 0 && ` · ${preview.members.remindSoon} get a renewal reminder from the next daily run`}
              </p>
            </div>
          )}
          <p>
            {preview.committed ? "✅ Contacts: " : preview.members ? "Rows without dates → contacts: " : "Found: "}
            <b>{preview.plan.add}</b> new · <b>{preview.plan.update}</b> updated · {preview.plan.members} already members (skipped) · {preview.errorCount} rows with problems
          </p>
          <p className="mt-1 text-xs text-white/50">Columns read: {Object.entries(preview.columns).map(([k, v]) => `${k} ← "${v}"`).join(", ")}</p>
          {preview.errors.length > 0 && (
            <ul className="mt-2 max-h-28 overflow-y-auto text-xs text-amber-100">
              {preview.errors.map((e) => (
                <li key={e.row}>
                  Row {e.row}: {e.message}
                </li>
              ))}
            </ul>
          )}
          {!preview.committed && preview.plan.add + preview.plan.update + (preview.members ? preview.members.add + preview.members.update : 0) > 0 && (
            <button disabled={busy} onClick={() => run(true)} className={`${btn} mt-3 bg-emerald-500`}>
              Import {preview.plan.add + preview.plan.update + (preview.members ? preview.members.add + preview.members.update : 0)} people
            </button>
          )}
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-200">{error}</p>}
    </section>
  );
}

function Composer({ data, segment, setSegment, onDone }: { data: Data; segment: string; setSegment: (s: string) => void; onDone: () => void }) {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [link, setLink] = useState("trial");
  const [offer, setOffer] = useState("");
  const [subject, setSubject] = useState("");
  const [experiment, setExperiment] = useState(false);
  const [observationPlanned, setObservationPlanned] = useState(false);
  const [variantOffer, setVariantOffer] = useState("");
  const [variantSubject, setVariantSubject] = useState("");
  const [repeat, setRepeat] = useState("none");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const seg = data.segments.find((s) => s.id === segment);
  const reach = seg?.marketable ? (channel === "whatsapp" ? seg.whatsapp : seg.email) : 0;
  const linkLabel = data.links.find((l) => l.id === link)?.label ?? "";
  const experimentValid = !experiment || ((variantOffer.trim().length >= 5 && variantOffer.trim() !== offer.trim()) || (channel === "email" && !!variantSubject.trim() && variantSubject.trim() !== subject.trim())) && (!variantOffer.trim() || variantOffer.trim().length >= 5);
  async function queue() {
    setBusy(true);
    setError("");
    setResult("");
    try {
      const r = await call<{ queued: number; skipped: { optedOut: number; recent: number; missing: number } }>("/api/admin/audience", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "campaign", name, segment, channel, link, offer, subject, repeat, observationPlanned: experiment && repeat === "none" && observationPlanned, ...(experiment && variantOffer.trim() ? { variantOffer: variantOffer.trim() } : {}), ...(experiment && channel === "email" && variantSubject.trim() ? { variantSubject: variantSubject.trim() } : {}) }),
      });
      setResult(`✅ ${r.queued} messages queued. Skipped: ${r.skipped.optedOut} opted out, ${r.skipped.recent} got a promotion this week, ${r.skipped.missing} have no ${channel === "whatsapp" ? "mobile" : "email"}. Use "Send next 50" below.`);
      setAgree(false);
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={card} id="composer">
      <h2 className="flex items-center gap-2 font-display text-lg">
        <Megaphone className="h-5 w-5 text-emerald-300" /> New campaign
      </h2>
      {data.playbook?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-bold uppercase tracking-wide text-white/50">Playbook: pick one to fill the form, check it, then queue</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {data.playbook.map((p) => {
              const n = data.segments.find((s) => s.id === p.segment);
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setName(p.name);
                    setSegment(p.segment);
                    setChannel(p.channel);
                    setLink(p.link);
                    setRepeat(p.repeat);
                    setOffer(p.offer);
                    setSubject(p.subject);
                    setExperiment(false);
                    setObservationPlanned(false);
                    setVariantOffer("");
                    setVariantSubject("");
                    setAgree(false);
                    setResult("");
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 text-left text-sm hover:border-emerald-400/60"
                >
                  <span className="font-bold text-white">{p.name}</span>
                  <span className="mt-0.5 block text-xs text-emerald-200">
                    {p.channel === "whatsapp" ? "WhatsApp" : "Email"} · {p.repeat === "none" ? "once" : p.repeat} · {n ? `${p.channel === "whatsapp" ? n.whatsapp : n.email} reachable` : ""}
                  </span>
                  <span className="mt-1 block text-xs text-white/55">{p.why}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Campaign name, e.g. Diwali comeback" maxLength={80} className={input} />
          <select value={segment} onChange={(e) => setSegment(e.target.value)} className={input}>
            {data.segments.map((s) => (
              <option key={s.id} value={s.id} disabled={!s.marketable} className="bg-[#111]">
                {s.label} ({s.total}){s.marketable ? "" : ": no consent"}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            {(["whatsapp", "email"] as const).map((c) => (
              <button key={c} onClick={() => setChannel(c)} className={`${btn} flex-1 ${channel === c ? "bg-emerald-500" : "bg-white/10"}`}>
                {c === "whatsapp" ? <MessageCircle className="h-4 w-4" /> : <Mail className="h-4 w-4" />} {c === "whatsapp" ? "WhatsApp" : "Email"}
              </button>
            ))}
          </div>
          {channel === "email" && <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject" maxLength={120} className={input} />}
          <textarea value={offer} onChange={(e) => setOffer(e.target.value)} rows={3} maxLength={channel === "whatsapp" ? 160 : 1000} placeholder="The offer, e.g. Diwali special: 3 months of gym + a personal diet plan for ₹4,000, till 31 Oct" className={input} />
          <p className="text-right text-xs text-white/40">
            {offer.length}/{channel === "whatsapp" ? 160 : 1000}
          </p>
          <fieldset className="space-y-2 rounded-xl border border-white/10 p-3">
            <legend className="px-1 text-sm font-semibold">Optional A/B test</legend>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={experiment} onChange={e => { setExperiment(e.target.checked); setObservationPlanned(false); setAgree(false); }} className="accent-emerald-500" /> Compare an alternative message</label>
            {experiment && <>
              <p className="text-xs text-white/65">The original message is A. Eligible addresses are assigned approximately 50/50 to A or B, consistently across repeats. No additional message is queued for the same address in the same run.</p>
              <label className="block text-xs text-white/75">Variant B offer (optional for email subject-only tests)
                <textarea value={variantOffer} onChange={e => {setVariantOffer(e.target.value); setAgree(false);}} maxLength={160} rows={3} className={input} />
              </label>
              {channel === "email" && <label className="block text-xs text-white/75">Variant B subject (optional)
                <input value={variantSubject} onChange={e => {setVariantSubject(e.target.value); setAgree(false);}} maxLength={120} className={input} />
              </label>}
              {repeat === "none" && <label className="flex items-start gap-2 text-xs text-white/75"><input type="checkbox" checked={observationPlanned} onChange={e => {setObservationPlanned(e.target.checked); setAgree(false);}} className="mt-0.5 accent-emerald-500" /><span>Plan a fixed seven-day click experiment before sending. The queued cohort will be sealed; evaluation requires complete sends and at least 100 unique addresses per variant. No automatic sending or winner selection.</span></label>}
              {!experimentValid && <p className="text-xs text-amber-200">Enter at least one different offer or email subject.</p>}
            </>}
          </fieldset>
          <select value={repeat} onChange={(e) => {setRepeat(e.target.value); setObservationPlanned(false); setAgree(false);}} className={input}>
            <option value="none" className="bg-[#111]">Send once</option>
            <option value="weekly" className="bg-[#111]">Repeat every week (new people each time)</option>
            <option value="monthly" className="bg-[#111]">Repeat every month (new people each time)</option>
          </select>
          <select value={link} onChange={(e) => setLink(e.target.value)} className={input}>
            {data.links.filter((l) => channel === "email" || l.whatsapp).map((l) => (
              <option key={l.id} value={l.id} className="bg-[#111]">
                Button: {l.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-white/50">Preview</p>
          <div className="rounded-2xl rounded-tr-sm bg-emerald-700/70 p-3 text-sm leading-relaxed">
            {channel === "whatsapp" ? (
              <p>
                Hi Rahul, Royal Fitness Club has something for you: {offer.trim() || "…"}. See details here: <u>{linkLabel}</u>
                <br />
                <span className="mt-2 inline-block rounded-lg bg-white/15 px-2 py-1 text-xs">Stop promotions</span>
              </p>
            ) : (
              <p className="whitespace-pre-wrap">
                <b>{subject || "Subject"}</b>
                {"\n\n"}Hi Rahul,{"\n\n"}
                {offer.trim() || "…"}
                {"\n\n"}[{linkLabel}]{"\n\n"}Unsubscribe link included.
              </p>
            )}
          </div>
          {experiment && <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-sm">
            <p className="mb-2 text-xs font-semibold uppercase text-white/65">Variant B preview</p>
            {channel === "email" && <p className="font-semibold">{variantSubject.trim() || subject || "Subject"}</p>}
            <p className="mt-1 whitespace-pre-wrap">{variantOffer.trim() || offer.trim() || "…"}</p>
            <p className="mt-2 text-xs text-white/65">Same destination: {linkLabel}</p>
          </div>}
          <p className="text-xs text-white/60">
            Reaches up to <b>{reach}</b> people. Opted-out people and anyone who got a promotion in the last 7 days are skipped automatically.
            {repeat !== "none" && <> It runs again every {repeat === "weekly" ? "week" : "month"} with the daily automation, for whoever is in the group then; nobody gets the same run twice.</>}
            {channel === "whatsapp" && (
              <>
                {" "}
                Meta charges about ₹0.80–0.90 per marketing message (approximate; billed by Meta). New numbers can message about 250 people a day.
              </>
            )}
          </p>
          {channel === "whatsapp" && (
            <p className="text-xs text-amber-100">
              Needs the <code>rfc_offer_broadcast_v1</code> template approved by Meta. Submit it with <b>Create missing templates</b> on the{" "}
              <a href="/api/admin/whatsapp-templates" className="underline">
                templates page
              </a>
              .
            </p>
          )}
          {seg && !seg.marketable && <p className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-100">{seg.label} can&apos;t get promotions: there&apos;s no record they agreed to messages. Pick members, ex-members or leads.</p>}
          <label className="flex items-start gap-2 text-xs text-white/70">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-500" />
            These people are my members, ex-members or enquiries, and every message lets them opt out.
          </label>
          <button disabled={busy || !agree || !name.trim() || offer.trim().length < 5 || !experimentValid || reach === 0} onClick={queue} className={`${btn} w-full bg-emerald-500`}>
            <Send className="h-4 w-4" /> {experiment ? "Queue A/B campaign" : "Queue campaign"}
          </button>
          {result && <p className="text-sm text-emerald-200">{result}</p>}
          {error && <p className="text-sm text-red-200">{error}</p>}
        </div>
      </div>
    </section>
  );
}

function ExperimentBoard({ campaigns }: { campaigns: CampaignRow[] }) {
  const experiments = campaigns.filter(c => c.experiment && c.experiment.length > 0);
  if (!experiments.length) return null;
  return (
    <section className={card} aria-labelledby="experiment-results-title">
      <h2 id="experiment-results-title" className="font-display text-lg">A/B experiment results</h2>
      <p className="mt-1 text-xs text-white/65">Message-level results across all recorded runs. Click and delivery rates use sent messages as their denominator. Repeated sends to the same address are not independent observations.</p>
      <div className="mt-3 grid gap-3">
        {experiments.map(c => (
          <article key={c.id} className="rounded-xl border border-white/10 p-3">
            <h3 className="font-semibold">{c.name}</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {c.experiment?.map(v => (
                <div key={v.variant} className="rounded-lg bg-white/5 p-3">
                  <h4 className="text-sm font-semibold">Variant {v.variant}</h4>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2"><dt>Queued total</dt><dd>{v.queued}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Sent</dt><dd>{v.sent}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Delivered</dt><dd>{rate(v.delivered, v.sent)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Clicked messages</dt><dd>{rate(v.clicked, v.sent)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Unique sent addresses</dt><dd>{v.recipients ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Addresses clicked within 7 days</dt><dd>{v.clickedRecipients === undefined || v.recipients === undefined ? "—" : rate(v.clickedRecipients, v.recipients)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Failed / bounced</dt><dd>{v.failed}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Pending</dt><dd>{v.pending}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Cancelled</dt><dd>{v.cancelled}</dd></div>
                    <div className="flex justify-between gap-2 border-t border-white/10 pt-2"><dt>Matched buyer addresses (14 days)</dt><dd>{v.buyers ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Matched positive-net orders</dt><dd>{v.orders ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Influenced net revenue</dt><dd>{v.revenuePaise === undefined ? "—" : (v.revenuePaise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" })}</dd></div>
                  </dl>
                  {v.sent > 0 && <div className="mt-3">
                    <p className="text-xs text-white/65">Message click rate</p>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true"><div className={v.variant === "A" ? "h-full bg-emerald-400" : "h-full bg-sky-400"} style={{width: `${Math.min(100, Math.max(0, v.clicked / v.sent * 100))}%`}} /></div>
                  </div>}
                </div>
              ))}
            </div>
            {c.evaluation && (
              <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3" aria-label="Fixed observation evaluation">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/65">Fixed seven-day evaluation</p>
                <p className="mt-1 font-semibold">{c.evaluation.status === "favours-A" ? "Evidence favours variant A" : c.evaluation.status === "favours-B" ? "Evidence favours variant B" : c.evaluation.status === "inconclusive" ? "Inconclusive" : "Evaluation not ready"}</p>
                <p className="mt-1 text-xs text-white/75">{c.evaluation.reason}</p>
                {c.evaluation.rateA !== null && c.evaluation.rateB !== null && <p className="mt-1 text-sm tabular-nums">A: {(c.evaluation.rateA * 100).toFixed(1)}% · B: {(c.evaluation.rateB * 100).toFixed(1)}%</p>}
                <p className="mt-2 text-xs text-white/60">A click-rate screening result, not proof of sales lift. No messages, campaign settings or budgets are changed automatically.</p>
              </div>
            )}
            <p className="mt-2 text-xs text-white/60">Descriptive results only. Seven-day unique-address clicks count the first recorded click within seven days of a sent message; recent sends may not have completed that window. Recurring sends give recipients multiple opportunities to click. A higher observed rate does not establish a statistical winner or higher sales. Failed includes provider failures after sending, so categories can overlap. Purchase matching uses the latest eligible sent message within this campaign and a 14-day window. Other campaigns may also claim the same order. Revenue is positive net matched order value, not incremental profit or ROI.</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Admin: the marketing audience (members, ex-members, imported contacts, leads) and campaigns to it. */
export function AudienceApp() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [segment, setSegment] = useState("ex-recent");
  useEffect(() => {
    // From Contacts: /admin/audience?segment=tag:vip#composer opens the composer on that list.
    const s = new URLSearchParams(window.location.search).get("segment");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    if (s) setSegment(s);
  }, []);
  const [sending, setSending] = useState(false);
  const [sendNote, setSendNote] = useState("");
  const load = useCallback(async () => {
    try {
      setData(await call<Data>("/api/admin/audience"));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);
  useEffect(() => {
    // The #composer anchor exists only once the data has loaded.
    if (data && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [data]);
  const pending = data?.campaigns.reduce((a, c) => a + c.pending, 0) ?? 0;
  async function sendNext() {
    setSending(true);
    setSendNote("");
    try {
      const r = await call<{ sent: number; failed: number; skipped: boolean }>("/api/admin/audience", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "send", max: 50 }) });
      setSendNote(r.skipped ? "WhatsApp/email sending isn't configured." : `Sent ${r.sent}, failed ${r.failed}.`);
      await load();
    } catch (e) {
      setSendNote((e as Error).message);
    } finally {
      setSending(false);
    }
  }
  async function stop(id: string) {
    try {
      await call("/api/admin/audience", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "stop", id }) });
      await load();
    } catch (e) {
      setSendNote((e as Error).message);
    }
  }
  return (
    <div className="min-h-[100dvh] bg-[#0b0b0f] text-white">
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <a href="/admin" aria-label="Back to admin" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </a>
        <h1 className="flex-1 font-display text-lg">Audience & campaigns</h1>
        <button onClick={load} aria-label="Refresh" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10">
          <RefreshCw className="h-4 w-4" />
        </button>
      </header>
      <main className="mx-auto max-w-6xl space-y-4 p-4">
        {error && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-100">{error}</p>}
        {!data && !error && <p className="text-sm text-white/50">Loading…</p>}
        {data && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {data.segments.map((s) => (
                <div key={s.id} className={`${card} flex flex-col ${segment === s.id ? "ring-1 ring-emerald-400/60" : ""}`}>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-white/50">
                    <Users className="h-3.5 w-3.5" /> {s.label}
                  </p>
                  <p className="mt-1 font-display text-3xl">{s.total}</p>
                  <p className="text-xs text-white/50">{s.hint}</p>
                  <p className="mt-2 text-xs text-white/70">
                    📱 {s.whatsapp} WhatsApp · ✉️ {s.email} email
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      disabled={!s.total || !s.marketable}
                      title={s.marketable ? undefined : "No record these people agreed to messages, so no campaigns"}
                      onClick={() => {
                        setSegment(s.id);
                        document.getElementById("composer")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`${btn} flex-1 bg-emerald-500/90 px-2 text-xs`}
                    >
                      <Megaphone className="h-3.5 w-3.5" /> Campaign
                    </button>
                    <a href={s.total && s.marketable ? `/api/admin/audience?export=${s.id}` : undefined} title="Customer list for a Meta Ads custom audience" className={`${btn} bg-white/10 px-2 text-xs ${s.total && s.marketable ? "" : "pointer-events-none opacity-40"}`}>
                      <Download className="h-3.5 w-3.5" /> Meta ads
                    </a>
                  </div>
                </div>
              ))}
            </section>
            <p className="text-xs text-white/50">
              <b>Meta ads</b> downloads a customer list for Ads Manager → Audiences → Create audience → Custom audience → Customer list. Show ads on Instagram and Facebook to these people, or to a lookalike audience of people like them.
            </p>
            <Composer data={data} segment={segment} setSegment={setSegment} onDone={load} />
            <ExperimentBoard campaigns={data.campaigns} />
            <ImportCard onDone={load} />
            <section className={card}>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="flex-1 font-display text-lg">Campaigns</h2>
                {pending > 0 && (
                  <button disabled={sending} onClick={sendNext} className={`${btn} bg-emerald-500`}>
                    <Send className="h-4 w-4" /> Send next 50 ({pending} waiting)
                  </button>
                )}
              </div>
              {sendNote && <p className="mt-1 text-sm text-white/70">{sendNote}</p>}
              {data.campaigns.length === 0 ? (
                <p className="mt-2 text-sm text-white/50">No campaigns yet.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[1080px] text-left text-sm">
                    <thead className="text-xs uppercase text-white/50">
                      <tr>
                        <th className="py-2">Campaign</th>
                        <th>Channel</th>
                        <th>Sent</th>
                        <th title="Reached the phone or inbox">Delivered</th>
                        <th title="WhatsApp: blue ticks. Email: opened (approximate: some mail apps hide opens)">Read</th>
                        <th title="Opened the link in the message (people only, not link previews)">Clicked</th>
                        <th title="WhatsApp: wrote back within 7 days">Replied</th>
                        <th title="Sent but didn't arrive: number not on WhatsApp, bounced email, or Meta limits">Not delivered</th>
                        <th>Waiting</th>
                        <th>Failed</th>
                        <th>Skipped</th>
                        <th title="Paid for a membership or diet plan within 14 days of the message">Paid in 14 days</th>
                        <th>Repeats</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.campaigns.map((c) => (
                        <tr key={c.id} className="border-t border-white/5">
                          <td className="py-2">
                            <p className="font-semibold">{c.name}</p>
                            <p className="text-xs text-white/50">
                              {data.segments.find((s) => s.id === c.segment)?.label ?? c.segment} · {when(c.createdAt)}
                            </p>
                          </td>
                          <td>{c.channel === "whatsapp" ? "WhatsApp" : "Email"}</td>
                          <td className="text-emerald-300">{c.sent}</td>
                          <td>{rate(c.delivered, c.sent)}</td>
                          <td>{rate(c.read, c.sent)}</td>
                          <td>{rate(c.clicked, c.sent)}</td>
                          <td>{c.channel === "whatsapp" ? rate(c.replied, c.sent) : <span className="text-white/40">—</span>}</td>
                          <td className={c.undelivered ? "text-amber-300" : ""} title={c.reasons.map((r) => `${r.n} × ${r.reason}`).join("\n") || undefined}>
                            {rate(c.undelivered, c.sent)}
                          </td>
                          <td>{c.pending}</td>
                          <td className={c.failed ? "text-red-300" : ""}>{c.failed}</td>
                          <td className="text-white/50">{c.skipped + c.cancelled}</td>
                          <td>{c.buyers ? <span className="font-semibold text-emerald-300">{c.buyers} · ₹{c.revenue.toLocaleString("en-IN")}</span> : <span className="text-white/40">—</span>}</td>
                          <td className="text-xs">
                            {c.repeat === "none" || !c.active ? (
                              <span className="text-white/40">{c.repeat === "none" ? "Once" : "Stopped"}</span>
                            ) : (
                              <span className="flex flex-col items-start gap-1">
                                <span>
                                  {c.repeat === "weekly" ? "Weekly" : "Monthly"} · next {c.nextRun}
                                </span>
                                <button onClick={() => stop(c.id)} className="rounded-lg bg-white/10 px-2 py-0.5 hover:bg-white/20">
                                  Stop repeating
                                </button>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
