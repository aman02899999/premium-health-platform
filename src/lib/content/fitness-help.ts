// Edited from AWS Bedrock Nova Lite drafts. Fixed navigation; no runtime AI or personal data collection.
export const LANGUAGES=["en","hi","hinglish"] as const;
export type GuideLanguage=typeof LANGUAGES[number];
export const FITNESS_HELP=[
  {
    "id": "trial",
    "href": "/#trial",
    "en": {
      "q": "How do I visit the gym?",
      "a": "Request a trial session and meet the team before deciding on a membership."
    },
    "hi": {
      "q": "मैं जिम देखने कैसे आ सकता हूँ?",
      "a": "ट्रायल सेशन का अनुरोध करें और सदस्यता लेने से पहले हमारी टीम से मिलें।"
    },
    "hinglish": {
      "q": "Gym visit kaise book karun?",
      "a": "Trial session ke liye request karein aur membership lene se pehle team se milein."
    }
  },
  {
    "id": "membership",
    "href": "/membership",
    "en": {
      "q": "Which membership should I choose?",
      "a": "Compare current membership plans and choose a duration that fits your schedule and budget."
    },
    "hi": {
      "q": "कौन-सी सदस्यता चुनूँ?",
      "a": "मौजूदा सदस्यता योजनाओं की तुलना करें और अपने समय व बजट के अनुसार चुनें।"
    },
    "hinglish": {
      "q": "Kaunsi membership loon?",
      "a": "Current membership plans compare karein aur apne time aur budget ke hisaab se chunein."
    }
  },
  {
    "id": "workout",
    "href": "/workout-planner",
    "en": {
      "q": "How should I start training?",
      "a": "Start gradually, choose manageable movements and ask a trainer to help with technique."
    },
    "hi": {
      "q": "वर्कआउट कैसे शुरू करूँ?",
      "a": "धीरे-धीरे शुरुआत करें, आसान व्यायाम चुनें और सही तकनीक के लिए ट्रेनर की मदद लें।"
    },
    "hinglish": {
      "q": "Workout kaise shuru karun?",
      "a": "Dheere shuru karein, manageable exercises chunein aur technique ke liye trainer ki help lein."
    }
  },
  {
    "id": "nutrition",
    "href": "/diet-plans",
    "en": {
      "q": "What should I focus on for nutrition?",
      "a": "Choose varied, balanced meals that fit your routine and food preferences. Explore our diet guidance for more information."
    },
    "hi": {
      "q": "खान-पान में किस बात पर ध्यान दूँ?",
      "a": "अपनी दिनचर्या और पसंद के अनुसार विविध और संतुलित भोजन चुनें। अधिक जानकारी के लिए डाइट गाइड देखें।"
    },
    "hinglish": {
      "q": "Diet mein kis baat ka dhyan rakhoon?",
      "a": "Apne routine aur food preferences ke hisaab se balanced meals chunein. Aur jaankari ke liye diet guide dekhein."
    }
  },
  {
    "id": "recovery",
    "href": "/workout-planner",
    "en": {
      "q": "Why does recovery matter?",
      "a": "Allow time for rest between demanding sessions and aim for a consistent sleep routine."
    },
    "hi": {
      "q": "रिकवरी क्यों ज़रूरी है?",
      "a": "कठिन ट्रेनिंग सेशन के बीच आराम का समय रखें और नियमित नींद की आदत बनाएँ।"
    },
    "hinglish": {
      "q": "Recovery kyun zaroori hai?",
      "a": "Hard training sessions ke beech rest ka time rakhein aur regular sleep routine banayein."
    }
  },
  {
    "id": "coach",
    "href": "/#trial",
    "en": {
      "q": "Can I speak to a coach?",
      "a": "Request a visit to discuss your fitness goals with the team. For injuries, symptoms or medical conditions, seek appropriate healthcare guidance."
    },
    "hi": {
      "q": "क्या मैं कोच से बात कर सकता हूँ?",
      "a": "अपने फिटनेस लक्ष्यों पर टीम से बात करने के लिए विज़िट का अनुरोध करें। चोट, लक्षण या बीमारी के लिए स्वास्थ्य विशेषज्ञ से सलाह लें।"
    },
    "hinglish": {
      "q": "Coach se baat kar sakta hoon?",
      "a": "Fitness goals discuss karne ke liye visit request karein. Injury, symptoms ya medical condition ke liye healthcare professional se salah lein."
    }
  }
] as const;
