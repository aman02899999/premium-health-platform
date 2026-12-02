"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Calculator, ChevronRight, CreditCard, Dumbbell, HeartPulse, Home, Images, Menu, Newspaper, Phone, Salad, ShoppingBag, Smartphone, Stethoscope, Store, UserRound, X, type LucideIcon } from "lucide-react";
import { healthHref } from "@/lib/portal";
import { NAV } from "@/lib/site";
import { Logo } from "./Logo";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { supabaseConfigured } from "@/lib/supabase/config";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/": Home,
  "/programs": Dumbbell,
  "/membership": CreditCard,
  "/health-hub": Stethoscope,
  "/tools": Calculator,
  "/blog": Newspaper,
  "/library": BookOpen,
  "/store": Store,
  "/gallery": Images,
  "/contact": Phone,
};

/** `storeOpen` false (the admin switch) hides every supplement-store link. */
export function Header({ name, phoneHref, announcement, storeOpen }: { name: string; phoneHref: string; announcement: string; storeOpen: boolean }) {
  const pathname = usePathname();
  const nav = storeOpen ? NAV : NAV.filter((item) => item.href !== "/store");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const toggle = toggleRef.current;
    drawer?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
      if (e.key !== "Tab" || !drawer) return;
      const items = [...drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(el => el.getClientRects().length > 0);
      const first = items[0], last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 80rem)");
    const onDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", onDesktop);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", onDesktop);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (toggle?.getClientRects().length) toggle.focus();
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-50 max-lg:[&:has(+main>[data-home-hero])]:sticky">
      {announcement && (
        <div
          className={`announce-bar overflow-hidden border-b border-[#e5c78b]/20 bg-gradient-to-r from-[#111c2a] via-[#3e3324] to-[#111c2a] text-center text-xs font-semibold text-white transition-all duration-300 ${
            scrolled ? "max-h-0 py-0" : "max-h-10 py-2"
          }`}
        >
          {announcement}
        </div>
      )}
      <div className={`transition-all duration-300 ${scrolled ? "border-b border-[#e5c78b]/20 bg-[#080f1b]/95 py-2.5 shadow-[0_8px_32px_#0005] backdrop-blur-xl" : "border-b border-white/10 bg-[#080f1b]/75 py-4 backdrop-blur-md"}`}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 min-[106.25rem]:max-w-[1600px]" aria-label="Main">
          {/* The full menu needs the room on laptops: there the logo is the badge alone (the link
              label names the club); the wordmark comes back on wide screens and wherever the menu is folded. */}
          <Link href="/" aria-label={name} onClick={() => setOpen(false)} className="shrink-0">
            <Logo name={name} textClassName="xl:hidden min-[106.25rem]:block" />
          </Link>
          <ul className="hidden items-center gap-0.5 xl:flex min-[106.25rem]:gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors min-[106.25rem]:px-3.5 ${
                    isActive(item.href) ? "bg-[#e5c78b]/10 text-[#f3dcb0] ring-1 ring-[#e5c78b]/25" : "text-white/80 hover:bg-white/5 hover:text-[#f3dcb0]"
                  }`}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href={phoneHref} className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-brand hover:text-brand sm:flex" aria-label="Call the gym">
              <Phone className="h-4 w-4" />
            </a>
            <a href={healthHref} className="hidden h-10 items-center gap-1.5 rounded-full border border-emerald-400/40 px-3 text-xs font-bold text-emerald-300 hover:border-emerald-300 hover:text-emerald-200 md:flex" title="Bharat Health Guide" aria-label="Bharat Health Guide">
              <HeartPulse className="h-4 w-4" /> <span className="xl:hidden min-[106.25rem]:inline">Health</span>
            </a>
            {storeOpen && (
            <Link href="/shop" className="hidden h-10 items-center gap-1.5 rounded-full border border-amber-400/40 px-3 text-xs font-bold text-amber-300 hover:border-amber-300 hover:text-amber-200 xl:flex" title="Royal Supplements Store" aria-label="Royal Supplements Store">
              <ShoppingBag className="h-4 w-4" /> <span className="xl:hidden min-[106.25rem]:inline">Shop</span>
            </Link>
            )}
            <AccountMenu />
            <Link href="/contact#trial" className="hidden whitespace-nowrap rounded-full bg-gradient-to-br from-[#f4dfb7] to-[#c49a60] px-5 py-2.5 text-sm font-bold text-[#101827] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:inline-block">
              Free Trial
            </Link>
            <button
              type="button"
              ref={toggleRef}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e5c78b]/35 text-[#f3dcb0] focus-visible:outline-2 focus-visible:outline-offset-4 xl:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile drawer: slides in from the right, scrolls on short screens, CTA pinned at the bottom. */}
      {/* The closed drawer is only "invisible", which Next still counts as on screen, so its links
          don't prefetch: otherwise every page load on a phone fetched every page in the menu. */}
      <div className={`fixed inset-0 z-10 xl:hidden ${open ? "visible" : "invisible"}`} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <div
          id="mobile-menu"
          ref={drawerRef}
          inert={!open}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 right-0 flex h-[100dvh] w-[min(88vw,380px)] flex-col border-l border-[#e5c78b]/25 bg-gradient-to-br from-[#1c2a3b] via-[#101925] to-[#080f1b] shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#e5c78b]">Royal Fitness / Explore</p><span className="font-display text-xl tracking-wide text-white">Your fitness journey</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-3" aria-label="Mobile">
            <ul className="space-y-0.5">
              {nav.map((item) => {
                const Icon = NAV_ICONS[item.href] ?? ChevronRight;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link prefetch={false}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold transition-colors ${
                        active ? "bg-[#e5c78b]/10 text-white ring-1 ring-[#e5c78b]/35" : "text-white/80 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${active ? "text-[#e5c78b]" : "text-white/65"}`} />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight className="h-4 w-4 text-white/25" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">More from us</p>
            <ul className="mt-2 space-y-2">
              <li>
                <Link prefetch={false} href="/app" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold text-sky hover:bg-white/5">
                  <Smartphone className="h-5 w-5 shrink-0" /> Get the app
                </Link>
              </li>
              {supabaseConfigured && (
                <li>
                  <Link prefetch={false} href="/account" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold text-sky hover:bg-white/5">
                    <UserRound className="h-5 w-5 shrink-0" /> My account
                  </Link>
                </li>
              )}
              {supabaseConfigured && (
                <li>
                  <Link prefetch={false} href="/account/plans" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold text-sky hover:bg-white/5">
                    <Salad className="h-5 w-5 shrink-0" /> My diet &amp; workout plans
                  </Link>
                </li>
              )}
              <li>
                <a href={healthHref} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/5 px-3 py-3 text-[15px] font-semibold text-emerald-300 hover:bg-emerald-500/10">
                  <HeartPulse className="h-5 w-5 shrink-0" /> Bharat Health Guide
                </a>
              </li>
              {storeOpen && (
              <li>
                <Link prefetch={false} href="/shop" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-500/5 px-3 py-3 text-[15px] font-semibold text-amber-300 hover:bg-amber-500/10">
                  <ShoppingBag className="h-5 w-5 shrink-0" /> Royal Supplements Store
                </Link>
              </li>
              )}
            </ul>
          </nav>

          <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-white/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Link prefetch={false} href="/contact#trial" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full bg-gradient-to-br from-[#f4dfb7] to-[#c49a60] px-5 py-3 text-sm font-bold text-[#101827] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Book Free Trial
            </Link>
            <a href={phoneHref} aria-label="Call the gym" className="flex h-11 w-11 items-center justify-center self-center rounded-full border border-white/15 text-white/80 hover:border-brand hover:text-brand">
              <Phone className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
