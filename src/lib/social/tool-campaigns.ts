// Edited Amazon Nova Lite drafts. Draft-only; never consumed by a publishing worker.
export const TOOL_CAMPAIGNS=[
 {id:"fitness-start",path:"/#fitness-start",hook:"Find your fitness starting point",en:"New to training or starting again? Explore the fitness journey finder and choose a starting guide to discuss with your coach.",hi:"जिम की शुरुआत कर रहे हैं या फिर से लौट रहे हैं? फिटनेस गाइड देखें और अपने ट्रेनर से चर्चा करें।",hinglish:"Gym start kar rahe ho ya break ke baad laut rahe ho? Fitness journey finder dekho aur coach se discuss karo."},
 {id:"fitness-help",path:"/#fitness-help",hook:"Your fitness questions, answered",en:"Explore prepared answers about trials, memberships, training and nutrition in English, Hindi or Hinglish.",hi:"ट्रायल, सदस्यता, वर्कआउट और खान-पान की सामान्य जानकारी अंग्रेज़ी, हिंदी या हिंग्लिश में देखें।",hinglish:"Trial, membership, workout aur diet ke common questions ke answers apni language mein dekho."},
 {id:"workout-planner",path:"/workout-planner",hook:"Plan before you train",en:"Explore the workout planner and session preparation checklist before your next gym visit.",hi:"अगले जिम सेशन से पहले वर्कआउट प्लानर और तैयारी की चेकलिस्ट देखें।",hinglish:"Next gym session se pehle workout planner aur preparation checklist dekho."},
 {id:"nutrition",path:"/nutrition",hook:"Explore your everyday Indian meals",en:"Try the Indian meal builder, adjust servings and explore estimated nutrition from our food database.",hi:"इंडियन मील बिल्डर में खाने की मात्रा बदलकर पोषण के अनुमान देखें।",hinglish:"Indian meal builder mein servings adjust karo aur nutrition estimates dekho."},
 {id:"progress",path:"/progress",hook:"Review your progress over time",en:"Explore your recorded measurements over different date ranges. Progress is personal; the scale is only one part of the picture.",hi:"अलग-अलग समय अवधि में अपने दर्ज किए गए माप देखें। प्रगति केवल वजन से तय नहीं होती।",hinglish:"Apne recorded measurements alag date ranges mein dekho. Progress sirf weight se decide nahi hoti."},
 {id:"library",path:"/library",hook:"Find your next fitness read",en:"Explore our digital fitness guides and bundles by learning goal and budget. Read the product details before buying.",hi:"अपने सीखने के लक्ष्य और बजट के अनुसार डिजिटल फिटनेस गाइड और बंडल देखें। खरीदने से पहले विवरण पढ़ें।",hinglish:"Apne learning goal aur budget ke hisaab se fitness PDF guides aur bundles dekho. Buy karne se pehle details padho."}
] as const;
export const CAMPAIGN_LANGUAGES=["en","hi","hinglish"] as const;
export const CAMPAIGN_CHANNELS=["instagram","facebook","youtube","whatsapp","email"] as const;
export type ToolCampaignId=typeof TOOL_CAMPAIGNS[number]["id"];
export type CampaignLanguage=typeof CAMPAIGN_LANGUAGES[number];
export type CampaignChannel=typeof CAMPAIGN_CHANNELS[number];
export function toolCampaignDraft(id:ToolCampaignId,language:CampaignLanguage,channel:CampaignChannel){
 const campaign=TOOL_CAMPAIGNS.find(c=>c.id===id);
 if(!campaign||!CAMPAIGN_LANGUAGES.includes(language)||!CAMPAIGN_CHANNELS.includes(channel))throw new Error("Unknown campaign choice");
 const url=new URL(campaign.path,"https://www.royalfitnesclub.in");
 url.searchParams.set("utm_source",channel);
 url.searchParams.set("utm_medium",channel==="email"?"email":channel==="whatsapp"?"messaging":"social");
 url.searchParams.set("utm_campaign","premium_tools_"+id.replaceAll("-","_"));
 url.searchParams.set("utm_content",language);
 return {id,language,channel,hook:campaign.hook,url:url.toString(),caption:campaign[language]+"\n"+url.toString(),status:"draft" as const};
}
