import "server-only";
import { pool } from "@/health/db";

export type CustomerValue = {
  buyers: number; repeatBuyers: number; orders: number; netPaise: number; averageBuyerPaise: number;
  repeatNetPaise: number; excludedOrders: number; excludedNetPaise: number;
};

/** Historical recorded online membership collections, net of recorded refunds.
 * Not predicted lifetime value: excludes desk payments and groups by Indian mobile.
 */
export async function customerValue(): Promise<CustomerValue> {
  const { rows } = await pool.query<{
    buyers: number; repeat_buyers: number; orders: number; net: string;
    repeat_net: string; excluded_orders: number; excluded_net: string;
  }>(`with paid as (
      select regexp_replace(coalesce(phone,''), '\\D', '', 'g') as digits,
             greatest(0, amount_paise - coalesce(refunded_paise,0)) as net
      from public.membership_orders where paid_at is not null and status in ('paid','refunded')
    ), normalized as (
      select case when digits ~ '^[6-9][0-9]{9}$' then digits
                  when digits ~ '^91[6-9][0-9]{9}$' then substring(digits from 3)
                  else null end as phone, net from paid
    ), buyers as (
      select phone, count(*)::int as orders, sum(net) as net from normalized
      where phone is not null and net > 0 group by phone
    )
    select count(*)::int as buyers, count(*) filter (where orders > 1)::int as repeat_buyers,
      coalesce(sum(orders),0)::int as orders, coalesce(sum(net),0)::text as net,
      coalesce(sum(net) filter (where orders > 1),0)::text as repeat_net,
      (select count(*)::int from normalized where phone is null and net > 0) as excluded_orders,
      (select coalesce(sum(net),0)::text from normalized where phone is null and net > 0) as excluded_net
    from buyers`);
  const r = rows[0];
  const netPaise = Number(r.net);
  return { buyers: r.buyers, repeatBuyers: r.repeat_buyers, orders: r.orders, netPaise,
    averageBuyerPaise: r.buyers ? Math.round(netPaise / r.buyers) : 0,
    repeatNetPaise: Number(r.repeat_net), excludedOrders: r.excluded_orders, excludedNetPaise: Number(r.excluded_net) };
}
