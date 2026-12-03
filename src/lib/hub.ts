// Sections of the Health & Fitness Hub, shared by the hub page, nav, footer and sitemap.
// `featured` tools are the two main ones (exercise library, fitness recipes): they get big cards
// on the home page and the hub. `group` sorts the hub page into train / eat / track.
export type HubGroup = "train" | "eat" | "track";

export const HUB = [
  { href: "/exercises", title: "Exercise Library", text: "Step-by-step form guides for every muscle, with a real anatomy body map.", icon: "Activity", group: "train", featured: true },
  { href: "/recipes", title: "Fitness Recipes", text: "300+ high-protein recipe cards: veg, egg and non-veg, hostel to office.", icon: "ChefHat", group: "eat", featured: true },
  { href: "/workout-planner", title: "Workout Planner", text: "Get a personalised 2–6 day gym or home plan in seconds.", icon: "Dumbbell", group: "train", featured: false },
  { href: "/workouts", title: "Follow-Along Workouts", text: "Press start: moving demos, a timer and a workout log.", icon: "Dumbbell", group: "train", featured: false },
  { href: "/nutrition", title: "Indian Food Tracker", text: "Protein & calories for 60+ Indian foods — log your day.", icon: "Salad", group: "eat", featured: false },
  { href: "/diet-plans", title: "Diet Plans", text: "Veg & non-veg plans for fat loss and muscle gain.", icon: "PieChart", group: "eat", featured: false },
  { href: "/diet-plan-generator", title: "Diet Plan Generator", text: "Your calories, protein and a full day's Indian menu in seconds.", icon: "Target", group: "eat", featured: false },
  { href: "/diet-chart", title: "Personal Diet Chart", text: "A coach-made 7-day Indian chart for your body and food.", icon: "Salad", group: "eat", featured: false },
  { href: "/tools", title: "Health Calculators", text: "BMI, calories, body fat, diabetes risk and 7 more.", icon: "Scale", group: "track", featured: false },
  { href: "/timers", title: "Gym Timers", text: "Tabata, HIIT, rest timer and guided breathing.", icon: "Timer", group: "train", featured: false },
  { href: "/progress", title: "Progress Tracker", text: "Chart your weight and waist week by week.", icon: "Trophy", group: "track", featured: false },
  { href: "/blog", title: "Fitness Blog", text: "Interactive guides written for Indian gym-goers.", icon: "Sparkles", group: "track", featured: false },
] as const satisfies readonly { href: string; title: string; text: string; icon: string; group: HubGroup; featured: boolean }[];

export const HUB_GROUPS: { id: HubGroup; title: string }[] = [
  { id: "train", title: "Train" },
  { id: "eat", title: "Eat right" },
  { id: "track", title: "Track & learn" },
];

/** The diet tools, Fitness Recipes first: the strip on every diet page. */
export const DIET_TOOLS = HUB.filter((h) => h.group === "eat");
