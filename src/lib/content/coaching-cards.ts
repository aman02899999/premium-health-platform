export const CARD_SECTIONS = [
  { id: "fitness", label: "Fitness", description: "One beginner-friendly movement per card." },
  { id: "nutrition", label: "Nutrition", description: "One complete adult recipe per card, with exact quantities and yield." },
  { id: "baby-care", label: "Baby care", description: "One supervised play activity at a time, from birth to age three." },
] as const;

type CardSection = (typeof CARD_SECTIONS)[number]["id"];

export type CoachingCard = {
  id: string;
  section: CardSection;
  title: string;
  tag: string;
  note: string;
  steps: readonly string[];
  ingredients?: readonly string[];
  safety?: string;
  source?: { label: string; href: string };
  visual: "chair" | "wall" | "heels" | "moong" | "paneer" | "chana" | "smile" | "mirror" | "peek" | "ball" | "book";
  cta: { label: string; href: string };
};

const strength = { label: "NHS strength exercises", href: "https://www.nhs.uk/live-well/exercise/strength-exercises/" };
const workout = { label: "Open the workout planner", href: "/workout-planner" };
const foodTracker = { label: "Log this meal", href: "/nutrition" };
const cdc = (age: string, label: string) => ({ label, href: `https://www.cdc.gov/act-early/milestones/${age}.html` });
const babyCta = { label: "See the next baby-care activity", href: "#baby-care" };

