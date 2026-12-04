// Pictures for the yoga pose library (/health/yoga/poses) and the yoga moves in /workouts.
//
// Two kinds:
//  - "photo": a Creative Commons photo found through Openverse (openverse.org). Every photo was
//    checked by eye against the pose; wrong or unsuitable matches were dropped, so many poses
//    have no photo yet. CC BY / CC BY-SA need the credit and licence link we show under each one.
//  - "demo": a looping two-frame demo built from free-exercise-db photos
//    (github.com/yuhonas/free-exercise-db, public domain under the Unlicense). Some show a
//    close stretch rather than the exact asana; `note` says so on the page.
//
//  - "illustration": a Royal Fitness Club pose illustration (/public/yoga/rfc). Shown first when
//    a pose has one, and always labelled "AI illustration": the pictures are AI-generated, not photos of real people or members.
//
// Files live in /public/yoga/poses, /public/yoga/rfc and /public/demos/{exercises,yoga}. A test checks every
// file exists.

export type PoseMedia =
  | {
      kind: "photo";
      src: string;
      alt: string;
      creator: string;
      license: "CC BY 2.0" | "CC BY-SA 2.0" | "CC BY 4.0";
      licenseUrl: string;
      sourceUrl: string;
      note?: string;
    }
  | { kind: "demo"; src: string; alt: string; note?: string }
  | { kind: "illustration"; src: string; alt: string; note?: string };

