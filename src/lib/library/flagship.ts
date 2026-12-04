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

export const DESI_MUSCLE_16: Book = {
  volume: 101,
  slug: "101-desi-muscle-16",
  title: "Desi Muscle 16",
  subtitle: "Gain clean muscle on Indian food: a 16-week plan for thin and skinny-fat beginners",
  category: "Strength & Physique",
  label: "Flagship Programme",
  benefits: [
    "A clean-surplus plan with vegetarian protein and 7 days of muscle meals",
    "A 16-week gym and home plan with 24 illustrated moves",
    "8 Ayurvedic kitchen recipes, a results roadmap and 35 cited sources",
  ],
  tier: "programme",
  price: 999,
  pages: 93,
  chapters: [
    "Why Thin Indians Struggle to Gain Muscle",
    "How Muscle Actually Grows",
    "Your Starting Numbers",
    "The Clean Surplus",
    "Vegetarian Protein That Works",
    "The Gainer Plate and Liquid Calories",
    "Seven Days of Muscle Meals",
    "Supplements, Honestly",
    "Ayurvedic Kitchen Support",
    "The 16-Week Plan",
    "The Exercise Library: 24 Moves, Muscle by Muscle",
    "The Home and Hostel Version",
    "Recovery: Sleep, Steps and Rest Days",
    "Your 16-Week Results Roadmap",
    "The 16-Week Tracker",
    "Safety First: When to See a Doctor",
    "Myths That Keep Indians Thin",
    "After Week 16: Keep Growing",
  ],
  blurb:
    "About 19% of Indian women and 16% of Indian men aged 15–49 are underweight (NFHS-5), and many more have thin arms and very little strength. This 93-page workbook is the system Royal Fitness Club uses to help them grow: a small, clean calorie surplus, protein from dal, paneer, soya, curd and eggs, homemade shakes instead of gainer tubs, a 16-week gym plan with a home and hostel version, an illustrated page for each of its 24 exercises with real-anatomy muscle maps, eight Ayurvedic kitchen recipes that support the plan, an honest supplements chapter, and a results roadmap with four checkpoints.",
  sensitive: true,
};

export const STRONG_WOMEN_12: Book = {
  volume: 102,
  slug: "102-strong-women-12",
  title: "Strong Women 12",
  subtitle: "A 12-week strength plan for Indian women: lift with confidence, eat for iron and protein, at home or in the gym",
  category: "Women's Strength",
  label: "Flagship Programme",
  benefits: [
    "A desi plate built for iron, protein and calcium, with 7 days of meals",
    "A 12-week full-body gym and home plan with 22 illustrated moves",
    "Periods, PCOS and pelvic-floor chapters, 8 Ayurvedic kitchen recipes and 35 cited sources",
  ],
  tier: "programme",
  price: 999,
  pages: 92,
  chapters: [
    "Why Strength Training, Why Now",
    "\"Will I Get Bulky?\"",
    "Your Starting Numbers",
    "The Strong Plate",
    "Protein for Women Who Lift",
    "Iron, Calcium and Vitamin D",
    "Seven Days of Strong Meals",
    "Your Cycle, PCOS and Training",
    "Ayurvedic Kitchen Support",
    "The 12-Week Plan",
    "The Exercise Library: 22 Moves, Muscle by Muscle",
    "The Home Version",
    "Periods, Pelvic Floor and Recovery",
    "Your 12-Week Results Roadmap",
    "The 12-Week Tracker",
    "Safety First: When to See a Doctor",
    "Myths That Keep Indian Women Weak",
    "After Week 12: Keep Getting Stronger",
  ],
  blurb:
    "57% of Indian women aged 15–49 are anaemic, compared with 25% of men, and about 40% of women carry too much fat around the waist (NFHS-5). This 92-page workbook is the system Royal Fitness Club uses to help women get strong: three full-body strength sessions a week for 12 weeks, with a home version, a desi plate built for iron, protein and calcium, an illustrated page for each of its 22 exercises with real-anatomy muscle maps, honest chapters on periods, PCOS and the pelvic floor, eight Ayurvedic kitchen recipes that support the plan, and a results roadmap with three checkpoints.",
  sensitive: true,
};

export const FIT_AFTER_40: Book = {
  volume: 103,
  slug: "103-fit-after-40",
  title: "Fit After 40",
  subtitle: "A 12-week strength, balance and food plan for Indian men and women over 40: rebuild muscle, protect your bones, steady your sugar",
  category: "Healthy Ageing",
  label: "Flagship Programme",
  benefits: [
    "A joint-friendly 12-week gym and home plan with 20 illustrated moves",
    "A daily balance minute, mobility routine and get-up-off-the-floor practice",
    "A Strong-at-40 desi plate for protein, calcium and steady sugar, 8 Ayurvedic kitchen recipes and 34 cited sources",
  ],
  tier: "programme",
  price: 999,
  pages: 90,
  chapters: [
    "Why Muscle Matters After 40",
    "Blood Sugar, Blood Pressure and Bones",
    "Your Starting Numbers",
    "The Strong-at-40 Plate",
    "Protein After 40",
    "Calcium, Vitamin D and B12",
    "Seven Days of Strong Meals",
    "Ayurvedic Kitchen Support",
    "The 12-Week Plan",
    "The Exercise Library: 20 Moves, Muscle by Muscle",
    "Balance and Mobility",
    "The Home Version",
    "Joints, Recovery and Sleep",
    "Your 12-Week Results Roadmap",
    "The 12-Week Tracker",
    "Safety First: When to See a Doctor",
    "Myths That Keep Indians Weak After 40",
    "After Week 12: Keep Getting Stronger",
  ],
  blurb:
    "About 11 in 100 Indian adults have diabetes, 15 more have prediabetes and more than a third have high blood pressure (ICMR-INDIAB, 2023). After 30, adults who do no strength training slowly lose muscle, and the loss speeds up after 60. This 90-page workbook is the system Royal Fitness Club uses to help people over 40 rebuild strength: three joint-friendly full-body sessions a week for 12 weeks, with a home version, a daily balance minute, a desi plate built for protein and calcium, an illustrated page for each of its 20 exercises with real-anatomy muscle maps, chapters on knees, back, sleep and safety, eight Ayurvedic kitchen recipes that support the plan, and a results roadmap with three checkpoints.",
  sensitive: true,
};

