import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminRole } from "@/lib/auth";
import { isDbConfigured } from "@/health/db";
import { ToolCampaignStudio } from "@/components/admin/hub/ToolCampaignStudio";
import { operationsData } from "@/lib/admin/operations-data";
import { operationsPolicy } from "@/lib/admin/operations-core";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Operations · Admin", robots: { index: false, follow: false } };

const money = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
const unavailable = "Unavailable";
const card = "rounded-2xl border border-white/10 bg-white/[.035] p-5";

export default async function OperationsPage() {
  const role = await adminRole();
  if (!role) redirect("/admin/login");
  if (role !== "owner" && role !== "manager") redirect("/admin?denied=1");
  const data = isDbConfigured ? await operationsData() : null;
  const policy = operationsPolicy();
  const settings = [
    ["Paid customer AI", policy.customerAi ? "Permitted" : "Not permitted"],
    ["Paid marketing AI", policy.marketingAi ? "Permitted" : "Not permitted"],
    ["Durable dispatch", policy.dispatchGuard ? "Enabled" : "Off"],
    ["Instagram publishing", policy.instagram ? "Not paused" : "Paused"],
    ["Facebook publishing", policy.facebook ? "Not paused" : "Paused"],
    ["YouTube publishing", policy.youtube ? "Not paused" : "Paused"],
  ];
  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Link href="/admin" className="inline-block py-2 text-sm font-semibold text-sky hover:underline">← Command Center</Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-sky">Royal Fitness · Operations</p>
        <h1 className="font-display mt-2 text-4xl text-white">Business oversight</h1>
        <p className="mt-2 text-sm text-white/70">Recorded outcomes and configuration, not estimated revenue or live platform verification.</p>
        {data && <p className="mt-1 text-sm text-white/60">Reporting period: {data.from} to {data.to} (IST)</p>}
      </header>
      <section aria-label="Revenue and acquisition" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Recorded online net revenue", data?.revenue ? money(data.revenue.netPaise) : unavailable],
          ["Paid orders", data?.revenue?.orders ?? unavailable],
          ["New leads", data?.revenue?.leads ?? unavailable],
          ["Lead cohort conversion", data?.revenue?.rate == null ? unavailable : `${(data.revenue.rate * 100).toFixed(1)}%`],
        ].map(([label,value]) => <div key={label} className={card}><p className="text-xs text-white/65">{label}</p><p className="mt-2 break-words text-xl font-bold text-white">{value}</p></div>)}
      </section>
      <p className="text-xs text-white/60">Online order records only; not total gym income, bank settlement or profit. Conversion matches paid orders by phone within the selected cohort and period.</p>
      <section className={card}>
        <h2 className="font-display text-xl text-white">Revenue by business line · 30 days</h2>
        {data?.revenue ? <>
          <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-white/60"><tr>{["Business line","Paid orders","Gross","Refunds","Net"].map(x=><th key={x} scope="col" className="pb-3 pr-3">{x}</th>)}</tr></thead><tbody>{data.revenue.lines.map(l=><tr key={l.line} className="border-t border-white/10"><th scope="row" className="py-3 pr-3">{l.label}</th><td>{l.orders}</td><td>{money(l.grossPaise)}</td><td>{money(l.refundedPaise)}</td><td>{money(l.netPaise)}</td></tr>)}</tbody></table></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Gross recorded",money(data.revenue.grossPaise)],["Refunds recorded",money(data.revenue.refundedPaise)],["Pending orders",data.revenue.pendingOrders],["Failed orders",data.revenue.failedOrders],["Recognized buyers",data.revenue.buyers.total],["Returning buyers",data.revenue.buyers.returning]].map(([label,value])=><div key={label} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-white/60">{label}</p><p className="mt-1 font-bold">{value}</p></div>)}</div>
          <p className="mt-3 text-xs text-white/60">Pending and failed orders are grouped by creation date. Buyers are matched by normalized phone number, not verified unique identities.</p>
          <p className="mt-2 text-xs text-white/60">{data.revenue.unavailable.join(" · ")}</p>
        </> : <p className="mt-4 text-white/65">{unavailable}</p>}
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-display text-xl text-white">Publishing · 30 days</h2>
          {data?.publishing ? <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-white/60"><tr>{["Platform","Published","Failed","Pending"].map(x => <th key={x} scope="col" className="pb-3 pr-3">{x}</th>)}</tr></thead><tbody>{["instagram","facebook","youtube"].map(platform => {
            const p = data.publishing?.find(x => x.platform === platform);
            return <tr key={platform} className="border-t border-white/10"><th scope="row" className="py-3 pr-3 capitalize text-white">{platform}</th><td>{p?.published ?? 0}</td><td>{p?.failed ?? 0}</td><td>{p?.pending ?? 0}</td></tr>;
          })}</tbody></table></div> : <p className="mt-4 text-white/65">{unavailable}</p>}
          <Link href="/admin/growth?tab=social" className="mt-4 inline-block text-sm font-semibold text-sky hover:underline">Review social jobs →</Link>
        </section>
        <section className={card}>
          <h2 className="font-display text-xl text-white">Lead pipeline · all time</h2>
          {data?.leads ? data.leads.length ? <dl className="mt-4 space-y-2">{data.leads.map(l => <div key={l.status} className="flex justify-between gap-3"><dt className="capitalize text-white/70">{l.status}</dt><dd className="font-semibold text-white">{l.total}</dd></div>)}</dl> : <p className="mt-4 text-white/65">No recorded leads.</p> : <p className="mt-4 text-white/65">{unavailable}</p>}
          <Link href="/admin/growth?tab=leads" className="mt-4 inline-block text-sm font-semibold text-sky hover:underline">Manage leads →</Link>
        </section>
        <section className={card}>
          <h2 className="font-display text-xl text-white">Scheduler and messaging</h2>
          <p className="mt-3 text-white/80">Scheduler heartbeat: <strong>{data?.scheduler?.state ?? "unknown"}</strong></p>
          {data?.scheduler?.at && <p className="mt-1 text-xs text-white/60">{new Date(data.scheduler.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>}
          <p className="mt-3 text-sm text-white/70">Pending messages: {data?.outbox?.pending ?? unavailable}</p>
          <p className="mt-1 text-sm text-white/70">Failed messages (created last 7 days): {data?.outbox?.failed ?? unavailable}</p>
          <p className="mt-3 text-xs text-white/60">A recent heartbeat confirms scheduler reporting, not successful external delivery.</p>
        </section>
        <section className={card}>
          <h2 className="font-display text-xl text-white">Cost and publishing policy</h2>
          <dl className="mt-4 space-y-3 text-sm">{settings.map(([label,value]) => <div key={label} className="flex justify-between gap-3"><dt className="text-white/70">{label}</dt><dd className="text-right font-semibold text-white">{value}</dd></div>)}</dl>
          <p className="mt-4 text-xs text-white/60">Read-only server settings. Not paused does not confirm credentials or permissions. No billing balance or secret values are shown.</p>
        </section>
      </div>
      <ToolCampaignStudio />
      <Link href="/admin/analytics" className="inline-block rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-sky hover:border-sky">Open detailed analytics →</Link>
    </main>
  );
}
