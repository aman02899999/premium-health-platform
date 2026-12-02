"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isContactHref, stepsForPath, type SiteStep } from "@/lib/growth/funnel-map";

// Counts the website side of the sales funnel (Admin → Leads → Funnel map). Each step is sent at
// most once per browser visit (this tab's session), so the numbers mean "visits that got this far".
// Sends only the step name: no cookies, IDs or anything about the visitor.

function send(step: SiteStep) {
  try {
    const key = `rfc-funnel-${step}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    return; // storage blocked: skip rather than count the same visit many times
  }
  fetch("/api/funnel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ step }), keepalive: true }).catch(() => {});
}

export function FunnelBeacon() {
  const path = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    for (const step of stepsForPath(path)) send(step);
  }, [path]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a && isContactHref(a.getAttribute("href") ?? "")) {
        send("tap");
        send("reach");
      }
    };
    const onFocus = (e: FocusEvent) => {
      if ((e.target as Element | null)?.closest?.("form[data-funnel='lead']")) {
        send("form");
        send("reach");
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("focusin", onFocus);
    };
  }, []);

  return null;
}