export const HOME_FIT_8: Book = {
  volume: 104,
  slug: "104-home-fit-8",
  title: "Home Fit 8",
  subtitle: "An 8-week home strength plan for busy Indian beginners: four 30-minute sessions a week, no gym, no equipment to buy, and a desi plate that supports fat loss",
  category: "Home Training",
  label: "Advanced Programme",
  benefits: [
    "An 8-week home plan: four 25 to 30-minute sessions a week with a chair, a backpack and two water bottles",
    "19 illustrated home moves with real-anatomy muscle maps, and seven ways to make them harder without weights",
    "A desi plate and protein-per-rupee list, a 7-day meal plan, 8 Ayurvedic kitchen recipes and 28 cited sources",
  ],
  tier: "professional",
  price: 499,
  pages: 79,
  chapters: [
    "Why Home Training Works",
    "Your Starting Numbers",
    "The Home Fit Plate",
    "Protein on a Budget",
    "Seven Days of Simple Meals",
    "Ayurvedic Kitchen Support",
    "The 8-Week Plan",
    "The Exercise Library: 19 Home Moves",
    "Make It Harder Without Weights",
    "Short on Time: 10-Minute Days",
    "Your 8-Week Results Roadmap",
    "The 8-Week Tracker",
    "Safety First: When to See a Doctor",
    "After Week 8: Keep Going",
  ],
  blurb:
    "About half of Indian adults don't get the WHO minimum of activity each week, and women are far less active than men (Lancet Global Health, 2024). This 79-page workbook is a home plan for busy beginners: four short strength sessions a week for 8 weeks with nothing to buy, an illustrated page for each of its 19 home exercises with real-anatomy muscle maps, seven ways to make moves harder without weights, 10-minute circuits for busy days, a desi plate with a protein-per-rupee list, eight Ayurvedic kitchen recipes that support the plan, and a results roadmap with two checkpoints.",
  sensitive: true,
};

export const FLAGSHIP_BOOKS: Book[] = [DESI_RESET, DESI_MUSCLE_16, STRONG_WOMEN_12, FIT_AFTER_40, HOME_FIT_8];

/** Each programme's own sales page. */
export const FLAGSHIP_PAGE: Record<string, string> = { [DESI_RESET.slug]: "/reset", [DESI_MUSCLE_16.slug]: "/muscle", [STRONG_WOMEN_12.slug]: "/strong-women", [FIT_AFTER_40.slug]: "/fit-after-40", [HOME_FIT_8.slug]: "/home-fit-8" };

/** The coached version of the Desi Reset, sold after a call (payment link from admin, not the cart). */
export const DESI_RESET_COACHING = {
  name: "Royal Reset 12-Week Coaching",
  price: 7999,
  /** Book buyers get the book's price off. */
  bookBuyerPrice: 7999 - DESI_RESET.price,
  /** In the gym in Sector 93: coaching plus gym membership for the whole programme. */
  inGymPrice: 9999,
  inGymBookBuyerPrice: 9999 - DESI_RESET.price,
  weeks: 12,
} as const;

export const isFlagshipSlug = (slug: string) => FLAGSHIP_BOOKS.some((b) => b.slug === slug);

/** Any PDF the shop sells: a library volume or a flagship programme. */
export const isLibraryProductSlug = (slug: string) => isFlagshipSlug(slug) || BOOKS.some((b) => b.slug === slug);

/** The coached version of Desi Muscle 16, sold after a call (payment link from admin, not the cart). */
export const DESI_MUSCLE_COACHING = {
  name: "Royal Muscle 16-Week Coaching",
  price: 9999,
  /** Book buyers get the book's price off. */
  bookBuyerPrice: 9999 - DESI_MUSCLE_16.price,
  /** In the gym in Sector 93: coaching plus gym membership for the whole programme. */
  inGymPrice: 12999,
  inGymBookBuyerPrice: 12999 - DESI_MUSCLE_16.price,
  weeks: 16,
} as const;

/** The coached version of Strong Women 12, sold after a call (payment link from admin, not the cart). */
export const STRONG_WOMEN_COACHING = {
  name: "Royal Strong Women 12-Week Coaching",
  price: 7999,
  /** Book buyers get the book's price off. */
  bookBuyerPrice: 7999 - STRONG_WOMEN_12.price,
  /** In the gym in Sector 93: coaching plus gym membership for the whole programme. */
  inGymPrice: 9999,
  inGymBookBuyerPrice: 9999 - STRONG_WOMEN_12.price,
  weeks: 12,
} as const;

/** The coached version of Fit After 40, sold after a call (payment link from admin, not the cart). */
export const FIT_AFTER_40_COACHING = {
  name: "Royal Fit After 40 12-Week Coaching",
  price: 7999,
  /** Book buyers get the book's price off. */
  bookBuyerPrice: 7999 - FIT_AFTER_40.price,
  /** In the gym in Sector 93: coaching plus gym membership for the whole programme. */
  inGymPrice: 9999,
  inGymBookBuyerPrice: 9999 - FIT_AFTER_40.price,
  weeks: 12,
} as const;
