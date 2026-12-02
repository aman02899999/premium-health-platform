// Epley estimate, intended for adult recreational lifters using a recent
// controlled submaximal set. Never recommend attempting a maximal lift.
export function strengthEstimate(load:number,reps:number,sets:number){
 if(!Number.isFinite(load)||load<=0||load>1500||!Number.isInteger(reps)||reps<1||reps>10||!Number.isInteger(sets)||sets<1||sets>20)return null;
 const estimatedMax=reps===1?load:load*(1+reps/30);
 return {estimatedMax,volume:load*reps*sets,reference:[50,60,70,80].map(percent=>({percent,load:estimatedMax*percent/100}))};
}