const BY2 = { license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" } as const;
const BYSA2 = { license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" } as const;
const BY4 = { license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" } as const;

function photo(slug: string, alt: string, creator: string, lic: typeof BY2 | typeof BYSA2 | typeof BY4, sourceUrl: string, note?: string): PoseMedia {
  return { kind: "photo", src: `/yoga/poses/${slug}.webp`, alt, creator, ...lic, sourceUrl, note };
}

export const ILLUSTRATION_CREDIT = "AI-generated illustration: Royal Fitness Club";

/** Poses with our own illustration, and what each one shows. */
const RFC_POSE_ALT: Record<string, string> = {
  "adho-mukha-svanasana": "Downward Facing Dog, hips high and heels reaching down",
  anjaneyasana: "Low lunge with the back knee down and arms raised",
  "ardha-matsyendrasana": "Seated half spinal twist",
  "baddha-konasana": "Bound Angle Pose, soles of the feet together",
  bakasana: "Crow Pose, knees resting on the upper arms",
  balasana: "Child's Pose, sitting back on the heels with arms forward",
  bhujangasana: "Cobra Pose, chest lifted with hands under the shoulders",
  dhanurasana: "Bow Pose, holding the ankles and lifting the chest",
  halasana: "Plough Pose, toes on the floor behind the head",
  malasana: "Garland Pose, a deep squat with palms together",
  "marjaryasana-bitilasana": "Cat-cow on hands and knees",
  navasana: "Boat Pose, balancing on the hips with legs raised",
  paschimottanasana: "Seated forward fold over straight legs",
  pawanmuktasana: "Lying on the back hugging the knees to the chest",
  phalakasana: "High plank, a straight line from head to heels",
  purvottanasana: "Upward Plank, hips lifted with hands behind",
  savasana: "Corpse Pose, lying flat and relaxed",
  "setu-bandha-sarvangasana": "Bridge Pose, hips lifted from the floor",
  trikonasana: "Triangle Pose, one arm up and one down by the front foot",
  uttanasana: "Standing forward fold",
  vasisthasana: "Side plank on one straight arm",
  "virabhadrasana-2": "Warrior II, arms out over a bent front knee",
  vrikshasana: "Tree Pose, one foot on the inner standing leg",
};

export const RFC_POSE_ILLUSTRATIONS: Readonly<Record<string, PoseMedia>> = Object.fromEntries(
  Object.entries(RFC_POSE_ALT).map(([slug, what]) => [slug, { kind: "illustration", src: `/yoga/rfc/${slug}.webp`, alt: `AI illustration: ${what}` }]),
);

export const DEMO_CREDIT = "Demo: free-exercise-db, public domain (Unlicense)";

export const POSE_MEDIA: Record<string, PoseMedia> = {
  "adho-mukha-svanasana": photo("adho-mukha-svanasana", "Man in Downward Facing Dog on a yoga mat", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/6897048329"),
  "ardha-matsyendrasana": photo("ardha-matsyendrasana", "Woman in a seated spinal twist on grass", "GonzalezNovo", BYSA2, "https://www.flickr.com/photos/35407568@N06/4794684908"),
  "baddha-konasana": photo("baddha-konasana", "Man sitting in Bound Angle Pose, soles together", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/14362469733"),
  bakasana: photo("bakasana", "Man balancing in Crow Pose by a lake", "WeTravel.com", BY2, "https://www.flickr.com/photos/144059626@N08/35938631316"),
  halasana: photo("halasana", "Man in Plough Pose, toes on the floor behind the head", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/14155793547"),
  karnapidasana: photo("karnapidasana", "Man in Ear Pressure Pose, knees beside the ears", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/9177947075"),
  matsyasana: photo("matsyasana", "Man in Fish Pose with legs crossed in lotus", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/6897045135", "Shown with the legs in lotus, an advanced variation. Beginners keep the legs straight."),
  navasana: photo("navasana", "Woman balancing in Boat Pose on a mat outdoors", "Tatiana12", BY2, "https://www.flickr.com/photos/98826299@N00/36692016544"),
  padmasana: photo("padmasana", "Man seated in lotus with the arms bound behind the back", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/7475048736", "Shown in the bound variation (hands holding the feet behind the back). Basic lotus rests the hands on the knees."),
  paschimottanasana: photo("paschimottanasana", "Woman folding forward over her legs on a mat", "homegets.com", BY2, "https://www.flickr.com/photos/141436406@N04/49773570623"),
  "pincha-mayurasana": photo("pincha-mayurasana", "Woman in Forearm Stand in a studio", "a4gpa", BYSA2, "https://www.flickr.com/photos/94833286@N00/2681445482"),
  "prasarita-padottanasana": photo("prasarita-padottanasana", "Man in a wide-legged standing forward fold", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/16383984312"),
  sirsasana: photo("sirsasana", "Woman in a supported headstand on a mat", "Wellcome Collection", BY4, "https://wellcomecollection.org/works/pacqnvvb"),
  ustrasana: photo("ustrasana", "Woman in Camel Pose on a hilltop", "WeTravel.com", BY2, "https://www.flickr.com/photos/144059626@N08/35938629916"),
  uttanasana: photo("uttanasana", "Man in a standing forward fold holding his ankles", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/6248138047"),
  "virabhadrasana-2": photo("virabhadrasana-2", "Person in Warrior II on a mountain top", "a4gpa", BYSA2, "https://www.flickr.com/photos/94833286@N00/2846216148"),
  "virabhadrasana-3": photo("virabhadrasana-3", "Woman balancing in Warrior III, body level with the floor", "Rosmarie Voegtli", BY2, "https://www.flickr.com/photos/94212497@N00/7662328952"),
  // Added 3 Dec 2026 after a second Openverse search; each checked by eye.
  chakrasana: photo("chakrasana", "Man lifting into a backbend with hands and feet on the floor", "fancyjesus", BY2, "https://www.flickr.com/photos/24500479@N05/3739771357", "Shows the step just before full wheel, with the head resting on the floor."),
  natarajasana: photo("natarajasana", "Woman in Dancer Pose holding her raised foot behind her", "micronova", BY2, "https://www.flickr.com/photos/7880512@N06/6247879228"),
  trikonasana: photo("trikonasana", "Man in Triangle Pose, one arm reaching up, the other down by the front foot", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/6039529961"),
  tittibhasana: photo("tittibhasana", "Man balancing on his hands with legs lifted forward over his arms", "fancyjesus", BY2, "https://www.flickr.com/photos/24500479@N05/3740567860", "Knees still a little bent: an easier stage of the pose."),
  "utthita-parsvakonasana": photo("utthita-parsvakonasana", "Man in a deep side lunge with the top arm wrapped behind his back", "Nicholas_T", BY2, "https://www.flickr.com/photos/14922165@N00/6939110804", "Shows the bound variation. In the basic pose the lower forearm rests on the front thigh and the top arm reaches overhead."),
  "urdhva-mukha-svanasana": photo("urdhva-mukha-svanasana", "Two women in Upward Facing Dog in a yoga class", "NewsHour", BY2, "https://www.flickr.com/photos/18844114@N02/7895502530"),
  "virabhadrasana-1": photo("virabhadrasana-1", "A yoga class in Warrior I, arms raised over a bent front knee", "WeTravel.com", BY2, "https://www.flickr.com/photos/144059626@N08/35938624036"),
  vrikshasana: photo("vrikshasana", "Woman in Tree Pose by a lake at sunset", "ccnull.de Bilddatenbank", BY2, "https://www.flickr.com/photos/115225894@N07/54596748051"),
  dhanurasana: photo("dhanurasana", "Woman in Bow Pose on rocks by the sea", "BozDoz", BY2, "https://www.flickr.com/photos/39694101@N03/6191964421"),

  "marjaryasana-bitilasana": { kind: "demo", src: "/demos/exercises/cat-cow.webp", alt: "Cat-cow: rounding and arching the back on hands and knees" },
  balasana: { kind: "demo", src: "/demos/exercises/childs-pose.webp", alt: "Child's Pose: sitting back on the heels with arms forward" },
  phalakasana: { kind: "demo", src: "/demos/exercises/plank.webp", alt: "Plank held on the forearms", note: "The demo shows the forearm plank, the easier version." },
  vasisthasana: { kind: "demo", src: "/demos/exercises/side-plank.webp", alt: "Side plank on one forearm", note: "The demo shows the forearm side plank, the easier version." },
  pawanmuktasana: { kind: "demo", src: "/demos/exercises/knee-to-chest.webp", alt: "Lying down and hugging one knee to the chest", note: "The demo shows the one-leg version. Hug both knees for the full pose." },
  "janu-sirsasana": { kind: "demo", src: "/demos/exercises/seated-forward-bend.webp", alt: "Seated, one leg long, reaching towards the foot" },
  anjaneyasana: { kind: "demo", src: "/demos/exercises/hip-flexor-stretch.webp", alt: "Kneeling lunge stretching the front of the hip", note: "The demo shows the low lunge with hands down. Lift the arms for the full pose." },
  bhujangasana: { kind: "demo", src: "/demos/yoga/bhujangasana.webp", alt: "Lying face down and lifting the chest with the hands under the shoulders" },
  "supta-padangusthasana": { kind: "demo", src: "/demos/yoga/supta-padangusthasana.webp", alt: "Lying on the back, lifting one straight leg with the hands", note: "A strap around the foot makes this easier." },
  "upavistha-konasana": { kind: "demo", src: "/demos/yoga/upavistha-konasana.webp", alt: "Seated with legs wide, reaching forward" },
  "setu-bandha-sarvangasana": { kind: "demo", src: "/demos/yoga/setu-bandha-sarvangasana.webp", alt: "Lying on the back and lifting the hips into a bridge" },
};

export function poseMedia(slug: string | undefined): PoseMedia | null {
  return slug ? (RFC_POSE_ILLUSTRATIONS[slug] ?? POSE_MEDIA[slug] ?? null) : null;
}
