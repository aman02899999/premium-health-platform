/**
 * Baby & Child Care (birth to age three): the club's 48 caregiver cards plus the safety and
 * development notes around them.
 *
 * Card text is transcribed word for word from the owner's "RFC baby care protocol" cards
 * (Web/1080x1440 set; the 8K folder is the same 48 cards enlarged, so it was not imported).
 * Pictures on the cards are AI-made illustrations, not photos of real children: the page labels
 * them that way. Five pairs of cards reuse the same picture with different text (see ART_SHARED).
 *
 * YMYL rules for this file: education only, no medicine names or doses, no cure claims, every
 * claim traceable to a source in BABY_CARE_SOURCES. Not yet medically reviewed: a paediatrician
 * must review it before the review line can name them (admin → Baby Care).
 */

export type AgeBandSlug = "0-2-months" | "3-5-months" | "6-8-months" | "9-12-months" | "13-23-months" | "24-36-months";

export type BabyCard = {
  /** Card number as printed (1–48); also the id the admin uses to hide a card. */
  n: number;
  band: AgeBandSlug;
  /** Image basename in /public/health/baby-care/{art,cards}/ */
  file: string;
  title: string;
  subtitle: string;
  steps: [string, string, string];
  reminder: string;
  topic: "sleep" | "feeding" | "hygiene" | "play" | "health" | "bonding";
};

export type AgeBand = {
  slug: AgeBandSlug;
  label: string;
  short: string;
  /** Hindi label for parents who search in Hindi. */
  hindi: string;
  intro: string;
  /** What most children do by the end of this age (CDC "Learn the Signs. Act Early." checklists). */
  milestones: string[];
  feeding: string[];
  safety: string[];
  /** Reasons to talk to the paediatrician soon (not emergencies: those are in DANGER_SIGNS). */
  talkToDoctor: string[];
};

export const BABY_CARE_PATH = "/health/baby-care";

