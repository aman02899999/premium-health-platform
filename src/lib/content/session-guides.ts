// Edited AWS Nova Lite drafts. General preparation, not a fitness or medical clearance test.
export const SESSION_TYPES=["strength","cardio","mobility","recovery"] as const;
export type SessionType=typeof SESSION_TYPES[number];
export const SESSION_GUIDES:Record<SessionType,{title:string;items:readonly string[]}>={
 strength:{title:"Strength training",items:["Check equipment and clear the surrounding floor.","Wear suitable shoes and comfortable clothing.","Warm up gradually with easy movements.","Choose manageable resistance and ask a coach about technique."]},
 cardio:{title:"Cardio session",items:["Check equipment controls and safety instructions.","Wear suitable shoes and comfortable clothing.","Keep drinking water available.","Start at an easy pace and increase effort gradually if comfortable."]},
 mobility:{title:"Mobility session",items:["Choose a clean, unobstructed space.","Wear clothing that permits comfortable movement.","Use a suitable mat if helpful.","Move slowly within a comfortable range without forcing stretches."]},
 recovery:{title:"Recovery session",items:["Choose a quiet space and comfortable clothing.","Keep water available.","Choose gentle movement or rest as appropriate.","Discuss persistent fatigue or discomfort with an appropriate professional."]}
};
export function sessionProgress(type:SessionType,checked:readonly number[]){
 const total=SESSION_GUIDES[type].items.length;
 const done=new Set(checked.filter(n=>Number.isInteger(n)&&n>=0&&n<total)).size;
 return {done,total,percent:Math.round(done/total*100)};
}
