import Link from "next/link";
import { DIET_TOOLS } from "@/lib/hub";
import { Icon } from "@/components/Icon";

/** The diet tools in one row, Fitness Recipes first. Sits at the top of every diet page. */
export function DietTools({ current }: { current: string }) {
  return (
    <nav aria-label="Diet tools" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-2 pb-1">
        {DIET_TOOLS.map((t) => {
          const active = current === t.href;
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active ? "border-brand bg-brand-strong text-white" : t.featured ? "border-brand/60 text-white hover:bg-white/5" : "border-white/15 text-white/75 hover:border-brand hover:text-white"
                }`}
              >
                <Icon name={t.icon} className={`h-4 w-4 ${active ? "text-white" : "text-brand"}`} />
                {t.title}
                {t.featured && !active && <span className="rounded-full bg-brand/20 px-1.5 text-[10px] font-bold uppercase tracking-wide text-brand">New</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
