import { BOOKS, type Book } from "./catalog";

// Flagship programmes: bigger, stand-alone guides sold next to the Premium Library but not part of
// it. They are bought through the same cart and checkout, never count towards the multi-book
// discount, and are not included in the complete library or any bundle.

/** Volume numbers from 100 up are flagship programmes (the library runs 1–65). */
export const DESI_RESET: Book = {
  volume: 100,
  slug: "100-the-12-week-desi-reset",
  title: "The 12-Week Desi Reset",
  subtitle: "Lose belly fat, protect your blood sugar and get stronger: a complete plan for Indian lives",
  category: "Health & Lifestyle Medicine",
  label: "Flagship Programme",
  benefits: [
    "A desi plate system and 7 days of Indian meals",
    "A 12-week strength plan with 20 illustrated moves",
    "8 Ayurvedic kitchen recipes, a results roadmap and 34 cited sources",
  ],
  tier: "programme",
  price: 999,
  pages: 105,
  chapters: [
    "Why Your Waist Matters More Than Your Weight",
    "How Fat Loss Actually Works",
    "Your Starting Numbers",
    "The Desi Plate Method",
    "Protein, the Indian Way",
    "Calories Without Obsession",
    "Eating for Steady Blood Sugar",
    "Seven Days of Desi Meals",
    "Ayurvedic Kitchen Support",
    "The 12-Week Training Plan",
    "The Exercise Library: 20 Moves, Muscle by Muscle",
    "Steps: The Fat Loss Habit Nobody Talks About",
    "Sleep, Stress and Fat Loss",
    "Your 12-Week Results Roadmap",
    "The 12-Week Tracker",
    "Safety First: When to See a Doctor",
    "Myths That Keep Indians Stuck",
    "After Week 12: Keep It for Life",
  ],
  blurb:
    "About 40% of Indian women and 12% of Indian men carry too much fat around the waist, and 136 million Indians have prediabetes. This 105-page workbook is the system Royal Fitness Club uses to tackle both: a desi plate method, protein from everyday Indian food, a 12-week strength plan with gym and home versions, an illustrated page for each of its 20 exercises with real-anatomy muscle maps, eight Ayurvedic kitchen recipes that support the plan, a results roadmap with three checkpoints, and a weekly tracker that tells you what to change when progress stalls.",
  sensitive: true,
};

export const FLAGSHIP_BOOKS: Book[] = [DESI_RESET];

/** Each programme's own sales page. */
export const FLAGSHIP_PAGE: Record<string, string> = { [DESI_RESET.slug]: "/reset" };

/** The coached version of the Desi Reset, sold after a call (payment link from admin, not the cart). */
export const DESI_RESET_COACHING = {
  name: "Royal Reset 12-Week Coaching",
  price: 7999,
  /** Book buyers get the book's price off. */
  bookBuyerPrice: 7999 - DESI_RESET.price,
  weeks: 12,
} as const;

export const isFlagshipSlug = (slug: string) => FLAGSHIP_BOOKS.some((b) => b.slug === slug);

/** Any PDF the shop sells: a library volume or a flagship programme. */
export const isLibraryProductSlug = (slug: string) => isFlagshipSlug(slug) || BOOKS.some((b) => b.slug === slug);
