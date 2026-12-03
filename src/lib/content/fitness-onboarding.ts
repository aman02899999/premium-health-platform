// Adapted from Amazon Nova Lite's 9 onboarding drafts; no AWS runtime calls.
export const GOALS = ["loss", "strength", "wellness"] as const;
export const LEVELS = ["beginner", "returning", "regular"] as const;
export type Goal = typeof GOALS[number];
export type Level = typeof LEVELS[number];
type Card = {title:string;summary:string;steps:[string,string,string]};
const cards:Record<Goal,Record<Level,Card>>={
 loss:{
 beginner:{title:"Build sustainable habits",summary:"Start with manageable movement and a routine you enjoy.",steps:["Choose comfortable walking or other enjoyable movement.","Build balanced meals around foods you already enjoy.","Discuss a gradual training routine with your coach."]},
 returning:{title:"Find your rhythm again",summary:"Restart without trying to make up for missed sessions.",steps:["Begin below your previous training intensity.","Choose small, realistic weekly goals.","Allow recovery between demanding sessions."]},
 regular:{title:"Keep progress sustainable",summary:"Focus on consistency rather than short-term changes on the scale.",steps:["Review training and recovery habits.","Choose balanced meals and drink water as needed.","Discuss adjustments with your coach."]}
 },
 strength:{
 beginner:{title:"Build your strength foundation",summary:"Learn movement technique before increasing resistance.",steps:["Ask a coach to demonstrate basic movements.","Choose a manageable resistance.","Rest and recover between challenging sessions."]},
 returning:{title:"Rebuild your strength",summary:"Return to familiar movements at a comfortable intensity.",steps:["Start below your previous working weights.","Practice controlled movement and technique.","Progress gradually when you feel ready."]},
 regular:{title:"Train with purpose",summary:"Use structured training and recovery to support strength goals.",steps:["Review technique with your coach.","Track your sessions consistently.","Adjust training gradually based on recovery."]}
 },
 wellness:{
 beginner:{title:"Make movement part of your day",summary:"Build a positive, approachable routine.",steps:["Choose activities you enjoy.","Set a consistent sleep routine.","Start with comfortable movement and take breaks."]},
 returning:{title:"Rediscover your routine",summary:"Reconnect with enjoyable activity without pressure.",steps:["Schedule manageable activity sessions.","Make time for relaxation and recovery.","Ask your coach for an approachable restart."]},
 regular:{title:"Balance training and recovery",summary:"Support long-term wellbeing with varied movement and rest.",steps:["Explore enjoyable activities outside your usual routine.","Keep recovery time in your schedule.","Review how your routine fits daily life."]}
 }
};
export function onboardingCard(goal:Goal,level:Level):Card {return cards[goal][level];}
