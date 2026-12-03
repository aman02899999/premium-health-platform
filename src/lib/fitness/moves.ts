// Every move used by the follow-along workouts in routines.ts.
//
// `demo: true` means a looping two-frame demo exists at /demos/exercises/<id>.webp. The demos
// are made from the start and end photos in free-exercise-db (github.com/yuhonas/free-exercise-db,
// released into the public domain under the Unlicense). Each one was checked by eye: only moves
// whose photos show the same movement get a demo. The rest show form cues only.
//
// `guide` links to the full form guide on /exercises/<slug> when we have one.

import { poseMedia } from "@/health/data/yoga-pose-media";

export type Move = {
  name: string;
  /** One or two short form cues shown under the demo. */
  cue: string;
  demo?: true;
  guide?: string;
  /** A yoga pose: the player links to the yoga library instead of a demo. */
  yoga?: true;
  /** Slug of the matching pose on /health/yoga/poses; its photo or demo is shown when the move has none. */
  pose?: string;
};

export const MOVES = {
  // ── Cardio and warm-up ──────────────────────────────────────────────
  "jumping-jack": { name: "Jumping jacks", cue: "Land softly on the balls of your feet. Low-impact option: step one foot out at a time." },
  "high-knees": { name: "High knees", cue: "Drive knees to hip height, stay tall and pump the arms. Slow it to a march if you need to." },
  "high-knee-march": { name: "High-knee march", cue: "Lift each knee to hip height with control. Opposite arm swings forward." },
  march: { name: "March on the spot", cue: "Easy pace, stand tall, swing the arms. This is your warm-up and recovery move." },
  "butt-kick": { name: "Butt kicks", cue: "Jog on the spot and flick heels towards your glutes. Keep the knees pointing down." },
  "side-step": { name: "Side steps", cue: "Step wide to one side, bring the other foot in, repeat. Stay in a slight squat." },
  "fast-feet": { name: "Fast feet", cue: "Quick, small steps on the balls of your feet in a half squat." },
  "squat-jack": { name: "Squat jacks", cue: "Jump feet wide into a squat, jump them back in. Step it out for low impact." },
  skater: { name: "Skaters", cue: "Leap sideways onto one foot, sweep the other leg behind. Step instead of jump to go easier." },
  "standing-knee-drive": { name: "Standing knee drive", cue: "Reach arms up, then pull one knee up as the arms come down. Brace the stomach." },
  "step-touch": { name: "Step touch", cue: "Step side to side and tap the trailing foot in. Keep a steady rhythm." },
  "arm-circle": { name: "Arm circles", cue: "Arms out at shoulder height, small circles growing bigger. Switch direction halfway.", demo: true },
  "torso-twist": { name: "Torso twist", cue: "Feet planted, rotate from the waist with arms relaxed. Keep the hips facing forward." },
  "side-stretch": { name: "Standing side bend", cue: "Reach one arm overhead and lean gently to the side. Don't twist forward.", demo: true },
  "arm-raise": { name: "Overhead reach", cue: "Reach both arms up as you breathe in, lower as you breathe out." },
  "deep-breathing": { name: "Deep breathing", cue: "Breathe in through the nose for 4, out for 6. Let the heart rate settle." },
  "star-jump": { name: "Star jumps", cue: "Squat, then jump with arms and legs out wide. Land softly with bent knees." },

  // ── Lower body ──────────────────────────────────────────────────────
  squat: { name: "Squat", cue: "Feet shoulder-width, sit hips back and down, knees track over toes, chest up.", demo: true, guide: "goblet-squat" },
  "squat-hold": { name: "Squat hold", cue: "Hold the bottom of a squat with thighs near parallel and chest up." },
  "squat-pulse": { name: "Squat pulse", cue: "Stay low in a squat and pulse a few centimetres up and down." },
  "wide-squat": { name: "Wide squat", cue: "Feet wider than shoulders, toes turned out, knees push out over the toes." },
  "narrow-squat": { name: "Narrow squat", cue: "Feet close together, sit back slowly and keep the heels down." },
  "jump-squat": { name: "Jump squat", cue: "Squat, then jump up. Land softly and sink straight into the next squat.", demo: true },
  "chair-squat": { name: "Chair squat", cue: "Sit back until you lightly touch the chair, then stand. Don't flop down." },
  "wall-sit": { name: "Wall sit", cue: "Back flat on the wall, knees bent no lower than 90°, weight in the heels." },
  "deep-squat": { name: "Deep squat hold", cue: "Sink into a deep squat, heels down if you can, elbows gently push the knees out." },
  "cossack-squat": { name: "Cossack squat", cue: "Wide stance, shift into one bent knee while the other leg stays straight." },
  lunge: { name: "Forward lunge", cue: "Step forward, lower until both knees are about 90°, push back through the front heel.", demo: true, guide: "walking-lunge" },
  "reverse-lunge": { name: "Reverse lunge", cue: "Step back, lower the back knee towards the floor, front knee stays over the ankle." },
  "side-lunge": { name: "Side lunge", cue: "Step wide, sit into one hip with the other leg straight. Keep the chest up." },
  "curtsy-lunge": { name: "Curtsy lunge", cue: "Step one leg behind and across, lower with control, keep the front knee over the toes." },
  "single-leg-deadlift": { name: "Single-leg deadlift", cue: "Hinge forward on one leg, back flat, free leg reaches back. Hold a wall to start." },
  "side-leg-raise": { name: "Standing side leg raise", cue: "Hold a chair, lift the leg out to the side without leaning. Toes face forward.", demo: true },
  "side-lying-leg-raise": { name: "Side-lying leg raise", cue: "Lie on your side, lift the top leg slowly, keep the hips stacked." },
  "front-leg-raise": { name: "Standing front leg raise", cue: "Stand tall, lift a straight leg forward with control. Hold support if needed.", demo: true },
  "donkey-kick": { name: "Donkey kick", cue: "On all fours, press one bent leg up towards the ceiling. Don't arch the lower back.", demo: true },
  "glute-bridge": { name: "Glute bridge", cue: "Feet flat, push through the heels, lift hips until knees-hips-shoulders line up. Squeeze.", demo: true, guide: "hip-thrust" },
  "glute-bridge-hold": { name: "Glute bridge hold", cue: "Hold the top of a bridge. Squeeze the glutes, ribs down." },
  "glute-bridge-march": { name: "Bridge march", cue: "Hold a bridge and lift one foot at a time without the hips dropping." },
  "single-leg-bridge": { name: "Single-leg bridge", cue: "One foot down, other leg up. Push through the heel, keep the hips level.", demo: true },
  "frog-pump": { name: "Frog pumps", cue: "Soles of the feet together, knees out, short bridges squeezing the glutes." },
  "calf-raise": { name: "Calf raise", cue: "Rise onto the balls of your feet, pause, lower slowly. Hold a wall for balance." },
  "step-up": { name: "Step-up", cue: "Whole foot on a sturdy step, push through that heel to stand tall, step down slowly." },
  "step-up-knee": { name: "Step-up with knee raise", cue: "Step up, drive the other knee up at the top, step down with control.", demo: true },
  "bulgarian-split-squat": { name: "Bulgarian split squat", cue: "Back foot on a stool, lower straight down, front knee over the ankle." },
  "standing-leg-curl": { name: "Standing leg curl", cue: "Hold support, bend one knee to bring the heel towards your glute. Knees stay together." },
  "inner-thigh-squeeze": { name: "Inner-thigh squeeze", cue: "Squeeze a ball or folded pillow between the knees, hold 2 seconds, release." },
  "inner-thigh-lift": { name: "Standing inner-thigh lift", cue: "Hold support, sweep one leg across in front of the other. Slow and controlled." },
  "sumo-pulse": { name: "Sumo squat pulse", cue: "Stay low in a wide squat and pulse. Knees keep pushing out." },
  "side-step-squat": { name: "Side-step squat", cue: "Step to the side into a squat, stand and step the feet together." },

  // ── Upper body ──────────────────────────────────────────────────────
  "push-up": { name: "Push-up", cue: "Hands under shoulders, body in one line, lower chest to a fist's height off the floor.", demo: true, guide: "push-up" },
  "knee-push-up": { name: "Knee push-up", cue: "Same as a push-up with knees down. Keep a straight line from knees to head." },
  "incline-push-up": { name: "Incline or wall push-up", cue: "Hands on a wall, bench or step. The higher the hands, the easier it is.", demo: true },
  "plank-shoulder-tap": { name: "Plank shoulder tap", cue: "High plank, feet wide, tap the opposite shoulder without rocking the hips." },
  "chair-dip": { name: "Chair dip", cue: "Hands on a sturdy chair, elbows point back, lower until upper arms are level. Shoulders down.", demo: true, guide: "bench-dip" },
  "arm-stretch": { name: "Cross-body arm stretch", cue: "Pull one arm across the chest, hold, then switch. Shoulders relaxed." },
  "bottle-squeeze-press": { name: "Squeeze press", cue: "Press a bottle or dumbbell between both palms at chest height, push forward and back." },
  "reverse-fly": { name: "Bent-over reverse fly", cue: "Hinge forward, flat back, open the arms out to the sides squeezing the shoulder blades." },

  // ── Core ────────────────────────────────────────────────────────────
  plank: { name: "Plank", cue: "Elbows under shoulders, squeeze glutes and stomach, straight line head to heels. Breathe.", demo: true, guide: "plank" },
  "knee-plank": { name: "Knee plank", cue: "Forearm plank with knees down. Keep the hips in line with the shoulders." },
  "side-plank": { name: "Side plank", cue: "Elbow under the shoulder, lift the hips into a straight line. Drop the bottom knee to go easier.", demo: true },
  "reverse-plank": { name: "Reverse plank", cue: "Sit, hands behind you, lift the hips until the body is straight. Don't let the head drop." },
  "plank-knee-tuck": { name: "Plank knee tuck", cue: "High plank, bring one knee towards the chest, return, switch. Hips stay low." },
  "spider-plank": { name: "Spider plank", cue: "In a plank, bring one knee out towards the same elbow, return, switch.", demo: true },
  "mountain-climber": { name: "Mountain climber", cue: "High plank, drive knees towards the chest one at a time. Keep the hips level.", demo: true },
  "bird-dog": { name: "Bird dog", cue: "On all fours, reach the opposite arm and leg long. Keep the back flat like a table." },
  "dead-bug": { name: "Dead bug", cue: "Lower back pressed down, lower the opposite arm and leg slowly, return, switch.", demo: true, guide: "dead-bug" },
  superman: { name: "Superman", cue: "Lie face down, lift arms, chest and legs a little. Look at the floor, squeeze the glutes.", demo: true },
  "hollow-hold": { name: "Hollow hold", cue: "Lower back pressed down, lift shoulders and legs. Bend the knees to make it easier." },
  crunch: { name: "Crunch", cue: "Knees bent, lift the shoulders off the floor using the stomach. Don't pull on the neck.", demo: true },
  "bicycle-crunch": { name: "Bicycle crunch", cue: "Bring the elbow towards the opposite knee while the other leg extends. Slow beats fast.", demo: true },
  "reverse-crunch": { name: "Reverse crunch", cue: "Knees bent, curl the hips off the floor towards the chest, lower slowly.", demo: true },
  "leg-raise": { name: "Lying leg raise", cue: "Lower back pressed down, lower straight legs only as far as you can keep it flat." },
  "flutter-kick": { name: "Flutter kicks", cue: "Legs low and straight, small fast kicks. Hands under the hips if the back lifts." },
  "scissor-kick": { name: "Scissor kicks", cue: "Legs straight and low, cross them over and under each other.", demo: true },
  "heel-touch": { name: "Heel touches", cue: "Shoulders lifted, reach side to side to touch each heel.", demo: true },
  "russian-twist": { name: "Russian twist", cue: "Lean back with a straight spine, rotate the chest side to side. Feet down to go easier.", demo: true },
  "toe-touch": { name: "Toe touch crunch", cue: "Legs straight up, reach the hands towards the toes by lifting the shoulders.", demo: true },
  "knee-tuck": { name: "Seated knee tuck", cue: "Lean back on the hands, pull the knees in, extend the legs out. Don't let the feet touch down.", demo: true },
  "v-up": { name: "V-up", cue: "Lift legs and chest together to reach the toes. Advanced: tuck the knees to start." },
  "side-bend": { name: "Standing side bend", cue: "Hand on hip, slide the other hand down the side of your leg, come back up tall." },
  "standing-crunch": { name: "Standing knee-to-elbow", cue: "Hands by your head, bring one knee up to meet the opposite elbow. Stay tall." },
  "hanging-leg-raise": { name: "Hanging leg raise", cue: "Hang from a bar, raise the knees or legs without swinging. Lower slowly.", demo: true, guide: "hanging-knee-raise" },
  "ab-rollout": { name: "Ab wheel rollout", cue: "From the knees, roll out only as far as you can keep the back flat. Pull back with the stomach.", demo: true },

  // ── Balance and mobility ────────────────────────────────────────────
  "single-leg-balance": { name: "Single-leg balance", cue: "Stand on one foot, soft knee, eyes on a fixed point. Hold a wall nearby." },
  "heel-to-toe-balance": { name: "Heel-to-toe stand", cue: "One foot directly in front of the other, arms out. Hold, then switch feet." },
  "single-leg-reach": { name: "Single-leg side reach", cue: "Balance on one leg and reach the other leg out to the side and back." },
  "standing-leg-circle": { name: "Standing leg circles", cue: "Hold support, draw slow circles with a lifted knee. Switch direction." },
  "cat-cow": { name: "Cat-cow", cue: "On all fours, round the back as you breathe out, gently arch as you breathe in.", demo: true },
  "childs-pose": { name: "Child's pose", cue: "Knees apart, hips to heels, arms long, forehead down. Breathe into the back.", demo: true },
  "knee-to-chest": { name: "Knee-to-chest stretch", cue: "Lying down, hug one knee to the chest. Keep the other leg relaxed.", demo: true },
  "lower-back-rotation": { name: "Lying knee rotation", cue: "Lie with knees bent, let them fall slowly to one side, then the other. Shoulders stay down." },
  "seated-forward-bend": { name: "Seated forward bend", cue: "Sit tall with legs long, hinge from the hips towards the feet. Bend the knees if tight.", demo: true },
  "hip-circle": { name: "Hip circles", cue: "Hands on hips or hold support, make slow, big circles. Switch direction halfway.", demo: true },
  "ninety-ninety": { name: "90/90 hip switch", cue: "Sit with both knees bent at 90°, rotate both knees to the other side." },
  "hip-flexor-stretch": { name: "Kneeling hip-flexor stretch", cue: "Kneel in a lunge, squeeze the back glute and shift forward gently.", demo: true },
  "worlds-greatest-stretch": { name: "World's greatest stretch", cue: "Lunge, hand down inside the front foot, rotate and reach the other arm up.", demo: true },
  "kneeling-hip-hinge": { name: "Kneeling hip hinge", cue: "Kneel tall, sit the hips back towards the heels with a flat back, then drive forward." },
  "leg-swing": { name: "Leg swings", cue: "Hold a wall, swing one leg forward and back, letting the range grow." },
  "standing-hip-opener": { name: "Standing hip opener", cue: "Lift one knee and open it out to the side, then lower. Stay tall." },
  "seated-twist": { name: "Seated twist", cue: "Sit tall, cross one foot over, twist towards the bent knee. Lengthen as you breathe in." },
  inchworm: { name: "Inchworm", cue: "Fold forward, walk the hands out to a plank, walk them back and stand.", demo: true },
  "calf-stretch": { name: "Calf stretch", cue: "Hands on a wall, back leg straight, heel down. Lean in until you feel the calf.", demo: true },
  "ankle-circle": { name: "Ankle circles", cue: "Lift one foot and draw slow circles with the toes. Switch direction.", demo: true },
  "toe-raise": { name: "Toe raise", cue: "Sitting or standing, lift the toes and front of the foot, heels stay down." },
  "ankle-in-out": { name: "Ankle in and out", cue: "Turn the sole of the foot in, then out, slowly. Only the ankle moves." },
  "ankle-rock": { name: "Knee-to-wall ankle rock", cue: "In a half-kneel, push the front knee forward over the toes, heel stays down." },
  "heel-drop": { name: "Heel drop on a step", cue: "Balls of the feet on a step, lower the heels slowly below the step, rise back up." },
  "straight-leg-raise": { name: "Straight-leg raise", cue: "Lying down, one knee bent. Tighten the thigh of the straight leg and lift it to the other knee's height." },
  "short-arc-quad": { name: "Short-arc quad", cue: "Rolled towel under the knee, straighten the leg fully, hold 2 seconds, lower." },
  "terminal-knee-ext": { name: "Band knee straightening", cue: "Band behind the knee, step back, straighten the knee fully against the band." },
  "heel-slide": { name: "Heel slide", cue: "Lying down, slide one heel towards the glutes, then slide it back out." },

  // ── Dumbbell (or water bottle) ─────────────────────────────────────
  "db-squat": { name: "Dumbbell squat", cue: "Dumbbells at your sides or shoulders, sit back and down, drive up through the heels.", demo: true, guide: "goblet-squat" },
  "goblet-squat": { name: "Goblet squat", cue: "Hold one weight at the chest, elbows inside the knees at the bottom.", demo: true, guide: "goblet-squat" },
  "sumo-squat": { name: "Sumo squat", cue: "Wide stance, toes out, hold a weight between the legs, sit straight down.", demo: true },
  "sumo-squat-press": { name: "Sumo squat to press", cue: "Weights at the shoulders, wide squat, press overhead as you stand." },
  "squat-to-press": { name: "Squat to press", cue: "Weights at the shoulders, squat, then press overhead as you stand up." },
  "db-row": { name: "Bent-over row", cue: "Hinge forward with a flat back, pull the weights to your ribs, elbows close.", demo: true, guide: "one-arm-dumbbell-row" },
  "db-press": { name: "Shoulder press", cue: "Weights at the shoulders, press overhead without arching the lower back.", demo: true, guide: "dumbbell-shoulder-press" },
  "db-rdl": { name: "Romanian deadlift", cue: "Soft knees, push the hips back, weights slide down the thighs, back flat.", demo: true, guide: "dumbbell-romanian-deadlift" },
  "db-floor-press": { name: "Floor chest press", cue: "Lie down, press the weights up over the chest, lower until the elbows touch the floor.", demo: true, guide: "dumbbell-bench-press" },
  "db-curl": { name: "Biceps curl", cue: "Elbows pinned to your sides, curl up, lower slowly. No swinging.", demo: true, guide: "hammer-curl" },
  "hammer-curl": { name: "Hammer curl", cue: "Palms face each other, elbows by your sides, curl and lower slowly.", demo: true, guide: "hammer-curl" },
  "db-overhead-ext": { name: "Overhead triceps extension", cue: "Hold a weight overhead, bend the elbows to lower it behind the head, straighten.", demo: true },
  "db-kickback": { name: "Triceps kickback", cue: "Hinge forward, upper arm still, straighten the elbow back.", demo: true },
  "lateral-raise": { name: "Lateral raise", cue: "Slight bend in the elbows, raise to shoulder height, lower slowly.", demo: true, guide: "lateral-raise" },
  "db-reverse-lunge": { name: "Dumbbell reverse lunge", cue: "Weights at your sides, step back and lower, push through the front heel.", demo: true },
  "db-step-up": { name: "Dumbbell step-up", cue: "Weights at your sides, step up onto a sturdy box, stand tall, step down slowly.", demo: true },
  "db-calf-raise": { name: "Dumbbell calf raise", cue: "Weights at your sides, rise onto the toes, pause, lower slowly.", demo: true, guide: "standing-calf-raise" },
  "db-hip-thrust": { name: "Dumbbell hip thrust", cue: "Upper back on a bench, weight on the hips, drive the hips up and squeeze.", guide: "hip-thrust" },
  "db-kickback-leg": { name: "Standing glute kickback", cue: "Hold support, kick one straight leg back without arching the back." },

  // ── Gym ─────────────────────────────────────────────────────────────
  "barbell-squat": { name: "Barbell back squat", cue: "Bar on the upper back, brace, sit down between the hips, drive up.", demo: true, guide: "barbell-back-squat" },
  "barbell-deadlift": { name: "Deadlift", cue: "Bar over mid-foot, flat back, push the floor away, lock out with the glutes.", demo: true, guide: "deadlift" },
  "bench-press": { name: "Bench press", cue: "Shoulder blades squeezed, lower the bar to the mid-chest, press up.", demo: true, guide: "barbell-bench-press" },
  "overhead-press": { name: "Overhead press", cue: "Brace the stomach and glutes, press the bar straight up past the face.", demo: true, guide: "overhead-press" },
  "barbell-row": { name: "Barbell row", cue: "Hinge to about 45°, pull the bar to the lower ribs, don't jerk.", demo: true, guide: "barbell-row" },
  "pull-up": { name: "Pull-up", cue: "Hang, pull the chest towards the bar, lower all the way. Use a band to assist.", demo: true, guide: "pull-up" },
  "chin-up": { name: "Chin-up", cue: "Palms facing you, pull the chin over the bar, lower slowly.", demo: true },
  "db-lunge": { name: "Dumbbell lunge", cue: "Weights at your sides, step forward, lower, push back.", demo: true, guide: "walking-lunge" },
  "barbell-curl": { name: "Barbell curl", cue: "Elbows at your sides, curl the bar up, lower slowly. No leaning back.", demo: true, guide: "barbell-curl" },
  "preacher-curl": { name: "Preacher curl", cue: "Upper arms flat on the pad, curl up, lower almost to straight.", demo: true },
  "incline-curl": { name: "Incline dumbbell curl", cue: "Lie back on an incline bench, arms hanging, curl without moving the elbows.", demo: true },
  "concentration-curl": { name: "Concentration curl", cue: "Elbow against the inner thigh, curl slowly, squeeze at the top.", demo: true },
  "cable-curl": { name: "Cable curl", cue: "Elbows still at your sides, curl the handle up, control it down.", demo: true },

  // ── Yoga poses (shown with a link to the yoga library) ──────────────
  "downward-dog": { name: "Downward dog", cue: "Hips up and back, long spine, heels reach towards the floor. Bend the knees if needed.", yoga: true, pose: "adho-mukha-svanasana" },
  cobra: { name: "Cobra", cue: "Lie face down, press the hands lightly, lift the chest using the back. Elbows soft.", yoga: true, pose: "bhujangasana" },
  "pigeon-pose": { name: "Pigeon pose", cue: "Front shin across the mat, back leg long, square the hips. Use a cushion under the hip.", yoga: true },
  "butterfly-pose": { name: "Butterfly pose", cue: "Soles together, sit tall, let the knees drop gently. Don't press them down.", yoga: true, pose: "baddha-konasana" },
  "bridge-pose": { name: "Bridge pose", cue: "Feet hip-width, lift the hips and roll the shoulders under. Neck stays still.", yoga: true, pose: "setu-bandha-sarvangasana" },
  "triangle-pose": { name: "Triangle pose", cue: "Legs wide, reach forward then down to the shin, top arm up. Long sides of the body.", yoga: true, pose: "trikonasana" },
  "warrior-2": { name: "Warrior II", cue: "Front knee over the ankle, back leg straight, arms long, gaze over the front hand.", yoga: true, pose: "virabhadrasana-2" },
  "seated-side-stretch": { name: "Seated side stretch", cue: "Sit cross-legged, reach one arm over the head and lean. Both sit bones stay down.", yoga: true },
  "half-moon": { name: "Half moon", cue: "Balance on one leg and one hand (use a block), lift the back leg level, open the chest.", yoga: true, pose: "ardha-chandrasana" },
  "low-lunge": { name: "Low lunge", cue: "Back knee down, front knee over the ankle, lift the arms and sink the hips gently.", yoga: true, pose: "anjaneyasana" },
  "standing-forward-fold": { name: "Standing forward fold", cue: "Hinge from the hips, knees soft, let the head hang. Roll up slowly.", yoga: true, pose: "uttanasana" },
  "seated-hamstring": { name: "Seated one-leg stretch", cue: "One leg long, other foot to the inner thigh, fold over the long leg.", yoga: true, pose: "janu-sirsasana" },
  "skandasana": { name: "Side lunge pose", cue: "Wide legs, sit into one knee, other leg straight with toes up. Hands at the chest.", yoga: true },
  malasana: { name: "Garland squat (Malasana)", cue: "Feet wide, sink low, palms together, elbows gently press the knees open.", yoga: true, pose: "malasana" },
  "bow-pose": { name: "Bow pose", cue: "Lie face down, hold the ankles, lift the chest and thighs. Skip with back pain.", yoga: true, pose: "dhanurasana" },
  "crow-pose": { name: "Crow pose", cue: "Hands down, knees on the backs of the arms, lean forward until the feet lift. Cushion in front.", yoga: true, pose: "bakasana" },
  "plow-pose": { name: "Plow pose", cue: "From lying, lift the legs over the head towards the floor. Advanced: learn with a teacher.", yoga: true, pose: "halasana" },
  "boat-pose": { name: "Boat pose", cue: "Balance on the sit bones, lift the shins, chest tall. Hold the backs of the thighs to start.", yoga: true, pose: "navasana" },
  "tree-pose": { name: "Tree pose", cue: "Foot on the inner calf or thigh (never the knee), palms together, eyes on one point.", yoga: true, pose: "vrikshasana" },
} satisfies Record<string, Move>;