export const AGE_BANDS: AgeBand[] = [
  {
    slug: "0-2-months",
    label: "Birth to 2 months",
    short: "0–2 months",
    hindi: "जन्म से 2 महीने",
    intro:
      "The first weeks are about holding, feeding, sleeping safely and getting to know each other. Babies this young cannot be spoiled by being held or answered quickly.",
    milestones: [
      "Calms down when spoken to or picked up",
      "Looks at your face and smiles when you talk or smile (by about 2 months)",
      "Makes sounds other than crying and reacts to loud sounds",
      "Holds the head up briefly when on the tummy, and moves both arms and both legs",
    ],
    feeding: [
      "Breast milk only for the first 6 months is what WHO and UNICEF recommend. If you use infant formula, prepare it exactly as the pack and your paediatrician say.",
      "Feed when you see early hunger cues (rooting, lip-smacking, hands to mouth) rather than by the clock.",
      "No water, honey, ghutti, gripe water or other liquids in the first 6 months unless your paediatrician advises it.",
    ],
    safety: [
      "Back to sleep for every sleep, on a firm flat surface with nothing else in the cot.",
      "Always support the head and neck. Never shake a baby, even in play.",
      "Never leave a baby alone on a bed, sofa or changing table, or in bath water, even for a moment.",
    ],
    talkToDoctor: [
      "Feeding is hard, or you are worried baby is not getting enough milk",
      "Baby's skin or the whites of the eyes look yellow",
      "Baby does not respond to loud sounds or does not watch faces by 2 months",
      "You are feeling low, anxious or overwhelmed: tell your doctor, this is common and treatable",
    ],
  },
  {
    slug: "3-5-months",
    label: "3 to 5 months",
    short: "3–5 months",
    hindi: "3 से 5 महीने",
    intro:
      "Babies start to laugh, coo back at you, reach for things and push up on their forearms. Short, playful moments every day matter more than toys.",
    milestones: [
      "Smiles on their own to get your attention and chuckles",
      "Makes cooing sounds and turns the head towards your voice",
      "Holds the head steady without support when you hold them",
      "Holds a toy you put in their hand, brings hands to mouth, pushes up onto forearms on the tummy",
    ],
    feeding: [
      "Breast milk (or infant formula) is still all a baby needs. Solids come at about 6 months, not earlier.",
      "Growth spurts can make babies feed more for a few days. That is normal.",
    ],
    safety: [
      "Babies start rolling: keep one hand on baby on any raised surface.",
      "Keep small objects, coins and button batteries out of reach. Everything goes to the mouth now.",
      "Keep hot drinks away from where you hold baby.",
    ],
    talkToDoctor: [
      "Baby does not smile at people, does not follow moving things with the eyes, or does not hold the head steady by about 4 months",
      "Baby does not coo or make sounds back to you",
      "Weight gain worries you or your health worker",
    ],
  },
  {
    slug: "6-8-months",
    label: "6 to 8 months",
    short: "6–8 months",
    hindi: "6 से 8 महीने",
    intro:
      "Around 6 months most babies are ready for first foods alongside breast milk. They sit with support, laugh, babble and begin to know familiar faces from strangers.",
    milestones: [
      "Knows familiar people, laughs, and takes turns making sounds with you",
      "Reaches for a toy they want and rolls from tummy to back",
      "Leans on the hands to support themselves when sitting",
      "By about 9 months, sits without support and looks for things that are dropped",
    ],
    feeding: [
      "Start solid foods at about 6 months when baby shows signs of readiness, and keep breast milk going (WHO advises up to 2 years or beyond).",
      "Begin with soft, mashed, iron-rich foods such as well-cooked mashed dal, khichdi or iron-fortified infant cereal. Add variety a little at a time.",
      "No added salt, sugar or honey before 1 year. No whole nuts or whole grapes (choking risk).",
      "Offer small sips of safe drinking water from an open cup with meals.",
    ],
    safety: [
      "Always feed sitting upright and stay with baby for every bite.",
      "Baby-proof now, before crawling: cover sockets, secure heavy furniture, lock away medicines and cleaners.",
      "Buckets and tubs of water are a real drowning risk: empty them or keep them covered.",
    ],
    talkToDoctor: [
      "Baby does not reach for things, does not laugh or make sounds, or seems very stiff or very floppy",
      "Baby is not interested in food at all after a few weeks of trying, or chokes or gags a lot",
      "Fewer wet nappies than usual, or you are unsure baby is getting enough",
    ],
  },
  {
    slug: "9-12-months",
    label: "9 to 12 months",
    short: "9–12 months",
    hindi: "9 से 12 महीने",
    intro:
      "Babies now crawl, pull up, point, wave and say their first sounds with meaning. Self-feeding is messy and important. Your routine starts to become theirs.",
    milestones: [
      "Plays games like peekaboo or pat-a-cake and waves bye-bye",
      "Calls a parent \"mama\", \"dada\" or another special name and understands \"no\"",
      "Puts something into a container and looks for things they saw you hide",
      "Pulls up to stand, walks holding on to furniture, picks things up between thumb and finger",
    ],
    feeding: [
      "Three meals and one or two snacks of family food, mashed or chopped soft, alongside breast milk.",
      "Let baby pick up soft finger foods. Avoid whole nuts, whole grapes, raw hard vegetables and thick spoonfuls of nut butter.",
      "Wash your hands and baby's hands before every meal.",
    ],
    safety: [
      "Gate stairs, close balcony doors and keep windows guarded.",
      "Keep medicines, cleaners, kerosene and phenyl locked up and out of sight.",
      "Never leave a child alone near water: a few centimetres is enough to drown in.",
    ],
    talkToDoctor: [
      "Baby does not crawl or bear weight on the legs, does not point or wave, or does not babble sounds like \"ba\" or \"da\" by 12 months",
      "Baby loses a skill they used to have (at any age, this needs a check)",
      "A fever with any danger sign, or any fever in a baby under 3 months (see the danger signs box)",
    ],
  },
  {
    slug: "13-23-months",
    label: "13 to 23 months",
    short: "13–23 months",
    hindi: "13 से 23 महीने",
    intro:
      "Toddlers walk, climb, copy everything you do and say more words each month. Big feelings arrive too. Calm, simple routines help them feel safe.",
    milestones: [
      "Points to show you something interesting and tries to say three or more words",
      "Follows one-step directions without gestures, like \"give it to me\"",
      "Walks without holding on, climbs on and off a sofa, and scribbles",
      "Drinks from a cup without a lid and feeds themselves with fingers, trying a spoon",
    ],
    feeding: [
      "Family meals with the family: same food, less spice, cut small. Keep breast milk going if you both want to.",
      "Water and milk are the best drinks. Avoid sugary drinks, packaged juice and tea or coffee.",
    ],
    safety: [
      "Brush teeth twice a day with a rice-grain smear of fluoride toothpaste.",
      "Toddlers climb: anchor shelves and TVs, and keep chairs away from windows and kitchen counters.",
      "Keep hot pans, irons and pressure cookers out of reach.",
    ],
    talkToDoctor: [
      "Your child is not walking by 18 months, or does not point to show you things",
      "Your child does not try to say at least three words by 18 months, or does not copy others",
      "You are worried about hearing, eyesight, eating or sleep",
    ],
  },
  {
    slug: "24-36-months",
    label: "2 to 3 years",
    short: "2–3 years",
    hindi: "2 से 3 साल",
    intro:
      "Two-year-olds want to do it themselves. They run, jump, put words together and begin to play with other children. Patience and practice beat pressure.",
    milestones: [
      "Says two or more words together, like \"more milk\", and names things in a book when you point",
      "Plays next to and then with other children, and shows what they can do (\"Look at me!\")",
      "Jumps off the ground with both feet and turns book pages one at a time",
      "By 3 years: talks with you in short back-and-forth conversation and takes some clothes off alone",
    ],
    feeding: [
      "Offer three meals and two healthy snacks. Let your child decide how much to eat from what you offer.",
      "Use a pea-sized amount of fluoride toothpaste from age 3 and teach spitting it out.",
    ],
    safety: [
      "WHO advises no more than 1 hour of screen time a day at age 2 (less is better) and none before that.",
      "Keep medicines, cleaners and sharp tools locked away: curious two-year-olds open things.",
      "Teach \"stop\" near roads, and hold hands in traffic.",
    ],
    talkToDoctor: [
      "Your child does not use two-word phrases by 2 years, or is hard to understand by 3",
      "Your child does not play pretend or show interest in other children",
      "Your child falls a lot, has trouble with stairs, or loses skills they had",
    ],
  },
];

