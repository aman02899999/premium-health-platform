import type { CheckIn } from "@/lib/member-data";
export type ProgressRange=30|90|365|"all";
const day=(s:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const n=Date.parse(s+"T00:00:00Z");return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:NaN;};
const DAY=86400000;
export function progressWindow(entries:CheckIn[],today:string,range:ProgressRange){
 const end=day(today);
 return entries.filter(e=>{const d=day(e.date);return Number.isFinite(d)&&d<=end&&(range==="all"||d>=end-(range-1)*DAY);}).sort((a,b)=>a.date.localeCompare(b.date));
}
export function progressSummary(entries:CheckIn[],field:"weight"|"waist"){
 const points=entries.filter(e=>Number.isFinite(e[field])&&e[field]>0).sort((a,b)=>a.date.localeCompare(b.date));
 const first=points[0],last=points[points.length-1];
 return {count:points.length,latest:last?.[field]??null,change:points.length>=2?Math.round((last[field]-first[field])*10)/10:null,firstDate:first?.date??null,lastDate:last?.date??null};
}
export function validCheckIn(entry:CheckIn,today:string){
 return Number.isFinite(day(entry.date))&&day(entry.date)<=day(today)&&[entry.weight,entry.waist].every(n=>Number.isFinite(n)&&n>=0&&n<=1000)&&(entry.weight>0||entry.waist>0);
}
export function elapsedFraction(date:string,first:string,last:string){const span=day(last)-day(first);return span>0?(day(date)-day(first))/span:0;}
