/**
 * Meditation library: practices, breathing techniques and a beginner roadmap.
 *
 * Ported from the Royal Fitness Club app (aman02899999/royal-fitness-club,
 * MEDITATION_DATA) and rewritten for the health portal's YMYL rules: no
 * uncited statistics, no "treats/cures" claims, a caution on every breathing
 * technique, and sources listed on the page.
 */

export type MeditationLevel = "beginner" | "intermediate";

export type MeditationPractice = {
  id: string;
  name: string;
  hindi: string;
  origin: string;
  level: MeditationLevel;
  minutes: string;
  bestFor: string[];
  summary: string;
  steps: string[];
  caution?: string;
};

export type BreathingTechnique = {
  id: string;
  name: string;
  pattern: string;
  summary: string;
  bestFor: string;
  caution: string;
};

export type RoadmapPhase = {
  phase: string;
  title: string;
  duration: string;
  items: string[];
};

export type Source = { label: string; url: string };

export const MEDITATION_PRACTICES: MeditationPractice[] = [
  {
    id: "mindfulness",
    name: "Mindfulness of breath",
    hindi: "सांस पर ध्यान",
    origin: "Buddhist tradition; taught today in MBSR and MBCT programmes",
    level: "beginner",
    minutes: "5–20 min",
    bestFor: ["Stress", "Focus", "Starting out"],
    summary:
      "You rest attention on the feel of the breath and gently come back each time the mind wanders. Coming back is the practice, not a failure.",
    steps: [
      "Sit on a chair or the floor with your back upright but relaxed.",
      "Set a timer for 5 minutes to begin.",
      "Close your eyes or let your gaze rest on the floor.",
      "Notice the breath where you feel it most: nostrils, chest or belly.",
      "When the mind wanders, note “thinking” and return to the breath without scolding yourself.",
      "Let thoughts pass like traffic outside a window. You don't need to follow them.",
      "End by noticing your whole body and the sounds around you for a few breaths.",
    ],
  },
  {
    id: "body-scan",
    name: "Body scan",
    hindi: "शरीर स्कैन",
    origin: "Part of mindfulness-based stress reduction (MBSR)",
    level: "beginner",
    minutes: "10–30 min",
    bestFor: ["Sleep", "Tension", "After workouts"],
    summary:
      "You move attention slowly through the body from toes to head, noticing sensations without trying to change them.",
    steps: [
      "Lie on your back or sit comfortably. Use a light blanket if it's cool.",
      "Take three slow breaths and let the body feel heavy.",
      "Bring attention to the toes of the left foot. Notice warmth, pressure, tingling or nothing at all.",
      "Move up slowly: foot, ankle, calf, knee, thigh. Then the right leg.",
      "Continue through hips, belly, back, chest, hands, arms, shoulders, neck and face.",
      "Where you find tightness, breathe towards it and let it soften if it wants to.",
      "Finish by feeling the whole body breathing for a minute.",
    ],
  },
  {
    id: "metta",
    name: "Loving-kindness (Metta)",
    hindi: "मैत्री ध्यान",
    origin: "Early Buddhist tradition",
    level: "beginner",
    minutes: "10–15 min",
    bestFor: ["Self-criticism", "Anger", "Relationships"],
    summary:
      "You silently repeat kind wishes, first for yourself and then for others, letting the feeling grow rather than just reciting.",
    steps: [
      "Sit comfortably, close your eyes and breathe naturally.",
      "Repeat silently: “May I be happy. May I be healthy. May I be at peace.”",
      "Picture someone you love and offer them the same wishes.",
      "Offer them to a neutral person, like a shopkeeper you see often.",
      "If you feel ready, offer them to someone you find difficult.",
      "Widen the wishes to everyone: “May all beings be happy.”",
      "Return to yourself for a few breaths before opening your eyes.",
    ],
  },
  {
    id: "yoga-nidra",
    name: "Yoga Nidra",
    hindi: "योग निद्रा",
    origin: "Modern form taught by Swami Satyananda Saraswati",
    level: "beginner",
    minutes: "20–30 min",
    bestFor: ["Sleep", "Deep rest", "Stress"],
    summary:
      "A guided lying-down practice that rotates awareness through the body, breath and images while you stay awake. Many people use it for deep rest.",
    steps: [
      "Lie in Shavasana with a pillow under the knees if your back is sore.",
      "Let the body settle and set a short positive intention (Sankalpa). Repeat it 3 times in your mind.",
      "Move attention quickly through body parts as a guide names them.",
      "Feel pairs of opposites: heavy and light, warm and cool.",
      "Let images come and go without holding them.",
      "Repeat your Sankalpa 3 times.",
      "Come back slowly: move fingers and toes, roll to one side, then sit up.",
    ],
  },
  {
    id: "trataka",
    name: "Trataka (candle gazing)",
    hindi: "त्राटक",
    origin: "Classical Hatha Yoga",
    level: "intermediate",
    minutes: "5–10 min",
    bestFor: ["Concentration", "Calming a busy mind"],
    summary:
      "You gaze softly at a steady point, traditionally a candle flame, then close the eyes and hold the after-image in the mind.",
    steps: [
      "Place a candle at eye level, about an arm's length away, in a still room.",
      "Sit upright and breathe naturally for a minute.",
      "Look softly at the flame. Blink when you need to; never strain.",
      "Close your eyes and watch the after-image until it fades.",
      "Repeat 3 rounds.",
      "Finish by rubbing your palms warm and resting them over closed eyes.",
    ],
    caution:
      "Skip it if you have epilepsy, glaucoma, recent eye surgery or eye irritation. Keep the candle on a stable surface away from fabric.",
  },
  {
    id: "zazen",
    name: "Zazen (seated Zen)",
    hindi: "ज़ाज़ेन",
    origin: "Zen Buddhism, Japan",
    level: "intermediate",
    minutes: "15–30 min",
    bestFor: ["Discipline", "Steadiness"],
    summary:
      "Sitting with good posture and simply being present. A common method is counting out-breaths from 1 to 10 and starting again.",
    steps: [
      "Sit on a firm cushion or chair with the spine upright.",
      "Rest the hands in the lap, left palm on right, thumbs lightly touching.",
      "Keep the eyes half open, gazing at the floor about a metre ahead.",
      "Count each out-breath from 1 to 10, then start at 1 again.",
      "If you lose count, start again at 1 without judging yourself.",
      "When counting feels steady, drop it and just sit.",
    ],
  },
  {
    id: "vipassana",
    name: "Vipassana (insight)",
    hindi: "विपश्यना",
    origin: "Early Buddhism; taught in India in 10-day courses",
    level: "intermediate",
    minutes: "20–60 min",
    bestFor: ["Self-awareness", "Building a deeper practice"],
    summary:
      "You observe sensations, feelings and thoughts as they arise and pass, labelling them lightly without reacting.",
    steps: [
      "Begin with a few minutes of breath awareness at the nostrils.",
      "When something pulls your attention, note it softly: “hearing”, “aching”, “planning”.",
      "Watch it rise, change and fade. Then come back to the breath.",
      "Don't push experiences away or chase them.",
      "Build up the time slowly over weeks.",
      "If you want to go deeper, join a residential course with a trained teacher.",
    ],
    caution:
      "Long silent retreats can bring up strong emotions. If you have a history of trauma, psychosis or severe depression, talk to your doctor or therapist before an intensive retreat.",
  },
];

