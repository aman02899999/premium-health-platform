// Yoga pose library: 60 asanas for /health/yoga/poses.
//
// The pose list started from the members app (royal-fitness-club) and was rewritten:
// "works" only names muscles, joints and skills (no organ, gland, hormone or cure claims), steps
// were tightened, and every pose has an easier option and a safety note. Photos and demos are
// in yoga-pose-media.ts. Status: pending medical review.

export type PoseCategory = "standing" | "balancing" | "seated" | "floor" | "backbend" | "core" | "inversion";
export type PoseLevel = "beginner" | "intermediate" | "advanced";

export type YogaPose = {
  slug: string;
  name: string;
  devanagari: string;
  english: string;
  category: PoseCategory;
  level: PoseLevel;
  hold: string;
  /** Muscles, joints and skills the pose works. No medical claims. */
  works: string[];
  steps: string[];
  easier: string;
  caution: string;
};

export const POSE_CATEGORY_LABEL: Record<PoseCategory, string> = {
  standing: "Standing",
  balancing: "Balance",
  seated: "Seated",
  floor: "Lying down",
  backbend: "Backbends",
  core: "Core",
  inversion: "Inversions",
};

export const POSE_LEVEL_LABEL: Record<PoseLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const YOGA_POSES: YogaPose[] = [
  // ── Standing ──────────────────────────────────────────────────────
  {
    slug: "tadasana", name: "Tadasana", devanagari: "ताड़ासन", english: "Mountain Pose", category: "standing", level: "beginner", hold: "30–60 sec",
    works: ["Standing posture and alignment", "Thigh and ankle muscles", "Body awareness"],
    steps: ["Stand with feet together or hip-width apart.", "Spread your weight evenly across both feet.", "Lift the kneecaps gently by firming the thighs.", "Lengthen the spine; roll the shoulders back and down.", "Let the arms hang, palms facing forward.", "Breathe slowly for 30–60 seconds."],
    easier: "Stand with your back against a wall to feel the alignment.",
    caution: "If you feel dizzy, widen your stance and keep your eyes open.",
  },
  {
    slug: "trikonasana", name: "Trikonasana", devanagari: "त्रिकोणासन", english: "Triangle Pose", category: "standing", level: "beginner", hold: "30–60 sec each side",
    works: ["Hamstrings, inner thighs and hips", "Side of the trunk", "Leg strength"],
    steps: ["Stand with feet about 1 metre apart.", "Turn the right foot out 90°, the left foot in slightly.", "Raise the arms to shoulder height.", "Reach forward over the right leg, then lower the right hand to the shin, ankle or a block.", "Stretch the left arm up; keep both sides of the waist long.", "Hold, come up on an inhale and switch sides."],
    easier: "Rest the bottom hand on a block or a chair.",
    caution: "With a neck problem, look down at the floor instead of up.",
  },
  {
    slug: "virabhadrasana-1", name: "Virabhadrasana I", devanagari: "वीरभद्रासन I", english: "Warrior I", category: "standing", level: "beginner", hold: "30–60 sec each side",
    works: ["Thighs and glutes", "Hip flexor stretch on the back leg", "Shoulder mobility"],
    steps: ["Step the left foot back about 1 metre and turn it out 45°.", "Bend the right knee over the right ankle.", "Turn the hips to face forward as far as is comfortable.", "Raise the arms overhead, shoulders away from the ears.", "Hold, then switch sides."],
    easier: "Shorten the stance and keep the hands on the hips.",
    caution: "With high blood pressure or shoulder pain, keep the arms at shoulder height.",
  },
  {
    slug: "virabhadrasana-2", name: "Virabhadrasana II", devanagari: "वीरभद्रासन II", english: "Warrior II", category: "standing", level: "beginner", hold: "30–60 sec each side",
    works: ["Thighs, glutes and shoulders", "Inner thigh and hip opening", "Stamina"],
    steps: ["Stand with feet about 1.2 metres apart.", "Turn the right foot out 90°, the left foot in slightly.", "Bend the right knee towards 90°, knee over the ankle.", "Stretch the arms out to the sides at shoulder height.", "Look past the right fingertips; keep the trunk upright.", "Hold, then switch sides."],
    easier: "Bend the front knee less.",
    caution: "Keep the front knee pointing over the middle toes, never falling inward.",
  },
  {
    slug: "utkatasana", name: "Utkatasana", devanagari: "उत्कटासन", english: "Chair Pose", category: "standing", level: "beginner", hold: "30–60 sec",
    works: ["Thighs, glutes and calves", "Core and back muscles", "Ankle stability"],
    steps: ["Stand with feet together or hip-width apart.", "Breathe in and raise the arms.", "Breathe out and bend the knees as if sitting on a chair.", "Keep the weight in the heels and the chest lifted.", "Hold, breathing steadily, then stand up."],
    easier: "Sit back only halfway, with the hands on the thighs.",
    caution: "With knee pain, keep the bend shallow and stop if it hurts.",
  },
  {
    slug: "parsvottanasana", name: "Parsvottanasana", devanagari: "पार्श्वोत्तानासन", english: "Pyramid Pose", category: "standing", level: "intermediate", hold: "30–60 sec each side",
    works: ["Hamstrings and calves", "Hip alignment", "Leg strength"],
    steps: ["Step the left foot back about 1 metre; both hips face forward.", "Place the hands on the hips or on blocks.", "Lengthen the spine, then hinge forward from the hips over the front leg.", "Keep the back long; let the head relax.", "Hold, then switch sides."],
    easier: "Put the hands on blocks and keep a slight bend in the front knee.",
    caution: "Ease off with a hamstring injury; this is a strong stretch.",
  },
  {
    slug: "utthita-parsvakonasana", name: "Utthita Parsvakonasana", devanagari: "उत्थित पार्श्वकोणासन", english: "Extended Side Angle", category: "standing", level: "beginner", hold: "30–60 sec each side",
    works: ["Thighs and glutes", "Side of the body", "Groin and hamstrings"],
    steps: ["Take a wide stance; turn the right foot out 90°.", "Bend the right knee over the right ankle.", "Rest the right forearm on the right thigh, or the hand on a block.", "Reach the left arm over the ear in one long line from the left heel.", "Hold, then switch sides."],
    easier: "Keep the forearm on the thigh.",
    caution: "Keep the front knee over the ankle if your knees are sensitive.",
  },
  {
    slug: "prasarita-padottanasana", name: "Prasarita Padottanasana", devanagari: "प्रसारित पादोत्तानासन", english: "Wide-Legged Forward Fold", category: "standing", level: "beginner", hold: "30–60 sec",
    works: ["Inner thighs and hamstrings", "Leg muscles", "Spine lengthening"],
    steps: ["Stand with feet about 1.2 metres apart, toes slightly in.", "Hands on hips; lengthen the spine.", "Hinge from the hips and place the hands on the floor or blocks.", "Let the head hang; keep the legs active.", "Come up slowly with a flat back."],
    easier: "Place the hands on blocks and bend the knees a little.",
    caution: "With low blood pressure, glaucoma or a back injury, keep the head above the heart and rise slowly.",
  },
  {
    slug: "uttanasana", name: "Uttanasana", devanagari: "उत्तानासन", english: "Standing Forward Fold", category: "standing", level: "beginner", hold: "30–60 sec",
    works: ["Hamstrings and calves", "Lower back release", "Hip hinge pattern"],
    steps: ["Stand tall and raise the arms.", "Breathe out and hinge forward from the hips, not the waist.", "Bring the hands to the floor, shins or blocks.", "Bend the knees as much as you need.", "Let the head hang; roll up slowly."],
    easier: "Bend the knees well and rest the chest on the thighs.",
    caution: "With glaucoma, a detached retina or very low blood pressure, skip the full fold.",
  },
  {
    slug: "anjaneyasana", name: "Anjaneyasana", devanagari: "अञ्जनेयासन", english: "Low Lunge", category: "standing", level: "beginner", hold: "30–60 sec each side",
    works: ["Hip flexor and thigh stretch", "Glutes and thighs", "Chest and shoulders"],
    steps: ["Step the right foot forward between the hands.", "Lower the left knee to the floor on a soft mat.", "Keep the right knee over the right ankle.", "Raise the arms and sink the hips gently forward.", "Hold, then switch sides."],
    easier: "Keep the hands on the front thigh or on blocks.",
    caution: "Pad the back knee well. Stop if you feel pain in the front of the knee.",
  },
  {
    slug: "malasana", name: "Malasana", devanagari: "मालासन", english: "Garland Pose (Deep Squat)", category: "standing", level: "beginner", hold: "1–3 min",
    works: ["Hips, groin and inner thighs", "Ankle mobility", "Lower back release"],
    steps: ["Stand with feet a little wider than the hips, toes turned out.", "Lower into a deep squat.", "Bring the palms together at the chest.", "Use the elbows to press the knees gently open.", "Keep the spine tall; breathe slowly."],
    easier: "Sit on a block or put a rolled mat under the heels.",
    caution: "With knee pain or after knee surgery, sit on a block or skip it.",
  },
  {
    slug: "surya-namaskar", name: "Surya Namaskar", devanagari: "सूर्य नमस्कार", english: "Sun Salutation", category: "standing", level: "beginner", hold: "Start with 3–5 slow rounds",
    works: ["Whole-body mobility", "Arm, leg and core strength", "Linking breath with movement"],
    steps: ["Pranamasana: palms together at the chest.", "Hasta Uttanasana: arms up, a small backbend.", "Padahastasana: fold forward.", "Ashwa Sanchalanasana: step the right leg back into a lunge.", "Adho Mukha Svanasana: downward dog.", "Ashtanga Namaskara: knees, chest and chin to the floor.", "Bhujangasana: cobra.", "Downward dog again, lunge with the left leg forward, fold, arms up, and back to prayer."],
    easier: "Go slowly, drop the knees in the plank, and skip the backbends.",
    caution: "With high blood pressure, skip the backbends and keep the head above the heart. With wrist pain, use fists.",
  },

  // ── Balance ───────────────────────────────────────────────────────
  {
    slug: "vrikshasana", name: "Vrikshasana", devanagari: "वृक्षासन", english: "Tree Pose", category: "balancing", level: "beginner", hold: "30–60 sec each side",
    works: ["Single-leg balance", "Calf, thigh and hip muscles", "Focus"],
    steps: ["Stand tall and shift the weight to the left foot.", "Place the right sole on the inner left calf or thigh, never on the knee.", "Bring the palms together at the chest.", "Fix the gaze on one point.", "Raise the arms if steady; hold, then switch sides."],
    easier: "Rest the toes on the floor with the heel on the ankle, or touch a wall.",
    caution: "Keep a wall or chair nearby if your balance is unsteady.",
  },
  {
    slug: "virabhadrasana-3", name: "Virabhadrasana III", devanagari: "वीरभद्रासन III", english: "Warrior III", category: "balancing", level: "intermediate", hold: "20–30 sec each side",
    works: ["Glutes, hamstrings and lower back", "Balance", "Core strength"],
    steps: ["From a lunge, shift the weight onto the front foot.", "Hinge forward as the back leg lifts.", "Aim for the trunk and back leg level with the floor.", "Reach the arms forward or keep them by your sides.", "Keep the hips level; hold, then switch sides."],
    easier: "Hold a chair or wall with both hands.",
    caution: "With high blood pressure, keep the arms by your sides.",
  },
  {
    slug: "garudasana", name: "Garudasana", devanagari: "गरुड़ासन", english: "Eagle Pose", category: "balancing", level: "intermediate", hold: "20–30 sec each side",
    works: ["Calves and ankles", "Upper back and shoulder stretch", "Outer hip stretch"],
    steps: ["Bend the knees slightly.", "Cross the right thigh over the left; hook the foot behind the calf if you can.", "Cross the left arm over the right at the elbows and bring the palms together.", "Lift the elbows to shoulder height.", "Sit a little lower; hold, then switch sides."],
    easier: "Rest the top foot's toes on the floor instead of hooking it.",
    caution: "Skip it with a knee or shoulder injury.",
  },
  {
    slug: "ardha-chandrasana", name: "Ardha Chandrasana", devanagari: "अर्धचन्द्रासन", english: "Half Moon Pose", category: "balancing", level: "intermediate", hold: "20–30 sec each side",
    works: ["Thighs, ankles and core", "Hip opening", "Balance and coordination"],
    steps: ["From Triangle, bend the right knee.", "Place the right hand on the floor or a block about 30 cm ahead.", "Lift the left leg level with the hip.", "Stack the left hip over the right and raise the left arm.", "Hold, then switch sides."],
    easier: "Use a block under the hand and keep the back against a wall.",
    caution: "With a neck problem, look down. With low blood pressure, come up slowly.",
  },
  {
    slug: "natarajasana", name: "Natarajasana", devanagari: "नटराजासन", english: "Dancer Pose", category: "balancing", level: "advanced", hold: "20–30 sec each side",
    works: ["Standing leg and core", "Thigh and hip flexor stretch", "Chest and shoulder opening"],
    steps: ["Stand tall; bend the right knee behind you.", "Hold the right ankle with the right hand.", "Reach the left arm forward.", "Press the foot into the hand and tip forward slightly as the leg rises.", "Keep the hips square; hold, then switch sides."],
    easier: "Use a strap around the foot and hold a wall.",
    caution: "With back or shoulder pain, keep the kick small.",
  },
  {
    slug: "bakasana", name: "Bakasana", devanagari: "बकासन", english: "Crow Pose", category: "balancing", level: "advanced", hold: "10–30 sec",
    works: ["Wrists, forearms and shoulders", "Core strength", "Balance and control"],
    steps: ["Squat with the feet close together.", "Plant the hands shoulder-width apart, fingers spread.", "Place the knees high on the backs of the upper arms.", "Lean forward, look ahead, and lift one foot, then the other.", "Lower the feet with control."],
    easier: "Stand on a block and lift one foot at a time. Put a cushion in front of your face.",
    caution: "Skip it with wrist pain or in pregnancy.",
  },
  {
    slug: "eka-pada-koundinyasana", name: "Eka Pada Koundinyasana", devanagari: "एक पाद कौण्डिन्यासन", english: "Flying Splits", category: "balancing", level: "advanced", hold: "5–15 sec each side",
    works: ["Arm and core strength", "Hip flexor and inner thigh stretch", "Body control"],
    steps: ["Start from a crow or side crow position.", "Shift the weight forward into the hands.", "Extend one leg forward and the other back.", "Keep both legs level with the floor and the core firm.", "Lower slowly; switch sides."],
    easier: "Practise Crow and Side Plank until they feel steady.",
    caution: "Only try this once Crow feels steady. Skip it with wrist or shoulder problems.",
  },
  {
    slug: "astavakrasana", name: "Astavakrasana", devanagari: "अष्टावक्रासन", english: "Eight-Angle Pose", category: "balancing", level: "advanced", hold: "5–20 sec each side",
    works: ["Arms, wrists and core", "Hip mobility", "Coordination"],
    steps: ["Sit and hook the right leg over the right upper arm.", "Cross the left ankle over the right ankle.", "Place both hands on the floor.", "Lean forward and lift; extend the legs to the right.", "Squeeze the legs together; lower and switch."],
    easier: "Keep the feet on the floor and practise the leg hook.",
    caution: "Learn Crow and Side Plank first. Skip it with wrist pain.",
  },
  {
    slug: "tittibhasana", name: "Tittibhasana", devanagari: "तित्तिभासन", english: "Firefly Pose", category: "balancing", level: "advanced", hold: "5–20 sec",
    works: ["Arms, wrists and core", "Hamstring and groin stretch", "Balance"],
    steps: ["From a wide squat, thread the arms behind the thighs.", "Place the hands flat on the floor behind the heels.", "Sit back onto the upper arms.", "Lift the feet and straighten the legs wide.", "Lower with control."],
    easier: "Keep the feet on the floor and only shift the weight back.",
    caution: "Don't force it with tight or injured hamstrings.",
  },

  // ── Seated ────────────────────────────────────────────────────────
  {
    slug: "sukhasana", name: "Sukhasana", devanagari: "सुखासन", english: "Easy Pose", category: "seated", level: "beginner", hold: "5–20 min",
    works: ["Sitting posture", "Gentle hip opening", "A steady seat for breathing and meditation"],
    steps: ["Sit on a folded blanket.", "Cross the legs comfortably.", "Rest the hands on the knees.", "Sit tall and relax the shoulders.", "Close the eyes or soften the gaze; breathe naturally."],
    easier: "Sit higher on a cushion, or on a chair with feet flat.",
    caution: "If the knees ache, raise the seat or stretch the legs out.",
  },
  {
    slug: "padmasana", name: "Padmasana", devanagari: "पद्मासन", english: "Lotus Pose", category: "seated", level: "advanced", hold: "Build slowly from 1 min",
    works: ["Hip rotation", "Upright sitting posture", "A steady seat for meditation"],
    steps: ["Sit with the legs straight.", "Bend the right knee and place the right foot high on the left thigh.", "Bend the left knee and place the left foot on the right thigh.", "Sit tall with the hands on the knees.", "Release slowly and switch the top leg next time."],
    easier: "Half lotus (one foot up) or Easy Pose.",
    caution: "Never force the feet into place. The strain lands on the knee and can injure it.",
  },
  {
    slug: "dandasana", name: "Dandasana", devanagari: "दण्डासन", english: "Staff Pose", category: "seated", level: "beginner", hold: "30–60 sec",
    works: ["Back and core muscles", "Hamstrings", "Sitting alignment"],
    steps: ["Sit with the legs straight in front.", "Flex the feet and press the heels away.", "Place the hands beside the hips.", "Lengthen the spine and relax the shoulders.", "Hold, breathing steadily."],
    easier: "Sit on a folded blanket and bend the knees slightly.",
    caution: "Sit on a blanket if the lower back rounds.",
  },
  {
    slug: "paschimottanasana", name: "Paschimottanasana", devanagari: "पश्चिमोत्तानासन", english: "Seated Forward Bend", category: "seated", level: "beginner", hold: "1–3 min",
    works: ["Hamstrings and calves", "Back of the body", "Slow breathing"],
    steps: ["Sit in Staff Pose.", "Breathe in and lengthen the spine.", "Breathe out and hinge forward from the hips.", "Hold the shins, ankles or feet.", "Lengthen on each inhale; fold a little on each exhale."],
    easier: "Bend the knees and use a strap around the feet.",
    caution: "With a back injury, keep the spine long and don't pull yourself down.",
  },
  {
    slug: "baddha-konasana", name: "Baddha Konasana", devanagari: "बद्ध कोणासन", english: "Bound Angle (Butterfly)", category: "seated", level: "beginner", hold: "1–5 min",
    works: ["Inner thighs and groin", "Hip opening", "Upright sitting"],
    steps: ["Sit and bring the soles of the feet together.", "Draw the heels in as far as is comfortable.", "Hold the feet or ankles.", "Let the knees fall open; don't press them down.", "Sit tall, or fold forward a little."],
    easier: "Sit on a cushion and move the feet further away.",
    caution: "With a groin or knee injury, support the knees with cushions.",
  },
  {
    slug: "ardha-matsyendrasana", name: "Ardha Matsyendrasana", devanagari: "अर्धमत्स्येन्द्रासन", english: "Half Spinal Twist", category: "seated", level: "intermediate", hold: "30–60 sec each side",
    works: ["Spinal rotation", "Hip and outer thigh stretch", "Shoulder mobility"],
    steps: ["Sit with the legs straight.", "Bend the right knee and place the right foot outside the left thigh.", "Place the right hand on the floor behind you.", "Hug the right knee with the left arm, or hook the elbow outside it.", "Lengthen on the inhale, turn a little on the exhale; switch sides."],
    easier: "Keep the bottom leg straight and hug the knee.",
    caution: "With a recent back injury or in pregnancy, twist very gently or skip it.",
  },
  {
    slug: "janu-sirsasana", name: "Janu Sirsasana", devanagari: "जानुशीर्षासन", english: "Head-to-Knee Pose", category: "seated", level: "beginner", hold: "1–3 min each side",
    works: ["One-sided hamstring stretch", "Groin and lower back", "Slow breathing"],
    steps: ["Sit with the legs straight.", "Place the left sole against the right inner thigh.", "Breathe in and lengthen the spine.", "Breathe out and fold over the right leg.", "Hold the shin or foot; switch sides."],
    easier: "Keep a slight bend in the straight leg and use a strap.",
    caution: "Ease off with a hamstring or back injury.",
  },
  {
    slug: "upavistha-konasana", name: "Upavistha Konasana", devanagari: "उपविष्ट कोणासन", english: "Wide-Angle Seated Forward Bend", category: "seated", level: "intermediate", hold: "1–3 min",
    works: ["Inner thighs and hamstrings", "Hip opening", "Spine lengthening"],
    steps: ["Sit with the legs wide apart.", "Flex the feet; kneecaps point up.", "Breathe in and sit tall.", "Breathe out and walk the hands forward, keeping the back long.", "Hold, then walk back up."],
    easier: "Sit on a blanket and bend the knees slightly.",
    caution: "Don't force the legs wider or pull the body down.",
  },
  {
    slug: "virasana", name: "Virasana", devanagari: "वीरासन", english: "Hero Pose", category: "seated", level: "beginner", hold: "1–5 min",
    works: ["Thigh stretch", "Ankle and knee mobility", "Upright sitting"],
    steps: ["Kneel with the knees together and the feet slightly wider than the hips.", "Sit between the feet, or on a block.", "Rest the hands on the thighs.", "Sit tall and breathe."],
    easier: "Sit on one or two blocks.",
    caution: "Stop if you feel knee pain. Use height under the hips until the knees are comfortable.",
  },
  {
    slug: "gomukhasana", name: "Gomukhasana", devanagari: "गोमुखासन", english: "Cow Face Pose", category: "seated", level: "intermediate", hold: "1–3 min each side",
    works: ["Outer hip stretch", "Shoulder mobility", "Upright posture"],
    steps: ["Sit and stack the right knee over the left.", "Bring the feet beside the hips.", "Reach the right arm up and bend it behind the head.", "Reach the left arm down and up behind the back.", "Clasp the hands or hold a strap; switch sides."],
    easier: "Sit on a block and use a strap between the hands.",
    caution: "With shoulder pain, keep the top arm straight up only.",
  },
  {
    slug: "marichyasana-a", name: "Marichyasana A", devanagari: "मरीच्यासन", english: "Marichi's Pose", category: "seated", level: "intermediate", hold: "30–60 sec each side",
    works: ["Hamstrings and hips", "Shoulder stretch", "Forward bend control"],
    steps: ["Sit in Staff Pose.", "Bend the right knee and place the foot near the right hip.", "Wrap the right arm around the shin and clasp the left wrist behind you, or just hold the shin.", "Lengthen, then fold over the straight leg.", "Switch sides."],
    easier: "Hold the bent knee instead of binding.",
    caution: "With a lower back injury, keep the spine long and fold less.",
  },

  // ── Lying down ────────────────────────────────────────────────────
  {
    slug: "balasana", name: "Balasana", devanagari: "बालासन", english: "Child's Pose", category: "floor", level: "beginner", hold: "1–5 min",
    works: ["Back, hips and thighs", "Ankle stretch", "Rest between harder poses"],
    steps: ["Kneel with the big toes touching.", "Sit back on the heels.", "Fold forward over the thighs.", "Stretch the arms forward or rest them by your sides.", "Rest the forehead down and breathe into the back."],
    easier: "Widen the knees or place a cushion under the chest.",
    caution: "With knee pain, put a rolled blanket behind the knees. In pregnancy, widen the knees.",
  },
  {
    slug: "marjaryasana-bitilasana", name: "Marjaryasana-Bitilasana", devanagari: "मार्जरासन-बितिलासन", english: "Cat-Cow", category: "floor", level: "beginner", hold: "10–20 slow rounds",
    works: ["Spine mobility", "Back muscle warm-up", "Breath and movement together"],
    steps: ["Start on hands and knees, wrists under shoulders.", "Cow: breathe in, let the belly drop, lift the chest and tailbone.", "Cat: breathe out, round the back, tuck the chin and tailbone.", "Move slowly with the breath.", "Stay in a pain-free range."],
    easier: "Do it seated on a chair, hands on the knees.",
    caution: "With wrist pain, make fists or come onto the forearms.",
  },
  {
    slug: "bhujangasana", name: "Bhujangasana", devanagari: "भुजंगासन", english: "Cobra Pose", category: "floor", level: "beginner", hold: "15–30 sec",
    works: ["Back muscles", "Chest and front of the shoulders", "Spine extension"],
    steps: ["Lie face down with the legs together.", "Place the hands under the shoulders, elbows close to the body.", "Breathe in and lift the chest using the back.", "Keep the elbows soft and the hips on the floor.", "Hold, then lower slowly."],
    easier: "Sphinx: keep the forearms on the floor.",
    caution: "With a back injury or in pregnancy, use the Sphinx version or skip it.",
  },
  {
    slug: "adho-mukha-svanasana", name: "Adho Mukha Svanasana", devanagari: "अधोमुखश्वानासन", english: "Downward Facing Dog", category: "floor", level: "beginner", hold: "1–3 min",
    works: ["Hamstrings and calves", "Arms, shoulders and core", "Spine lengthening"],
    steps: ["Start on hands and knees.", "Tuck the toes and lift the hips up and back.", "Press the hands into the floor, fingers spread.", "Lengthen the spine; heels reach towards the floor.", "Bend the knees as much as you need; relax the neck."],
    easier: "Keep the knees bent, or put the hands on a chair seat.",
    caution: "With wrist pain, use the forearms (Dolphin). With high blood pressure or glaucoma, keep holds short.",
  },
  {
    slug: "urdhva-mukha-svanasana", name: "Urdhva Mukha Svanasana", devanagari: "ऊर्ध्वमुखश्वानासन", english: "Upward Facing Dog", category: "floor", level: "intermediate", hold: "15–30 sec",
    works: ["Arms, wrists and back", "Chest and shoulder opening", "Spine extension"],
    steps: ["Lie face down, hands beside the lower ribs.", "Press into the hands and the tops of the feet.", "Straighten the arms and lift the chest and thighs off the floor.", "Roll the shoulders back; look forward.", "Hold, then lower."],
    easier: "Do Cobra with the thighs on the floor.",
    caution: "With wrist or lower back pain, choose Cobra instead.",
  },
  {
    slug: "setu-bandha-sarvangasana", name: "Setu Bandha Sarvangasana", devanagari: "सेतुबन्धसर्वाङ्गासन", english: "Bridge Pose", category: "floor", level: "beginner", hold: "30–60 sec",
    works: ["Glutes and hamstrings", "Back muscles", "Chest and hip flexor stretch"],
    steps: ["Lie on your back, knees bent, feet flat and hip-width apart.", "Arms by your sides, palms down.", "Press into the feet and lift the hips.", "Roll the shoulders under and lift the chest.", "Hold, then lower one vertebra at a time."],
    easier: "Place a block under the lower back and rest on it.",
    caution: "Keep the head still; don't turn it while the hips are up.",
  },
  {
    slug: "savasana", name: "Savasana", devanagari: "शवासन", english: "Corpse Pose", category: "floor", level: "beginner", hold: "5–15 min",
    works: ["Deep rest at the end of practice", "Body awareness", "Slow, easy breathing"],
    steps: ["Lie on your back, arms a little away from the body, palms up.", "Let the feet fall open.", "Close the eyes.", "Relax each part of the body from the feet to the head.", "Breathe naturally and stay still."],
    easier: "Put a cushion under the knees and a blanket over you.",
    caution: "In later pregnancy, lie on the left side with a pillow between the knees.",
  },
  {
    slug: "supta-baddha-konasana", name: "Supta Baddha Konasana", devanagari: "सुप्त बद्ध कोणासन", english: "Reclining Butterfly", category: "floor", level: "beginner", hold: "3–10 min",
    works: ["Gentle inner thigh and hip opening", "Chest opening (with a bolster)", "Rest"],
    steps: ["Lie on your back.", "Bring the soles together and let the knees fall open.", "Rest the hands on the belly or by your sides.", "Close the eyes and breathe slowly.", "Bring the knees together with the hands to come out."],
    easier: "Support each knee with a cushion or block.",
    caution: "With a groin injury, support the knees well.",
  },
  {
    slug: "ananda-balasana", name: "Ananda Balasana", devanagari: "आनन्दबालासन", english: "Happy Baby", category: "floor", level: "beginner", hold: "1–3 min",
    works: ["Inner thighs and hips", "Lower back release", "Hamstrings"],
    steps: ["Lie on your back and draw the knees towards the chest.", "Hold the outer edges of the feet.", "Open the knees wider than the body.", "Soles face the ceiling; keep the lower back down.", "Rock gently side to side if you like."],
    easier: "Hold the backs of the thighs or the shins.",
    caution: "With a neck problem, rest the head on a folded blanket.",
  },
  {
    slug: "pawanmuktasana", name: "Pawanmuktasana", devanagari: "पवनमुक्तासन", english: "Wind-Relieving Pose", category: "floor", level: "beginner", hold: "30–60 sec",
    works: ["Lower back release", "Hip and glute stretch", "Gentle abdominal compression"],
    steps: ["Lie on your back.", "Draw both knees to the chest.", "Wrap the arms around the shins.", "Keep the head down, or lift it towards the knees.", "Breathe slowly and rock gently."],
    easier: "Hug one knee at a time.",
    caution: "With a neck problem, keep the head on the floor. Skip it after recent abdominal surgery.",
  },
  {
    slug: "supta-padangusthasana", name: "Supta Padangusthasana", devanagari: "सुप्त पादांगुष्ठासन", english: "Reclining Hand-to-Big-Toe", category: "floor", level: "beginner", hold: "1–3 min each side",
    works: ["Hamstrings and calves", "Hip mobility", "Lower back-friendly stretch"],
    steps: ["Lie on your back, legs straight.", "Bend the right knee and loop a strap or towel around the foot.", "Straighten the right leg towards the ceiling.", "Keep both hips down and the left leg long.", "Hold, then switch sides."],
    easier: "Bend the bottom knee with the foot flat.",
    caution: "With a hamstring injury, keep a generous bend in the lifted leg.",
  },
  {
    slug: "supta-virasana", name: "Supta Virasana", devanagari: "सुप्त वीरासन", english: "Reclining Hero Pose", category: "floor", level: "advanced", hold: "1–5 min",
    works: ["Thigh and hip flexor stretch", "Chest opening", "Ankle stretch"],
    steps: ["Sit in Hero Pose.", "Lean back onto the hands, then the forearms.", "Lie back on a bolster or the floor only if the knees are comfortable.", "Keep the knees together.", "Come up the same way, using the hands."],
    easier: "Lie back onto a stack of cushions.",
    caution: "Stop at once if you feel knee pain. Skip it with knee or ankle injuries.",
  },
  {
    slug: "yoga-nidra", name: "Yoga Nidra", devanagari: "योग निद्रा", english: "Yogic Sleep (guided rest)", category: "floor", level: "beginner", hold: "15–40 min",
    works: ["Guided deep relaxation", "Body awareness", "Wind-down before sleep"],
    steps: ["Lie in Corpse Pose on a soft surface.", "Close the eyes and stay still.", "Follow a recorded or teacher's voice.", "Move your attention through each part of the body.", "Notice the breath; let the body rest."],
    easier: "Start with a 10-minute recording.",
    caution: "If it brings up distress, stop, open the eyes and sit up. See /health/meditation for more.",
  },
  {
    slug: "karnapidasana", name: "Karnapidasana", devanagari: "कर्णपीड़ासन", english: "Ear Pressure Pose", category: "inversion", level: "advanced", hold: "30 sec–1 min",
    works: ["Deep stretch of the whole back", "Hamstrings", "Shoulder strength"],
    steps: ["Start in Plough Pose.", "Bend the knees and lower them beside the ears.", "Keep the hands supporting the back or clasped on the floor.", "Breathe slowly.", "Return to Plough, then roll down slowly."],
    easier: "Stay in Plough with the feet on a chair.",
    caution: "Only try this if Plough is comfortable. Skip it with neck problems, high blood pressure, glaucoma or in pregnancy.",
  },

  // ── Backbends ─────────────────────────────────────────────────────
  {
    slug: "chakrasana", name: "Chakrasana", devanagari: "चक्रासन", english: "Wheel Pose", category: "backbend", level: "advanced", hold: "10–20 sec",
    works: ["Full spine extension", "Arms, wrists and legs", "Chest and shoulder opening"],
    steps: ["Lie on your back, knees bent, feet near the hips.", "Place the hands beside the ears, fingers towards the shoulders.", "Press into the hands and feet and lift the hips and chest.", "Straighten the arms as far as is comfortable.", "Lower slowly by tucking the chin."],
    easier: "Bridge Pose.",
    caution: "Skip it with wrist, shoulder or back problems, high blood pressure, or in pregnancy.",
  },
  {
    slug: "ustrasana", name: "Ustrasana", devanagari: "उष्ट्रासन", english: "Camel Pose", category: "backbend", level: "intermediate", hold: "20–40 sec",
    works: ["Chest, belly and hip flexor stretch", "Back muscles", "Shoulder opening"],
    steps: ["Kneel with the hips over the knees.", "Place the hands on the lower back, fingers down.", "Lift the chest and lean back gently.", "Reach for the heels one at a time if you can.", "Keep the hips over the knees; come up slowly."],
    easier: "Keep the hands on the lower back, or tuck the toes to raise the heels.",
    caution: "With a neck problem, keep the chin tucked. Come up slowly if you feel light-headed.",
  },
  {
    slug: "dhanurasana", name: "Dhanurasana", devanagari: "धनुरासन", english: "Bow Pose", category: "backbend", level: "intermediate", hold: "20–30 sec",
    works: ["Whole back of the body", "Chest, shoulder and thigh stretch", "Spine extension"],
    steps: ["Lie face down.", "Bend the knees and hold the ankles.", "Breathe in and press the feet into the hands.", "Lift the chest and thighs off the floor.", "Hold, then lower slowly and rest."],
    easier: "Lift one side at a time (half bow).",
    caution: "Skip it with a hernia, back pain, after abdominal surgery or in pregnancy.",
  },
  {
    slug: "matsyasana", name: "Matsyasana", devanagari: "मत्स्यासन", english: "Fish Pose", category: "backbend", level: "intermediate", hold: "30–60 sec",
    works: ["Chest and throat stretch", "Upper back extension", "Breathing space in the chest"],
    steps: ["Lie on your back, hands under the hips.", "Press the elbows down and lift the chest.", "Let the crown of the head rest lightly on the floor.", "Keep most of the weight on the elbows.", "Lower slowly, then hug the knees."],
    easier: "Lie back over a bolster with the head supported.",
    caution: "With a neck or lower back problem, use the supported version only.",
  },
  {
    slug: "shalabhasana", name: "Shalabhasana", devanagari: "शलभासन", english: "Locust Pose", category: "backbend", level: "beginner", hold: "20–30 sec, 3 rounds",
    works: ["Back, glutes and hamstrings", "Posture muscles", "Spine extension"],
    steps: ["Lie face down, arms by your sides.", "Breathe in and lift the chest, arms and legs.", "Squeeze the glutes; keep the neck long.", "Look slightly down.", "Lower and rest between rounds."],
    easier: "Lift only the chest, or one leg at a time.",
    caution: "Skip it after recent abdominal or back surgery or in pregnancy.",
  },
  {
    slug: "purvottanasana", name: "Purvottanasana", devanagari: "पूर्वोत्तानासन", english: "Reverse Plank", category: "backbend", level: "intermediate", hold: "15–30 sec",
    works: ["Wrists, arms and legs", "Chest and front-shoulder stretch", "Glutes and core"],
    steps: ["Sit in Staff Pose with the hands behind the hips, fingers forward.", "Press into the hands and lift the hips.", "Keep the legs straight, or bend the knees for a tabletop.", "Open the chest; keep the neck comfortable.", "Lower slowly."],
    easier: "Reverse tabletop with the knees bent.",
    caution: "With wrist or shoulder pain, skip it. Don't drop the head back if your neck is sensitive.",
  },

  // ── Core ──────────────────────────────────────────────────────────
  {
    slug: "navasana", name: "Navasana", devanagari: "नावासन", english: "Boat Pose", category: "core", level: "intermediate", hold: "20–30 sec, 3–5 rounds",
    works: ["Deep core and hip flexors", "Back strength", "Balance on the sit bones"],
    steps: ["Sit with the knees bent and feet flat.", "Lean back slightly and lift the feet.", "Balance on the sit bones; chest stays lifted.", "Straighten the legs if you can.", "Reach the arms forward; hold and breathe."],
    easier: "Keep the knees bent and hold the backs of the thighs.",
    caution: "With lower back pain or in pregnancy, skip it or keep the feet down.",
  },
  {
    slug: "phalakasana", name: "Phalakasana", devanagari: "फलकासन", english: "Plank Pose", category: "core", level: "beginner", hold: "20–60 sec",
    works: ["Core, shoulders and wrists", "Whole-body tension", "Posture"],
    steps: ["Start in a push-up position, wrists under shoulders.", "Make one straight line from head to heels.", "Brace the stomach and squeeze the glutes.", "Push the floor away.", "Breathe steadily; don't let the hips sag."],
    easier: "Drop the knees, or hold the plank on the forearms.",
    caution: "With wrist pain, use the forearms. Stop if the lower back hurts.",
  },
  {
    slug: "vasisthasana", name: "Vasisthasana", devanagari: "वसिष्ठासन", english: "Side Plank", category: "core", level: "intermediate", hold: "15–30 sec each side",
    works: ["Obliques and side of the core", "Shoulder and wrist strength", "Balance"],
    steps: ["Start in plank.", "Turn onto the outer edge of the right foot and the right hand.", "Stack the left foot on the right.", "Raise the left arm to the ceiling.", "Keep one straight line; hold, then switch sides."],
    easier: "Bottom knee down, or on the forearm.",
    caution: "With wrist or shoulder pain, use the forearm version.",
  },
  {
    slug: "chaturanga-dandasana", name: "Chaturanga Dandasana", devanagari: "चतुरङ्ग दण्डासन", english: "Four-Limbed Staff Pose", category: "core", level: "intermediate", hold: "3–10 sec",
    works: ["Chest, triceps and shoulders", "Core control", "Preparation for arm balances"],
    steps: ["Start in plank.", "Shift slightly forward on the toes.", "Lower until the upper arms are level with the floor.", "Keep the elbows close to the ribs and the body in one line.", "Press back up or lower to the floor."],
    easier: "Lower with the knees on the floor.",
    caution: "Don't sink lower than elbow height; that strains the shoulders.",
  },

  // ── Inversions ────────────────────────────────────────────────────
  {
    slug: "sarvangasana", name: "Sarvangasana", devanagari: "सर्वाङ्गासन", english: "Shoulder Stand", category: "inversion", level: "intermediate", hold: "30 sec–3 min",
    works: ["Shoulders and core", "Leg and back strength", "Body control"],
    steps: ["Lie on your back with a folded blanket under the shoulders.", "Lift the legs and hips, supporting the back with the hands.", "Bring the body towards vertical.", "Keep the weight on the shoulders and arms, never on the neck.", "Lower slowly, then rest; Fish Pose is a common counter-pose."],
    easier: "Legs up the wall (Viparita Karani).",
    caution: "Learn with a teacher. Skip it with neck problems, high blood pressure, glaucoma, or in pregnancy.",
  },
  {
    slug: "halasana", name: "Halasana", devanagari: "हलासन", english: "Plough Pose", category: "inversion", level: "intermediate", hold: "30 sec–2 min",
    works: ["Back and shoulder stretch", "Hamstrings", "Core control"],
    steps: ["From Shoulder Stand, lower the feet over the head.", "Rest the toes on the floor or a chair.", "Support the back with the hands or clasp them on the floor.", "Keep the neck still and breathe slowly.", "Roll down one vertebra at a time."],
    easier: "Rest the feet on a chair seat.",
    caution: "Never turn the head here. Skip it with neck problems, high blood pressure or in pregnancy.",
  },
  {
    slug: "sirsasana", name: "Sirsasana", devanagari: "शीर्षासन", english: "Headstand", category: "inversion", level: "advanced", hold: "Build from 10 sec",
    works: ["Shoulder and core strength", "Balance upside down", "Body control"],
    steps: ["Kneel, interlace the fingers and place the forearms down.", "Place the crown of the head down, cupped by the hands.", "Lift the hips and walk the feet in.", "Lift the legs slowly with control.", "Keep most of the weight in the forearms; come down slowly and rest in Child's Pose."],
    easier: "Dolphin Pose, or a supported headstand at a wall with a teacher.",
    caution: "Learn with a teacher. Skip it with neck problems, high blood pressure, glaucoma, heart disease, or in pregnancy.",
  },
  {
    slug: "pincha-mayurasana", name: "Pincha Mayurasana", devanagari: "पिञ्च मयूरासन", english: "Forearm Stand", category: "inversion", level: "advanced", hold: "Build from 10 sec",
    works: ["Shoulders and upper arms", "Core and back", "Balance"],
    steps: ["Place the forearms on the floor, shoulder-width apart.", "Walk the feet in from Dolphin Pose.", "Kick one leg up, then the other, at a wall.", "Keep the elbows in and the core firm.", "Lower slowly and rest in Child's Pose."],
    easier: "Dolphin Pose with one leg lifted.",
    caution: "Practise at a wall. Skip it with shoulder or elbow injuries, high blood pressure or glaucoma.",
  },
];

export const YOGA_POSE_SOURCES = [
  { label: "NCCIH (US National Institutes of Health): Yoga, Effectiveness and Safety", url: "https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety" },
  { label: "Ministry of AYUSH, Government of India: Common Yoga Protocol", url: "https://yoga.ayush.gov.in/" },
  { label: "Swain TA, McGwin G. Yoga-related injuries in the United States from 2001 to 2014. Orthop J Sports Med. 2016", url: "https://doi.org/10.1177/2325967116671703" },
];

export function getPose(slug: string): YogaPose | undefined {
  return YOGA_POSES.find((p) => p.slug === slug);
}