export type MoveId = keyof typeof MOVES;

/**
 * Moves with a Royal Fitness Club illustration (owner-supplied branded cards, cropped to the
 * picture, caption removed) at /demos/rfc/<id>.webp. These win over the generic demos.
 */
export const RFC_ILLUSTRATED: ReadonlySet<MoveId> = new Set<MoveId>([
  "ankle-rock",
  "arm-circle",
  "barbell-row",
  "bicycle-crunch",
  "bottle-squeeze-press",
  "calf-raise",
  "calf-stretch",
  "concentration-curl",
  "db-curl",
  "db-floor-press",
  "db-hip-thrust",
  "db-kickback",
  "db-kickback-leg",
  "db-press",
  "db-rdl",
  "db-row",
  "db-squat",
  "deep-squat",
  "flutter-kick",
  "front-leg-raise",
  "glute-bridge",
  "glute-bridge-march",
  "goblet-squat",
  "hammer-curl",
  "hanging-leg-raise",
  "heel-drop",
  "heel-to-toe-balance",
  "heel-touch",
  "high-knee-march",
  "hollow-hold",
  "incline-curl",
  "knee-push-up",
  "knee-tuck",
  "lateral-raise",
  "leg-raise",
  "narrow-squat",
  "plank",
  "plank-knee-tuck",
  "side-leg-raise",
  "sumo-squat",
]);

/** Picture for a move: our own illustration, else its looping demo, else the photo or demo of its yoga pose. */
export function moveImage(id: MoveId): { src: string; alt: string; illustration?: true } | null {
  const m: Move = MOVES[id];
  if (RFC_ILLUSTRATED.has(id)) return { src: `/demos/rfc/${id}.webp`, alt: `${m.name}: illustration of the correct position`, illustration: true };
  const demo = moveDemoSrc(id);
  if (demo) return { src: demo, alt: `${m.name}: start and end position, looping` };
  const pose = poseMedia(m.pose);
  return pose ? { src: pose.src, alt: pose.alt } : null;
}

/** Yoga library link for a yoga move: its pose page when we have one, otherwise the library. */
export const poseHref = (m: Move) => (m.pose ? `/health/yoga/poses/${m.pose}` : "/health/yoga/poses");

export const moveDemoSrc = (id: MoveId) => ("demo" in MOVES[id] && MOVES[id].demo ? `/demos/exercises/${id}.webp` : null);