export const BABY_CARDS: BabyCard[] = [
  // Birth–2 months
  { n: 1, band: "0-2-months", file: "01-supported-newborn-hold", topic: "bonding", title: "Supported newborn hold", subtitle: "Hold your newborn close", steps: ["Slide one hand under the head and neck.", "Support the bottom and back with your other arm.", "Bring baby close while keeping the face visible and airway clear."], reminder: "Keep supporting their head whenever you change positions." },
  { n: 2, band: "0-2-months", file: "02-back-to-sleep-position", topic: "sleep", title: "Back-to-sleep position", subtitle: "Set baby down safely", steps: ["Use an infant crib or bassinet with a firm, flat mattress and fitted sheet.", "Place baby flat on their back for every nap and night sleep.", "Keep pillows, loose bedding, toys and positioners out."], reminder: "Carry this setup through the first year." },
  { n: 3, band: "0-2-months", file: "03-respond-to-an-early-hunger-cue", topic: "feeding", title: "Respond to an early hunger cue", subtitle: "Spot hunger before crying", steps: ["Watch for rooting, lip-smacking or hands moving to the mouth.", "Offer breast milk or infant formula when these cues appear.", "Pause when baby turns away or relaxes their hands."], reminder: "Follow any feeding schedule given by your clinician." },
  { n: 4, band: "0-2-months", file: "04-supported-bottle-feed", topic: "feeding", title: "Supported bottle feed", subtitle: "Hold the bottle yourself", steps: ["Cradle baby semi-upright and support the head and neck.", "Hold the bottle at a gentle angle and let baby draw in the teat.", "Pause if baby pulls away or slows down. Stop when baby is full."], reminder: "Never prop a bottle or leave baby alone with it." },
  { n: 5, band: "0-2-months", file: "05-floor-level-diaper-change", topic: "hygiene", title: "Floor-level diaper change", subtitle: "Change a diaper safely", steps: ["Gather a clean diaper and supplies before starting.", "Use a clean changing mat on the floor. Wipe gently front to back and pat dry.", "Fasten the clean diaper and wash your hands."], reminder: "Change wet or soiled diapers promptly." },
  { n: 6, band: "0-2-months", file: "06-first-tummy-time-position", topic: "play", title: "First tummy-time position", subtitle: "Start with a short session", steps: ["Lay awake baby belly-down on a firm, flat floor mat.", "Stay at eye level and within reach. Keep their nose and mouth clear.", "Start with a few minutes as tolerated and pause when baby tires."], reminder: "Tummy time is for awake, supervised play. Use the back for sleep." },
  { n: 7, band: "0-2-months", file: "07-supported-baby-bath", topic: "hygiene", title: "Supported baby bath", subtitle: "Keep one hand on baby", steps: ["Gather supplies and check that the shallow water is warm, not hot.", "Support baby's head and shoulders with your arm and hand.", "Wash gently with your free hand and lift out before reaching away."], reminder: "Never leave baby alone in water, even for a moment." },
  { n: 8, band: "0-2-months", file: "08-face-to-face-smiles", topic: "bonding", title: "Face-to-face smiles", subtitle: "Try a first conversation", steps: ["Hold awake baby close with their head and neck supported.", "Smile and say something softly.", "Pause and watch for eye contact, a smile or a little sound."], reminder: "Stop for a break if baby turns away." },
  // 3–5 months
  { n: 9, band: "3-5-months", file: "09-slow-visual-tracking", topic: "play", title: "Slow visual tracking", subtitle: "Help baby follow a toy", steps: ["Place awake baby on their back on a clear floor mat.", "Hold one large, colourful toy where baby can see it.", "Move it slowly a short way from side to side. Give baby time to look."], reminder: "Keep the toy in your hand and pause if baby looks away." },
  { n: 10, band: "3-5-months", file: "10-forearm-tummy-play", topic: "play", title: "Forearm tummy play", subtitle: "Practise lifting the head", steps: ["Set awake baby on their tummy on a firm floor mat.", "Get down at eye level and let baby press on their forearms as able.", "Talk softly. Take a break if baby tires or gets upset."], reminder: "Keep the face clear and stay close throughout." },
  { n: 11, band: "3-5-months", file: "11-read-a-board-book-together", topic: "bonding", title: "Read a board book together", subtitle: "Give baby time to look", steps: ["Hold awake baby so their body and head are supported.", "Show one large picture and name it slowly.", "Pause before turning the page. Follow where baby looks."], reminder: "A few pages are enough if baby loses interest." },
  { n: 12, band: "3-5-months", file: "12-let-baby-grasp-your-finger", topic: "play", title: "Let baby grasp your finger", subtitle: "Try a gentle hand game", steps: ["Hold baby safely supported or lay awake baby on a clear mat.", "With clean hands, rest one finger across baby's open palm.", "Let baby grasp and release it at their own pace."], reminder: "Keep their arm relaxed and never pull or lift baby by their grip." },
  { n: 13, band: "3-5-months", file: "13-copy-baby-s-coos", topic: "bonding", title: "Copy baby's coos", subtitle: "Take a turn talking", steps: ["Face your awake, settled baby.", "Copy one little sound or respond with a soft word.", "Wait a moment for baby to respond before trying again."], reminder: "Follow their cues if they need a quiet break." },
  { n: 14, band: "3-5-months", file: "14-notice-a-sleepy-cue", topic: "sleep", title: "Notice a sleepy cue", subtitle: "Respond to the first yawn", steps: ["Watch for yawning, looking away or slowing down.", "Reduce noise and activity when baby seems tired.", "Set baby on their back in their own firm, flat, empty sleep space."], reminder: "Feeding needs and sleep rhythms can change from day to day." },
  { n: 15, band: "3-5-months", file: "15-offer-a-chilled-teether", topic: "health", title: "Offer a chilled teether", subtitle: "Soothe sore gums gently", steps: ["Cool a clean solid teething ring in the refrigerator.", "Offer it to awake baby while staying close.", "Take it away if damaged or when baby stops chewing."], reminder: "Never freeze it. Check a temperature of 38°C or above separately from teething." },
  { n: 16, band: "3-5-months", file: "16-file-a-rough-nail", topic: "hygiene", title: "File a rough nail", subtitle: "Smooth one edge at a time", steps: ["Choose a calm moment and a well-lit spot.", "Steady one finger and gently move the fingertip pad away from the nail.", "Use a soft emery board to smooth the rough edge."], reminder: "Stop when baby wriggles or you cannot see clearly." },
  // 6–8 months
  { n: 17, band: "6-8-months", file: "17-ready-to-eat-sitting-position", topic: "feeding", title: "Ready-to-eat sitting position", subtitle: "Sit upright for first foods", steps: ["Around 6 months, look for steady head control and ability to sit with support and swallow food.", "Sit baby upright and buckle the high-chair harness as directed.", "Stay close and watch the whole time they are eating."], reminder: "Start solids when baby is developmentally ready." },
  { n: 18, band: "6-8-months", file: "18-offer-a-first-spoonful", topic: "feeding", title: "Offer a first spoonful", subtitle: "Start with a soft taste", steps: ["Offer a little soft, mashed iron-rich food such as well-cooked mashed dal or iron-fortified infant oats.", "Hold the spoon where baby can see it and wait for the mouth to open.", "Stop if baby turns away. Keep breast milk or formula feeds going."], reminder: "Feed sitting upright and supervise every bite." },
  { n: 19, band: "6-8-months", file: "19-practise-an-open-cup-sip", topic: "feeding", title: "Practise an open-cup sip", subtitle: "Offer a sip of water with meals", steps: ["From about 6 months, seat baby upright and pour a small amount of safe drinking water.", "Hold a small open cup to their lower lip and tip it just enough for a sip.", "Lower the cup and let baby take a break before trying again."], reminder: "Breast milk or infant formula remains the main drink in the first year." },
  { n: 20, band: "6-8-months", file: "20-play-peekaboo", topic: "play", title: "Play peekaboo", subtitle: "Reveal your face slowly", steps: ["Sit across from baby on the floor or while they sit safely supported.", "Cover your own face with your hands for a moment.", "Uncover your face and pause for baby's response."], reminder: "Keep your hands or any cloth away from baby's face." },
  { n: 21, band: "6-8-months", file: "21-brush-the-first-tooth", topic: "hygiene", title: "Brush the first tooth", subtitle: "Use a rice-grain smear", steps: ["Use a soft infant toothbrush as soon as the first tooth appears.", "Apply a smear of fluoride toothpaste about the size of one grain of rice.", "Brush gently twice a day, including before bed."], reminder: "Book a first dental visit by the first birthday." },
  { n: 22, band: "6-8-months", file: "22-pause-when-baby-turns-away", topic: "feeding", title: "Pause when baby turns away", subtitle: "Follow a fullness cue", steps: ["Watch for a closed mouth, turned head or pushed-away spoon.", "Pause the feed and move the spoon away.", "If baby keeps turning away, finish the meal without pressure."], reminder: "Let baby decide how much to eat." },
  { n: 23, band: "6-8-months", file: "23-explore-a-large-toy", topic: "play", title: "Explore a large toy", subtitle: "Let baby reach for it", steps: ["Put a large age-appropriate ring on a clear floor mat where baby can see it.", "Let baby reach and explore without guiding their arm.", "Move it a little closer if they cannot reach without straining."], reminder: "Stay beside baby and remove small pieces or loose parts." },
  { n: 24, band: "6-8-months", file: "24-count-wet-diapers", topic: "health", title: "Count wet diapers", subtitle: "Notice a drop from usual", steps: ["Check diapers during normal changes and note which ones are wet.", "Compare with your baby's usual pattern, especially during vomiting or diarrhoea.", "Seek prompt medical advice if there are fewer wet diapers or signs such as dry mouth or poor feeding."], reminder: "Get emergency help if baby is very hard to wake or struggling to breathe." },
  // 9–12 months
  { n: 25, band: "9-12-months", file: "25-self-feed-a-soft-food", topic: "feeding", title: "Self-feed a soft food", subtitle: "Let baby pick up a bite", steps: ["Seat baby upright and offer a soft food prepared for their current grip and chewing skills.", "Place a small amount on the tray and let baby pick it up.", "Watch closely and follow their cues for more or a break."], reminder: "Avoid whole nuts, whole grapes, raw hard vegetables and thick spoonfuls of nut butter." },
  { n: 26, band: "9-12-months", file: "26-drop-a-block-into-a-basket", topic: "play", title: "Drop a block into a basket", subtitle: "Show one in-and-out action", steps: ["Set a stable, shallow basket in front of a safely seated baby.", "Drop in one big soft block slowly.", "Hand baby the block and wait for them to try."], reminder: "Choose one-piece toys too large to fit in the mouth." },
  { n: 27, band: "9-12-months", file: "27-point-to-one-picture", topic: "bonding", title: "Point to one picture", subtitle: "Name what baby notices", steps: ["Sit together and open a sturdy picture book.", "Point to one familiar animal or object and say its name.", "Pause for a look, sound or point. Follow baby's next choice."], reminder: "Keep the exchange playful and brief." },
  { n: 28, band: "9-12-months", file: "28-roll-a-ball-together", topic: "play", title: "Roll a ball together", subtitle: "Practise taking turns", steps: ["Sit on a clear floor facing baby.", "Roll a large soft ball slowly toward them.", "Wait for a touch or push. Retrieve it together if needed."], reminder: "Use a ball too large to fit in the mouth." },
  { n: 29, band: "9-12-months", file: "29-read-one-bedtime-story", topic: "sleep", title: "Read one bedtime story", subtitle: "Create a quiet bedtime cue", steps: ["Dim the lights and hold baby comfortably while you are awake.", "Read a short board book in a quiet voice.", "End the story with a repeated goodnight phrase."], reminder: "For sleep, put baby on their back in a clear, firm, flat crib." },
  { n: 30, band: "9-12-months", file: "30-use-a-cool-washcloth-for-gums", topic: "health", title: "Use a cool washcloth for gums", subtitle: "Offer a simple teething comfort", steps: ["Wash a cloth, dampen it with clean water and cool it in the refrigerator.", "Hand it to awake baby and stay close while they mouth it.", "Remove it as soon as they finish."], reminder: "Keep loose cloths out of the sleep space." },
  { n: 31, band: "9-12-months", file: "31-measure-a-temperature", topic: "health", title: "Measure a temperature", subtitle: "Record the reading and method", steps: ["Use a digital thermometer according to its instructions or your clinician's advice.", "Write down the reading, when you took it and where it was measured.", "Contact your clinician if you are concerned or baby appears unwell."], reminder: "A baby under 3 months with 38°C or higher needs urgent medical assessment." },
  { n: 32, band: "9-12-months", file: "32-wash-hands-before-feeding", topic: "hygiene", title: "Wash hands before feeding", subtitle: "Clean your hands first", steps: ["Wet your hands and apply soap.", "Scrub palms, backs of hands, between fingers and under nails for at least 20 seconds.", "Rinse and dry before preparing or offering the feed."], reminder: "Wash again after diaper changes." },
  // 13–23 months
  { n: 33, band: "13-23-months", file: "33-roll-the-ball-back", topic: "play", title: "Roll the ball back", subtitle: "Take turns on the floor", steps: ["Sit facing your toddler on a clear floor with a large soft ball.", "Roll it slowly and say whose turn it is.", "Wait for them to roll or push it back before repeating."], reminder: "Keep play on the floor and away from stairs." },
  { n: 34, band: "13-23-months", file: "34-brush-toddler-teeth", topic: "hygiene", title: "Brush toddler teeth", subtitle: "Help with every brush", steps: ["Stand or sit behind your toddler so you can see their teeth.", "Brush gently twice daily using a soft brush and a rice-grain smear of fluoride toothpaste under age 3.", "Reach the front, back and chewing surfaces. Let your toddler practise after you help."], reminder: "At age 3, use a pea-sized amount and teach them to spit it out." },
  { n: 35, band: "13-23-months", file: "35-pull-on-one-sock", topic: "play", title: "Pull on one sock", subtitle: "Practise getting dressed", steps: ["Sit your toddler on the floor so they can balance.", "Open a loose sock, guide it over their toes and let them try pulling it up.", "Help at the heel if needed and give them time to finish."], reminder: "A little practice is enough. Keep the floor clear." },
  { n: 36, band: "13-23-months", file: "36-stack-large-blocks", topic: "play", title: "Stack large blocks", subtitle: "Build a small tower", steps: ["Sit together on the floor with a few large, light blocks.", "Place one block on top of another and offer the next one.", "Let your child try and rebuild when the tower falls."], reminder: "Use blocks with no small detachable parts." },
  { n: 37, band: "13-23-months", file: "37-match-one-shape", topic: "play", title: "Match one shape", subtitle: "Try a simple shape sorter", steps: ["Offer a large round piece and show the matching opening.", "Let your toddler turn the piece and try it.", "Give a small hint by pointing if they ask for help."], reminder: "Use pieces too large to fit into the mouth." },
  { n: 38, band: "13-23-months", file: "38-pretend-to-stir", topic: "play", title: "Pretend to stir", subtitle: "Copy a familiar action", steps: ["Give your toddler an empty toy bowl and a large toy spoon.", "Model one slow stirring motion.", "Pause while they try. Name the action they copy."], reminder: "Use unbreakable, age-appropriate toys." },
  { n: 39, band: "13-23-months", file: "39-wash-toddler-hands", topic: "hygiene", title: "Wash toddler hands", subtitle: "Sing through the scrub", steps: ["Help your child reach the sink safely and turn on comfortable water.", "Add soap and rub all sides of the hands for at least 20 seconds.", "Help rinse and dry well."], reminder: "Stay with them at the sink." },
  { n: 40, band: "13-23-months", file: "40-help-a-toddler-calm-down", topic: "bonding", title: "Help a toddler calm down", subtitle: "Get down to their level", steps: ["Move close and lower yourself to their eye level.", "Use a calm voice and name what you see: \"You look upset.\"", "Offer a hug if they want one and wait with them."], reminder: "Keep the space safe and give them time to settle." },
  // 24–36 months
  { n: 41, band: "24-36-months", file: "41-step-up-one-low-step", topic: "play", title: "Step up one low step", subtitle: "Practise with close support", steps: ["Choose one stable, low step with a handrail and clear landing.", "Stay beside your child and show how to hold the rail and step up.", "Let them take one step at their pace and help them come down safely."], reminder: "Keep everyday stairs gated as appropriate and supervise practice." },
  { n: 42, band: "24-36-months", file: "42-kick-a-large-soft-ball", topic: "play", title: "Kick a large soft ball", subtitle: "Aim at the open space", steps: ["Choose a flat clear area away from traffic and obstacles.", "Set a stationary soft ball on the ground. Demonstrate a gentle kick.", "Let your child try, retrieve the ball and repeat if interested."], reminder: "Stay close and choose footwear suited to the surface." },
  { n: 43, band: "24-36-months", file: "43-make-a-mark-on-paper", topic: "play", title: "Make a mark on paper", subtitle: "Try a thick crayon", steps: ["Tape a large sheet to a child-height surface.", "Offer one thick washable crayon and draw a short line or loop.", "Wait for your child to make their own marks."], reminder: "Supervise so crayons stay out of the mouth." },
  { n: 44, band: "24-36-months", file: "44-fit-two-puzzle-pieces", topic: "play", title: "Fit two puzzle pieces", subtitle: "Try a big-piece puzzle", steps: ["Set a simple puzzle on a stable surface.", "Show one piece and its space; then hand it to your child.", "Let them rotate it and offer a hint if they are stuck."], reminder: "Use chunky pieces sized for toddlers." },
  { n: 45, band: "24-36-months", file: "45-put-one-toy-away", topic: "play", title: "Put one toy away", subtitle: "Make tidying a shared task", steps: ["Set an open basket where your child can reach it.", "Show where one soft toy goes and offer your child another.", "Give them time to drop it in and acknowledge the effort."], reminder: "Keep the basket light and free of lids or pinch points." },
  { n: 46, band: "24-36-months", file: "46-put-on-a-cardigan", topic: "play", title: "Put on a cardigan", subtitle: "Practise one sleeve at a time", steps: ["Hold open a loose cardigan and show your child the first sleeve.", "Let them slide in one arm, then turn the cardigan to find the second sleeve.", "Help with fasteners if needed and let them finish what they can."], reminder: "Practise seated if that helps with balance." },
  { n: 47, band: "24-36-months", file: "47-clap-to-an-action-song", topic: "play", title: "Clap to an action song", subtitle: "Copy one simple rhythm", steps: ["Sit or stand facing each other with clear space.", "Sing a short line and clap slowly on the beat.", "Pause and let your child copy or choose the next movement."], reminder: "Keep the pace comfortable and stop when they want a break." },
  { n: 48, band: "24-36-months", file: "48-name-a-big-feeling", topic: "bonding", title: "Name a big feeling", subtitle: "Offer calm words at eye level", steps: ["Crouch nearby and speak slowly when your child is upset.", "Name the feeling and set a simple limit if needed: \"You're angry. Hands stay gentle.\"", "When they are ready, offer a simple choice for what to do next."], reminder: "Stay beside them if they need help staying safe." },
];