export const BREATHING_TECHNIQUES: BreathingTechnique[] = [
  {
    id: "box",
    name: "Box breathing",
    pattern: "In 4 · Hold 4 · Out 4 · Hold 4",
    summary: "Four equal counts. Easy to remember when you feel rushed.",
    bestFor: "Before a meeting, exam or heavy lift",
    caution:
      "If holding the breath makes you dizzy, drop the holds and just breathe in 4, out 4. Skip breath-holds in pregnancy and with uncontrolled blood pressure.",
  },
  {
    id: "478",
    name: "4-7-8 breathing",
    pattern: "In 4 · Hold 7 · Out 8",
    summary: "A long, slow out-breath that many people use to wind down at night.",
    bestFor: "Winding down before sleep",
    caution:
      "Start with 4 rounds only. Skip the hold in pregnancy, with uncontrolled blood pressure or heart disease.",
  },
  {
    id: "nadi-shodhana",
    name: "Nadi Shodhana (Anulom-Vilom)",
    pattern: "Alternate nostrils · In 4 · Out 6–8",
    summary: "Breathe in through one nostril and out through the other, switching each round.",
    bestFor: "Morning calm and focus",
    caution: "Keep it gentle and skip any breath-hold if you have a cold, blocked nose or uncontrolled BP.",
  },
  {
    id: "bhramari",
    name: "Bhramari (bee breath)",
    pattern: "In through the nose · Hum on the way out",
    summary: "A gentle humming out-breath. Many people find the vibration settling.",
    bestFor: "Feeling anxious or angry, and before sleep",
    caution: "Don't press hard on the ears. Skip it with an active ear infection.",
  },
  {
    id: "sheetali",
    name: "Sheetali (cooling breath)",
    pattern: "In through a curled tongue · Out through the nose",
    summary: "Traditionally used in yoga and Ayurveda to cool down. If you can't curl the tongue, breathe in through the teeth (Sheetkari).",
    bestFor: "Hot weather and feeling heated",
    caution: "Skip it in cold weather or with asthma, a cough or a cold.",
  },
  {
    id: "kapalabhati",
    name: "Kapalabhati",
    pattern: "Short, sharp out-breaths · Passive in-breaths",
    summary: "An energising practice. Learn it from a trained yoga teacher before doing it alone.",
    bestFor: "Mornings, on an empty stomach",
    caution:
      "Avoid in pregnancy, during periods, with high blood pressure, heart disease, hernia, epilepsy, recent abdominal surgery, or glaucoma. Stop if you feel dizzy.",
  },
];

export const MEDITATION_ROADMAP: RoadmapPhase[] = [
  {
    phase: "Weeks 1–2",
    title: "Just show up",
    duration: "5 min a day",
    items: [
      "Same time every day. Right after brushing your teeth works well.",
      "Use mindfulness of breath or a short body scan.",
      "Expect a busy mind. Sitting down counts as success.",
      "Tick off each day to build the habit.",
    ],
  },
  {
    phase: "Weeks 3–8",
    title: "Build the habit",
    duration: "10–15 min a day",
    items: [
      "Try two or three practices and keep the one that suits you.",
      "Add one longer session (20–30 min) each week.",
      "Write one line after each sit: what you noticed.",
      "Pair it with a breathing technique before you start.",
    ],
  },
  {
    phase: "Months 3–6",
    title: "Go deeper",
    duration: "20–30 min a day",
    items: [
      "Add a short evening body scan or Yoga Nidra for sleep.",
      "Notice the pause before you react in daily life.",
      "Join a local group or a course with a trained teacher.",
      "Keep a rest day if you're tired. Consistency beats long sessions.",
    ],
  },
];

export const MEDITATION_SOURCES: Source[] = [
  {
    label: "NCCIH (US National Institutes of Health): Meditation and Mindfulness, Effectiveness and Safety",
    url: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
  },
  {
    label: "NHS: Mindfulness",
    url: "https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/",
  },
  {
    label: "NCCIH: Yoga, Effectiveness and Safety",
    url: "https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety",
  },
];
