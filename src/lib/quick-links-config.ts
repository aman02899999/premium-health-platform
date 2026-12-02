// Quick-access buttons on the gym home page: the parts the admin edits. No heavy imports here,
// because the admin panel (a client component) loads this file. Rendering is in ./quick-links.ts.

export const QUICK_LINK_IDS = ["diet-trial", "festive", "join", "diet-plan", "library", "challenge"] as const;
export type QuickLinkId = (typeof QUICK_LINK_IDS)[number];

/** What the admin saves in site_content.quickLinks. */
export type QuickLink = { id: QuickLinkId; label: string; note: string; show: boolean };

export const DEFAULT_LABEL: Record<QuickLinkId, string> = {
  "diet-trial": "7-day diet trial",
  festive: "Festive offer",
  join: "Join online",
  "diet-plan": "Personal diet plan",
  library: "eBook library",
  challenge: "Knowledge Challenge",
};

export const QUICK_LINK_OPTIONS = QUICK_LINK_IDS.map((id) => ({ value: id, label: DEFAULT_LABEL[id] }));

export const DEFAULT_QUICK_LINKS: QuickLink[] = [
  { id: "diet-trial", label: DEFAULT_LABEL["diet-trial"], note: "Your own chart in 48 hrs", show: true },
  { id: "festive", label: DEFAULT_LABEL.festive, note: "Bonus days on every plan", show: true },
  { id: "join", label: DEFAULT_LABEL.join, note: "Pay by UPI, start today", show: true },
  { id: "diet-plan", label: DEFAULT_LABEL["diet-plan"], note: "Made by our coaches", show: true },
  { id: "library", label: DEFAULT_LABEL.library, note: "Instant PDF download", show: true },
  { id: "challenge", label: DEFAULT_LABEL.challenge, note: "Monthly quiz, win prizes", show: false },
];
