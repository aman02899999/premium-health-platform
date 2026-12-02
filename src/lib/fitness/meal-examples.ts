import { foodById, totals, type Diet, type Portion } from "./foods";
// Meal combinations adapted from AWS Bedrock Nova Lite drafts; nutrition is calculated
// only from the existing estimated food database, never from model-generated numbers.
export const MEAL_EXAMPLES=[
 {id:"veg-thali",diet:"veg",title:"Vegetarian thali",foods:["roti","chana-masala","mixed-sabzi","curd"]},
 {id:"veg-dal",diet:"veg",title:"Dal and rice bowl",foods:["brown-rice","moong-dal","salad","guava"]},
 {id:"egg-breakfast",diet:"egg",title:"Egg breakfast plate",foods:["idli","egg-boiled","salad","guava"]},
 {id:"egg-rice",diet:"egg",title:"Omelette and rice",foods:["white-rice","omelette","mixed-sabzi","banana"]},
 {id:"chicken-thali",diet:"nonveg",title:"Chicken curry thali",foods:["roti","chicken-curry","mixed-sabzi","curd"]},
 {id:"fish-rice",diet:"nonveg",title:"Fish curry and rice",foods:["brown-rice","fish-curry","bhindi","salad"]}
] as const satisfies readonly {id:string;diet:Diet;title:string;foods:readonly string[]}[];
export const mealChoices=(diet:Diet)=>MEAL_EXAMPLES.filter(m=>m.diet===diet);
export function mealPortions(id:string):Portion[]{
 return (MEAL_EXAMPLES.find(m=>m.id===id)?.foods??[]).map(id=>({id,qty:1}));
}
export function mealTotals(items:Portion[]){
 return totals(items.filter(p=>foodById(p.id)&&Number.isFinite(p.qty)&&p.qty>=0&&p.qty<=5));
}
