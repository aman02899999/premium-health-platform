import { BOOKS } from "./catalog";
import { BUNDLES } from "./bundles";
export const PRODUCT_GOALS=["beginner","strength","nutrition","habits"] as const;
export type ProductGoal=typeof PRODUCT_GOALS[number];
const volumes:Record<ProductGoal,number[]>={beginner:[1,5,13],strength:[2,4,1],nutrition:[13,14,18],habits:[34,37,1]};
const bundleIds:Record<ProductGoal,string[]>={beginner:["combo-transformation"],strength:["combo-muscle"],nutrition:["section-nutrition-for-performance"],habits:["section-psychology-and-mindset"]};
export type ProductSuggestion={id:string;title:string;price:number;volumes:number[];kind:"book"|"bundle"};
export function recommendProducts(goal:ProductGoal,budget:number):ProductSuggestion[]{
 if(!Number.isFinite(budget)||budget<=0)return [];
 const singles=volumes[goal].flatMap(v=>{const book=BOOKS.find(b=>b.volume===v);return book&&!book.sensitive&&book.price<=budget?[{id:book.slug,title:book.title,price:book.price,volumes:[v],kind:"book" as const}]:[];});
 const bundles=bundleIds[goal].flatMap(id=>{const b=BUNDLES.find(x=>x.id===id);return b&&b.price<=budget&&b.volumes.every(v=>BOOKS.some(x=>x.volume===v&&!x.sensitive))?[{id:b.id,title:b.name,price:b.price,volumes:b.volumes,kind:"bundle" as const}]:[];});
 return [...singles,...bundles];
}