/** Card pairs that reuse one picture with different text (kept: the steps are different). */
export const ART_SHARED: [number, number][] = [[6, 10], [8, 13], [15, 30], [24, 31], [40, 48]];

/** Get urgent help (WHO IMCI general danger signs, NHS fever and dehydration guidance). */
export const DANGER_SIGNS: string[] = [
  "Not able to drink or breastfeed, or vomits everything",
  "A fit (convulsion), or very sleepy, floppy or hard to wake",
  "Fast or difficult breathing, the chest pulling in with each breath, grunting, or blue or grey lips",
  "A baby under 3 months with a temperature of 38°C or higher",
  "Signs of dehydration: very few wet nappies, no tears, sunken eyes or a sunken soft spot on the head",
  "A rash that does not fade when you press a glass on it, especially with fever",
  "Swallowed a medicine, chemical, button battery or magnet, or had a fall, burn or near-drowning",
];

export const EMERGENCY_LINE = "In India, call 112 or 108 for an ambulance, or go straight to the nearest hospital emergency.";

/**
 * India's Universal Immunization Programme (UIP) schedule, birth to 2 years: what the government
 * gives free at health centres. Doses and timing are set by the health worker; this table only
 * helps parents keep track. JE is given only in districts where it is common.
 */
export const UIP_SCHEDULE: { age: string; vaccines: string[] }[] = [
  { age: "At birth", vaccines: ["BCG", "Oral polio (OPV-0)", "Hepatitis B birth dose"] },
  { age: "6 weeks", vaccines: ["OPV-1", "Pentavalent-1", "Rotavirus (RVV-1)", "Fractional IPV-1", "Pneumococcal (PCV-1)"] },
  { age: "10 weeks", vaccines: ["OPV-2", "Pentavalent-2", "RVV-2"] },
  { age: "14 weeks", vaccines: ["OPV-3", "Pentavalent-3", "RVV-3", "Fractional IPV-2", "PCV-2"] },
  { age: "9 to 12 months", vaccines: ["Measles-Rubella (MR-1)", "PCV booster", "JE-1 (in endemic districts)"] },
  { age: "16 to 24 months", vaccines: ["MR-2", "DPT booster-1", "OPV booster", "JE-2 (in endemic districts)"] },
];

