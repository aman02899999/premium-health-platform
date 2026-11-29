import "server-only";
import { pool } from "@/health/db";
import { todayIST, addDays } from "@/lib/growth/dates";
import { revenueReport } from "@/lib/revenue/report";
import { heartbeat } from "./operations-core";

async function available<T>(read: () => Promise<T>): Promise<T | null> {
  try { return await read(); } catch { return null; }
}

export async function operationsData(now = new Date()) {
  const to = todayIST(now), from = addDays(to, -29);
  const [publishing, revenue, leads, scheduler, outbox] = await Promise.all([
    available(async () => (await pool.query<{ platform: string; published: number; failed: number; pending: number }>(
      `select split_part(channel,'-',1) as platform,
         count(*) filter(where status='published')::int as published,
         count(*) filter(where status='failed')::int as failed,
         count(*) filter(where status='pending')::int as pending
       from public.social_posts where post_date between $1::date and $2::date
       and split_part(channel,'-',1) in ('instagram','facebook','youtube')
       group by 1 order by 1`, [from,to])).rows),
    available(() => revenueReport({from,to})),
    available(async () => (await pool.query<{ status: string; total: number }>(
      "select status,count(*)::int as total from public.leads group by status order by status")).rows),
    available(async () => {
      const { rows } = await pool.query<{ value: unknown; updated_at: Date }>("select value,updated_at from public.system_status where key='cron-tick'");
      return heartbeat(rows[0]?.value, rows[0]?.updated_at ?? null, now.getTime());
    }),
    available(async () => (await pool.query<{ pending: number; failed: number }>(
      `select count(*) filter(where status='pending')::int as pending,
        count(*) filter(where status='failed' and created_at >= now()-interval '7 days')::int as failed
      from public.message_outbox`)).rows[0]),
  ]);
  return { from,to,publishing,revenue: revenue ? { netPaise: revenue.totals.netPaise, orders: revenue.totals.orders, leads: revenue.leads.total, converted: revenue.leads.converted, rate: revenue.leads.conversionRate, lines: revenue.lines, grossPaise: revenue.totals.grossPaise, refundedPaise: revenue.totals.refundedPaise, pendingOrders: revenue.totals.pendingOrders, failedOrders: revenue.totals.failedOrders, buyers: revenue.buyers, unavailable: revenue.unavailable } : null, leads, scheduler, outbox };
}
