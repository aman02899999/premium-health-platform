// Only fixed public routes are reported; never transmit queries, user IDs or link text.
export type WebsiteIntent = "trial" | "membership" | "coaching" | "fitness_tools" | "library" | "nutrition";
const surfaces = new Set(["/", "/membership", "/health/premium", "/programs", "/tools", "/diet-plans", "/library", "/contact"]);
export function websiteIntent(href: string, current: string): { intent: WebsiteIntent; surface: string } | null {
  try {
    const page = new URL(current);
    if (!surfaces.has(page.pathname)) return null;
    const target = new URL(href, page);
    if (target.origin !== page.origin) return null;
    const path = target.pathname;
    let intent: WebsiteIntent | undefined;
    if ((path === "/" || path === "/contact") && target.hash === "#trial") intent = "trial";
    else if (path === "/membership" || path === "/join") intent = "membership";
    else if (path === "/health/premium" || path === "/health/consultation" || (page.pathname === "/health/premium" && path === "/diet-chart")) intent = "coaching";
    else if (path === "/tools" || path === "/workout-planner" || path === "/nutrition") intent = "fitness_tools";
    else if (path === "/library") intent = "library";
    else if (path === "/diet-plans") intent = "nutrition";
    return intent ? { intent, surface: page.pathname } : null;
  } catch { return null; }
}