/** Common home traditions, and what the evidence says to do. */
export const TRADITIONS: { practice: string; advice: string }[] = [
  { practice: "Ghutti, honey, gripe water or water in the first 6 months", advice: "WHO advises breast milk only for the first 6 months. Honey is never given before 1 year because of the risk of infant botulism. Ask your paediatrician before giving anything else." },
  { practice: "Kajal or surma in the eyes", advice: "Many traditional kohl, kajal and surma products contain lead, which harms a child's developing brain. Keep them away from babies." },
  { practice: "Oil massage (maalish)", advice: "A gentle massage can be a calm bonding time. Use a small amount on the skin only, never in the nose, ears or eyes, and stop if a rash appears." },
  { practice: "Home remedies for fever, cough or loose motions", advice: "Herbs and home remedies are not tested for babies and young children. Ask your paediatrician first, and give any medicine only as advised by them." },
];

export const BABY_CARE_FAQS: { q: string; a: string }[] = [
  { q: "When should my baby start solid food?", a: "At about 6 months, when your baby can hold the head steady, sit with support and swallow food. WHO and UNICEF advise breast milk only until then, then breast milk alongside soft, mashed, iron-rich family foods." },
  { q: "What position should my baby sleep in?", a: "On the back, for every nap and night sleep, on a firm flat surface with no pillows, loose bedding or toys, through the first year. This lowers the risk of sudden infant death." },
  { q: "When is a fever in a baby an emergency?", a: "Any temperature of 38°C or higher in a baby under 3 months needs urgent medical assessment. At any age, get urgent help for fits, trouble breathing, a rash that doesn't fade under a glass, signs of dehydration, or a child who is very hard to wake." },
  { q: "My child is behind on a milestone. Should I worry?", a: "Children develop at different speeds, and these ages are guides. Talk to your paediatrician if your child is not doing the things listed for their age, or if they lose a skill they used to have. Early checks help." },
  { q: "Which vaccines does my baby need in India?", a: "The Universal Immunization Programme gives vaccines free at government health centres from birth, including BCG, polio, hepatitis B, pentavalent, rotavirus, pneumococcal and measles-rubella. Keep your immunisation card and follow the dates your health worker gives you." },
  { q: "Are these cards a substitute for a doctor?", a: "No. They are general caregiver education. Every baby is different. Follow your paediatrician's advice, and give medicines only as advised by them." },
];

