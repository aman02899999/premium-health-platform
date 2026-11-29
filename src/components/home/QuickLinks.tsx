import Link from "next/link";
import { ArrowUpRight, BookOpen, ClipboardList, Gift, Salad, Trophy, UserPlus, type LucideIcon } from "lucide-react";
import type { QuickLinkId, QuickTile } from "@/lib/quick-links";

const ICONS: Record<QuickLinkId, LucideIcon> = {
  "diet-trial": Salad,
  festive: Gift,
  join: UserPlus,
  "diet-plan": ClipboardList,
  library: BookOpen,
  challenge: Trophy,
};

/**
 * One-tap buttons under the home hero. Server-rendered plain links with no client JS or images,
 * so they add nothing to layout shift and work before the page has finished loading.
 */
export function QuickLinks({ tiles }: { tiles: QuickTile[] }) {
  if (!tiles.length) return null;
  return (
    <nav aria-label="Quick access" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {tiles.map((t) => {
          const Icon = ICONS[t.id];
          return (
            <li key={t.id} className="min-w-0 odd:last:col-span-2 lg:odd:last:col-span-1">
              <Link
                href={t.href}
                className={`glass group relative flex h-full min-h-[7.25rem] flex-col rounded-2xl p-3.5 transition hover:ring-1 hover:ring-brand/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-4 ${t.hot ? "brand-border" : ""}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/15">
                    <Icon aria-hidden className="h-[18px] w-[18px] text-brand" />
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-5 whitespace-nowrap ${t.hot ? "bg-brand text-white" : "bg-white/10 text-white/85"}`}>{t.price}</span>
                </span>
                <span className="mt-2.5 flex items-start gap-1 text-[15px] font-bold leading-tight text-white">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{t.label}</span>
                  <ArrowUpRight aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                {t.note && <span className="mt-1 line-clamp-2 text-xs leading-snug text-white/60">{t.note}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