export const COACHING_CARDS: readonly CoachingCard[] = [
  {
    id: "chair-sit-to-stand", section: "fitness", visual: "chair", tag: "Beginner · Lower body",
    title: "Build leg strength with a chair",
    note: "Sit-to-stand · one movement, no gym equipment.",
    steps: ["Sit near the front of a sturdy, non-wheeled chair with both feet flat and hip-width apart.", "Lean slightly forward and stand tall without rushing.", "Move your hips back and lower yourself until seated. Reset before the next repetition."],
    safety: "Use your hands for support if needed. Stop if the movement hurts.",
    source: strength, cta: workout,
  },
  {
    id: "wall-press-up", section: "fitness", visual: "wall", tag: "Beginner · Upper body",
    title: "Start push-ups at the wall",
    note: "Wall press-up · start with a distance you can control.",
    steps: ["Face a solid wall and place your hands on it at shoulder height.", "Keep your body in a straight line as you bend your elbows and bring your chest toward the wall.", "Press away slowly until you return to the starting position."],
    safety: "Move your feet closer to the wall to make the exercise easier.",
    source: strength, cta: workout,
  },
  {
    id: "supported-heel-raise", section: "fitness", visual: "heels", tag: "Beginner · Calves",
    title: "Train your calves without weights",
    note: "Supported heel raise · one slow rise and lower.",
    steps: ["Stand behind a sturdy chair and hold its back for balance.", "Rise onto the balls of both feet without rolling your ankles out.", "Lower both heels slowly. Reset your balance before repeating."],
    safety: "Keep the chair on a level, non-slip surface.",
    source: strength, cta: workout,
  },
  {
    id: "moong-salad", section: "nutrition", visual: "moong", tag: "Weight management meal idea · 10 min with cooked dal",
    title: "Make a crunchy lemon moong bowl",
    note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["¾ cup cooked, drained whole green moong", "½ cup diced cucumber", "½ cup diced tomato", "1 tbsp lemon juice", "1 tsp olive or mustard oil", "¼ tsp roasted cumin and a pinch of salt"],
    steps: ["Combine the cooked moong, cucumber and tomato in a bowl.", "Stir together the lemon juice, oil, cumin and salt.", "Toss with the dressing and serve immediately."],
    safety: "Use cooked whole moong, not raw sprouts.", cta: foodTracker,
  },
  {
    id: "paneer-rice-bowl", section: "nutrition", visual: "paneer", tag: "Lean-gain meal idea · 15 min with cooked rice",
    title: "Turn paneer and rice into a one-pan bowl",
    note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["100 g paneer, cut into cubes", "¾ cup cooked rice", "½ cup sliced capsicum", "¼ cup chopped onion", "1 tsp oil", "¼ tsp cumin seeds, a pinch of salt and 1 tsp lemon juice"],
    steps: ["Heat the oil and cumin in a pan. Add the onion and capsicum and cook until softened.", "Add paneer and salt. Turn the cubes until lightly golden and hot throughout.", "Add freshly cooked rice to a bowl, spoon over the paneer mix and finish with lemon."],
    safety: "Contains milk.", cta: foodTracker,
  },
  {
    id: "chana-roti-wrap", section: "nutrition", visual: "chana", tag: "Maintenance meal idea · 10 min",
    title: "Roll up a lemon chana roti wrap",
    note: "Makes 1 wrap · serves 1 adult.",
    ingredients: ["1 medium whole-wheat roti", "½ cup cooked, drained chickpeas", "¼ cup grated carrot", "¼ cup shredded cabbage", "2 tbsp plain curd", "1 tsp lemon juice and a pinch of roasted cumin"],
    steps: ["Mash the chickpeas lightly with the curd, lemon juice and cumin.", "Warm the roti, spread the filling down the middle and top with carrot and cabbage.", "Fold the bottom edge over the filling, roll snugly and serve."],
    safety: "Contains wheat and milk.", cta: foodTracker,
  },
  {
    id: "face-to-face-talk", section: "baby-care", visual: "smile", tag: "Birth to 3 months",
    title: "Try a little face-to-face chat",
    note: "One quiet activity during awake, calm time.",
    steps: ["Hold your awake baby securely and support their head and neck.", "Look at them, smile and say a few gentle words.", "Pause so they can look, move or make a sound. Answer softly."],
    safety: "Stop if your baby turns away or seems tired. No response is required.",
    source: cdc("2-months", "CDC · 2-month activity ideas"), cta: babyCta,
  },
  {
    id: "mirror-play", section: "baby-care", visual: "mirror", tag: "Around 6 months",
    title: "Say hello in a baby-safe mirror",
    note: "One short activity, with a caregiver right beside the baby.",
    steps: ["Hold a shatter-resistant baby mirror yourself.", "Sit close, let your baby look and name what you both see.", "Smile or copy a sound, then pause. Put the mirror away when play ends."],
    safety: "Do not use glass or leave your baby alone with the mirror.",
    source: cdc("6-months", "CDC · 6-month activity ideas"), cta: babyCta,
  },
  {
    id: "peek-a-boo", section: "baby-care", visual: "peek", tag: "Around 12 months",
    title: "Make one round of peek-a-boo",
    note: "One face-to-face game, without props.",
    steps: ["Sit at your child’s level.", "Cover your own eyes with your hands for a moment, then uncover them and say “peek-a-boo.”", "Pause. Repeat only if your child seems interested."],
    safety: "Keep your child’s face uncovered. Play while they are awake and supervised.",
    source: cdc("1-year", "CDC · 1-year activity ideas"), cta: babyCta,
  },
  {
    id: "roll-a-ball", section: "baby-care", visual: "ball", tag: "Around 2 years",
    title: "Take turns rolling a soft ball",
    note: "One floor game for you and your toddler.",
    steps: ["Sit opposite each other on a clear floor.", "Roll a large, soft ball gently toward your child.", "Invite them to roll it back, then wait and let them choose whether to join in."],
    safety: "Use a ball too large to fit in their mouth. Keep clear of stairs.",
    source: cdc("2-years", "CDC · 2-year activity ideas"), cta: babyCta,
  },
  {
    id: "picture-book-talk", section: "baby-care", visual: "book", tag: "Around 3 years",
    title: "Turn one picture into a conversation",
    note: "One shared reading activity with a familiar book.",
    steps: ["Let your child choose a picture book and open it together.", "Point to one picture and ask what is happening.", "Give them time to answer. Add one detail or let them turn the page."],
    safety: "Treat this as play, not a test. Ask your pediatrician if you have any developmental concerns.",
    source: cdc("3-years", "CDC · 3-year activity ideas"), cta: { label: "See more age-by-age guidance", href: "https://www.cdc.gov/act-early/milestones/" },
  },
];