export const BABY_CARE_SOURCES: { label: string; url: string }[] = [
  { label: "CDC: developmental milestones by age (Learn the Signs. Act Early.)", url: "https://www.cdc.gov/act-early/milestones/index.html" },
  { label: "WHO: infant and young child feeding fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding" },
  { label: "UNICEF India: know your child's immunization schedule", url: "https://www.unicef.org/india/know-your-childs-immunization-schedule" },
  { label: "MoHFW: Universal Immunization Programme", url: "https://www.mohfw.gov.in/sites/default/files/Universal%20Immunization%20Programme.pdf" },
  { label: "NHM India: Facility-based IMNCI chart booklet (2023)", url: "https://nhm.gov.in/images/pdf/programmes/child-health/guidelines/Revised-F-IMNCI-Modules-2023/FIMNCI-Chart-Booklet-2023.pdf" },
  { label: "WHO: IMCI chart booklet (danger signs)", url: "https://www.who.int/publications/m/item/integrated-management-of-childhood-illness---chart-booklet-(march-2014)" },
  { label: "WHO: physical activity, sedentary behaviour and sleep for children under 5", url: "https://www.who.int/publications/i/item/9789241550536" },
  { label: "American Academy of Pediatrics: back to sleep, tummy to play", url: "https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/Back-to-Sleep-Tummy-to-Play.aspx" },
  { label: "American Academy of Pediatrics: infant nail care", url: "https://www.healthychildren.org/English/ages-stages/baby/bathing-skin-care/Pages/Nail-Care-Fingers-and-Toes.aspx" },
  { label: "CDC: signs your child is hungry or full", url: "https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html" },
  { label: "CDC: when, what and how to introduce solid foods", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html" },
  { label: "NHS: washing and bathing your baby", url: "https://www.nhs.uk/baby/caring-for-a-newborn/washing-and-bathing-your-baby/" },
  { label: "NHS: helping your teething baby", url: "https://www.nhs.uk/baby/babys-development/teething/tips-for-helping-your-teething-baby/" },
  { label: "NHS: foods to avoid giving babies and young children", url: "https://www.nhs.uk/baby/weaning-and-feeding/foods-to-avoid-giving-babies-and-young-children/" },
  { label: "American Dental Association: first teeth and fluoride", url: "https://www.ada.org/-/media/project/ada-organization/ada-org/files/resources/library/oral-health-topics/forthepatient-0514.pdf" },
  { label: "NHS: fever in children", url: "https://www.nhs.uk/symptoms/fever-in-children/" },
  { label: "NHS: dehydration", url: "https://www.nhs.uk/conditions/dehydration/" },
  { label: "CDC: handwashing FAQs", url: "https://www.cdc.gov/clean-hands/faq/" },
  { label: "WHO: drowning fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/drowning" },
  { label: "US FDA: kohl, kajal, surma: beware of lead poisoning", url: "https://www.fda.gov/cosmetics/products/kohl-kajal-al-kahal-surma-tiro-tozali-or-kwalli-any-name-beware-lead-poisoning" },
];

export const TOPIC_LABEL: Record<BabyCard["topic"], string> = {
  sleep: "Sleep",
  feeding: "Feeding",
  hygiene: "Hygiene & teeth",
  play: "Play & movement",
  health: "Health checks",
  bonding: "Talking & feelings",
};

export const getBand = (slug: string) => AGE_BANDS.find((b) => b.slug === slug);
export const cardsFor = (band: AgeBandSlug, hidden: readonly number[] = []) =>
  BABY_CARDS.filter((c) => c.band === band && !hidden.includes(c.n));
export const artSrc = (c: BabyCard) => `/health/baby-care/art/${c.file}.webp`;
export const cardSrc = (c: BabyCard) => `/health/baby-care/cards/${c.file}.webp`;
