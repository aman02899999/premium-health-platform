export const HABITS=["movement","meals","recovery"] as const;
export type Habit=typeof HABITS[number];
export type PlannerDays=Record<string,Habit[]>;
export const DAYS=90;
export function cleanPlanner(value:unknown):PlannerDays{
 const result:PlannerDays={};
 if(!value||typeof value!=="object"||Array.isArray(value))return result;
 for(const [key,items] of Object.entries(value)){
  if(!/^[1-9][0-9]?$/.test(key)||Number(key)>DAYS||!Array.isArray(items))continue;
  const valid=HABITS.filter(h=>items.includes(h));
  if(valid.length)result[key]=valid;
 }
 return result;
}
export function toggleHabit(days:PlannerDays,day:number,habit:Habit):PlannerDays{
 const next=cleanPlanner(days);
 if(!Number.isInteger(day)||day<1||day>DAYS||!HABITS.includes(habit))return next;
 const old=next[String(day)]??[];
 const updated=old.includes(habit)?old.filter(h=>h!==habit):[...old,habit];
 if(updated.length)next[String(day)]=updated;else delete next[String(day)];
 return next;
}
export function plannerSummary(days:PlannerDays){
 const values=Object.values(cleanPlanner(days));
 return {loggedDays:values.length,completedDays:values.filter(v=>v.length===HABITS.length).length,checks:values.reduce((sum,v)=>sum+v.length,0)};
}
export function plannerCsv(days:PlannerDays){
 const clean=cleanPlanner(days);
 return ["Day,Movement,Meals,Recovery",...Array.from({length:DAYS},(_,i)=>[i+1,...HABITS.map(h=>clean[String(i+1)]?.includes(h)?1:0)].join(","))].join("\r\n");
}
