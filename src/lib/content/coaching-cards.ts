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
  focus?: string;
  steps: readonly string[];
  ingredients?: readonly string[];
  safety?: string;
  source?: { label: string; href: string };
  visual: "chair" | "wall" | "heels" | "moong" | "paneer" | "chana" | "smile" | "mirror" | "peek" | "ball" | "book" |
    "bridge" | "bird-dog" | "row" | "raise" | "chilla" | "curd" | "poha" | "barley" | "toast";
  cta: { label: string; href: string };
};

const strength = { label: "NHS strength exercises", href: "https://www.nhs.uk/live-well/exercise/strength-exercises/" };
const workout = { label: "Open the workout planner", href: "/workout-planner" };
const nasm = { label: "NASM exercise library", href: "https://www.nasm.org/resource-center/exercise-library" };
const foodTracker = { label: "Log this meal", href: "/nutrition" };
const cdc = (age: string, label: string) => ({ label, href: `https://www.cdc.gov/act-early/milestones/${age}.html` });
const babyCta = { label: "See the next baby-care activity", href: "#baby-care" };

export const COACHING_CARDS: readonly CoachingCard[] = [
  {
    id: "chair-sit-to-stand", section: "fitness", visual: "chair", focus: "Lower body", tag: "Beginner · Lower body",
    title: "Build leg strength with a chair",
    note: "Sit-to-stand · one movement, no gym equipment.",
    steps: ["Sit near the front of a sturdy, non-wheeled chair with both feet flat and hip-width apart.", "Lean slightly forward and stand tall without rushing.", "Move your hips back and lower yourself until seated. Reset before the next repetition."],
    safety: "Use your hands for support if needed. Stop if the movement hurts.",
    source: strength, cta: workout,
  },
  {
    id: "wall-press-up", section: "fitness", visual: "wall", focus: "Beginner push-ups", tag: "Beginner · Upper body",
    title: "Start push-ups at the wall",
    note: "Wall press-up · start with a distance you can control.",
    steps: ["Face a solid wall and place your hands on it at shoulder height.", "Keep your body in a straight line as you bend your elbows and bring your chest toward the wall.", "Press away slowly until you return to the starting position."],
    safety: "Move your feet closer to the wall to make the exercise easier.",
    source: strength, cta: workout,
  },
  {
    id: "supported-heel-raise", section: "fitness", visual: "heels", focus: "Calves", tag: "Beginner · Calves",
    title: "Train your calves without weights",
    note: "Supported heel raise · one slow rise and lower.",
    steps: ["Stand behind a sturdy chair and hold its back for balance.", "Rise onto the balls of both feet without rolling your ankles out.", "Lower both heels slowly. Reset your balance before repeating."],
    safety: "Keep the chair on a level, non-slip surface.",
    source: strength, cta: workout,
  },
  {
    id: "glute-bridge", section: "fitness", visual: "bridge", focus: "Glutes",
    title: "Train your glutes with a floor bridge", tag: "Glutes · Bodyweight",
    note: "Glute bridge · start with 5 slow lifts on a mat.",
    steps: ["Lie on your back with knees bent, feet flat and about hip-width apart.", "Press your feet into the floor and lift your hips until your torso and thighs form a line, without arching your lower back.", "Pause briefly, then lower your hips under control."],
    safety: "Use a smaller lift if you feel your lower back taking over. Stop if the movement hurts.",
    source: nasm, cta: workout,
  },
  {
    id: "bird-dog", section: "fitness", visual: "bird-dog", focus: "Core stability",
    title: "Practise core control with a bird dog", tag: "Core stability · Bodyweight",
    note: "Bird dog · try 4 controlled repetitions on each side.",
    steps: ["Start on hands and knees, with hands under shoulders and knees under hips.", "Reach one arm forward and the opposite leg back while keeping your hips level.", "Return slowly, then repeat on the other side."],
    safety: "If you lose balance, move just one limb at a time.",
    source: { label: "ACE · Bird-dog", href: "https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/" }, cta: workout,
  },
  {
    id: "dumbbell-row", section: "fitness", visual: "row", focus: "Upper back",
    title: "Build your upper back with a dumbbell row", tag: "Upper back · Light dumbbell",
    note: "Supported one-arm row · try 5 controlled pulls on each side.",
    steps: ["Brace one hand on a stable gym bench, stagger your feet and hinge forward from your hips.", "With a light dumbbell hanging from your free hand, pull your elbow toward your back pocket without twisting.", "Lower the dumbbell slowly. Keep the movement controlled before switching sides."],
    safety: "Use a sturdy, non-moving bench and a weight that lets you keep your torso still.",
    source: nasm, cta: workout,
  },
  {
    id: "dumbbell-lateral-raise", section: "fitness", visual: "raise", focus: "Side shoulders",
    title: "Train your side shoulders with a lateral raise", tag: "Side shoulders · Light dumbbells",
    note: "Dumbbell lateral raise · try 5 slow raises without swinging.",
    steps: ["Stand tall with light dumbbells by your sides and a slight bend in both elbows.", "Raise your arms out and a little forward, stopping at or below shoulder height.", "Lower slowly to your sides. Keep your neck relaxed."],
    safety: "Start light and stay in a comfortable range. Do not push through shoulder pain.",
    source: nasm, cta: workout,
  },
  {
    id: "moong-salad", section: "nutrition", visual: "moong", focus: "Weight management", tag: "Weight management meal idea · 10 min with cooked dal",
    title: "Make a crunchy lemon moong bowl",
    note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["¾ cup cooked, drained whole green moong", "½ cup diced cucumber", "½ cup diced tomato", "1 tbsp lemon juice", "1 tsp olive or mustard oil", "¼ tsp roasted cumin and a pinch of salt"],
    steps: ["Combine the cooked moong, cucumber and tomato in a bowl.", "Stir together the lemon juice, oil, cumin and salt.", "Toss with the dressing and serve immediately."],
    safety: "Use cooked whole moong, not raw sprouts.", cta: foodTracker,
  },
  {
    id: "paneer-rice-bowl", section: "nutrition", visual: "paneer", focus: "Lean gain", tag: "Lean-gain meal idea · 15 min with cooked rice",
    title: "Turn paneer and rice into a one-pan bowl",
    note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["100 g paneer, cut into cubes", "¾ cup cooked rice", "½ cup sliced capsicum", "¼ cup chopped onion", "1 tsp oil", "¼ tsp cumin seeds, a pinch of salt and 1 tsp lemon juice"],
    steps: ["Heat the oil and cumin in a pan. Add the onion and capsicum and cook until softened.", "Add paneer and salt. Turn the cubes until lightly golden and hot throughout.", "Add freshly cooked rice to a bowl, spoon over the paneer mix and finish with lemon."],
    safety: "Contains milk.", cta: foodTracker,
  },
  {
    id: "chana-roti-wrap", section: "nutrition", visual: "chana", focus: "Maintenance", tag: "Maintenance meal idea · 10 min",
    title: "Roll up a lemon chana roti wrap",
    note: "Makes 1 wrap · serves 1 adult.",
    ingredients: ["1 medium whole-wheat roti", "½ cup cooked, drained chickpeas", "¼ cup grated carrot", "¼ cup shredded cabbage", "2 tbsp plain curd", "1 tsp lemon juice and a pinch of roasted cumin"],
    steps: ["Mash the chickpeas lightly with the curd, lemon juice and cumin.", "Warm the roti, spread the filling down the middle and top with carrot and cabbage.", "Fold the bottom edge over the filling, roll snugly and serve."],
    safety: "Contains wheat and milk.", cta: foodTracker,
  },
  {
    id: "moong-paneer-chilla", section: "nutrition", visual: "chilla", focus: "Vegetarian breakfast",
    tag: "Vegetarian breakfast · 20 min after soaking",
    title: "Make two golden moong and paneer chillas", note: "Makes 2 chillas · serves 1 adult.",
    ingredients: ["⅓ cup dry split yellow moong dal", "¼ cup fresh water for blending, plus water for soaking", "60 g crumbled paneer", "2 tbsp finely chopped spring onion", "¼ tsp cumin powder", "⅛ tsp salt", "2 tsp oil, divided"],
    steps: ["Soak the dal for 3 hours, then drain. Blend with the fresh water, cumin and salt until smooth.", "Brush a pan with half the oil. Spread half the batter in a thin round and cook until the top sets; flip and finish cooking. Repeat with remaining oil and batter.", "Divide the paneer and spring onion between the two chillas. Fold and serve warm."],
    safety: "Contains milk.", cta: foodTracker,
  },
  {
    id: "banana-curd-oat-bowl", section: "nutrition", visual: "curd", focus: "Post-workout snack",
    tag: "Post-workout snack · 5 min",
    title: "Mix a banana, curd and peanut bowl", note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["¾ cup plain thick curd", "1 small ripe banana", "2 tbsp rolled oats", "1 tbsp unsweetened peanut butter", "¼ tsp ground cinnamon"],
    steps: ["Mash half the banana with the curd and cinnamon.", "Stir in the rolled oats and slice the remaining banana over the top.", "Drizzle with peanut butter and serve chilled."],
    safety: "Contains milk and peanuts. Check the oat label if avoiding gluten.", cta: foodTracker,
  },
  {
    id: "paneer-pea-poha", section: "nutrition", visual: "poha", focus: "Quick lunch",
    tag: "Quick lunch · 20 min",
    title: "Cook a bright paneer and pea poha", note: "Makes 1 bowl · serves 1 adult.",
    ingredients: ["½ cup thick poha", "75 g diced paneer", "½ cup frozen peas", "¼ cup chopped onion", "1 tsp oil", "¼ tsp cumin seeds", "⅛ tsp turmeric", "⅛ tsp salt", "2 tbsp water", "1 tsp lemon juice"],
    steps: ["Rinse the poha briefly in a sieve and let it drain.", "Warm the oil and cumin. Cook the onion until soft, then add the peas, turmeric and water. Cover and cook until the peas are tender.", "Fold in the poha, paneer and salt. Heat until piping hot, then squeeze over the lemon juice."],
    safety: "Contains milk.", cta: foodTracker,
  },
  {
    id: "chickpea-barley-bowls", section: "nutrition", visual: "barley", focus: "Fibre-focused meal prep",
    tag: "Fibre-focused meal prep · 15 min with cooked grains",
    title: "Pack two lemon chickpea and barley bowls", note: "Makes 2 bowls · serves 2 adults.",
    ingredients: ["1 cup cooked, drained chickpeas", "1 cup cooked barley", "1 cup grated carrot", "1 cup shredded red cabbage", "2 tbsp lemon juice", "2 tsp olive oil", "½ tsp roasted cumin powder", "¼ tsp salt"],
    steps: ["Whisk the lemon juice, oil, cumin and salt in a small bowl.", "Mix chickpeas, barley, carrot and cabbage and divide between two containers.", "Pack the dressing separately, refrigerate promptly and toss just before eating."],
    safety: "Contains barley (gluten). Keep chilled until serving.", cta: foodTracker,
  },
  {
    id: "smoky-chana-toast", section: "nutrition", visual: "toast", focus: "Budget snack",
    tag: "Budget snack · 12 min with cooked chickpeas",
    title: "Pile smoky mashed chana onto toast", note: "Makes 2 open toasts · serves 1 adult.",
    ingredients: ["2 slices whole-wheat bread", "½ cup cooked, drained chickpeas", "¼ cup chopped tomato", "1 tsp olive oil", "1 tsp lemon juice", "¼ tsp smoked paprika", "⅛ tsp salt"],
    steps: ["Toast the bread until crisp.", "Mash the chickpeas roughly with the oil, lemon juice, paprika and salt.", "Spoon the chana onto the toast, scatter over the tomato and serve immediately."],
    safety: "Contains wheat. Check the bread label for other allergens.", cta: foodTracker,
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
