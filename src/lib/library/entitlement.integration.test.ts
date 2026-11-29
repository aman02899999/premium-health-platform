import {afterAll,beforeAll,describe,expect,it,vi} from "vitest";
import {randomUUID} from "node:crypto";
vi.mock("server-only",()=>({}));
const url=process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("library download entitlement",()=>{
 let pool:import("pg").Pool;
 let orders:typeof import("./orders");
 const ids:string[]=[];
 const slug="01-foundations-of-strength";
 beforeAll(async()=>{process.env.POSTGRES_URL=url;pool=(await import("@/health/db")).pool;orders=await import("./orders");});
 afterAll(async()=>{if(pool){await pool.query("delete from public.book_orders where id=any($1::uuid[])",[ids]);await pool.end();}});
 async function seed(status="paid",age=0,refund=0){
  const id=randomUUID(),token=orders.newAccessToken(),paymentId="pay_"+id.replaceAll("-","").slice(0,20);
  ids.push(id);
  await pool.query("insert into public.book_orders (id,razorpay_order_id,razorpay_payment_id,status,item_id,title,slugs,amount_paise,name,email,phone,access_token,paid_at,refunded_paise) values ($1,$2,$3,$4,$5,'Test book',array[$5::text],14900,'Test','test@example.invalid','9000000001',$6,now()-make_interval(days=>$7),$8)",[id,"order_"+id,paymentId,status,slug,token,age,refund]);
  return {id,token,paymentId};
 }
 it("rejects unpaid, expired and fully refunded orders on both claim and recovery",async()=>{
  for(const args of [["created",0,0],["paid",366,0],["paid",0,14900]] as const){
   const o=await seed(args[0],args[1],args[2]);
   expect(await orders.orderByToken(o.token)).toBeNull();
   expect(await orders.claimDownload(o.id,slug)).toBe(false);
   expect(await orders.recoverToken("test@example.invalid",o.paymentId)).toBeNull();
  }
 });
 it("rejects a refund after an initial entitlement check",async()=>{
  const o=await seed();
  expect(await orders.orderByToken(o.token)).not.toBeNull();
  await pool.query("update public.book_orders set refunded_paise=amount_paise where id=$1",[o.id]);
  expect(await orders.claimDownload(o.id,slug)).toBe(false);
 });
 it("enforces ownership and five-download limit under concurrent claims",async()=>{
  const o=await seed();
  expect(await orders.recoverToken("TEST@example.invalid",o.paymentId)).toBe(o.token);
  expect(await orders.claimDownload(o.id,"not-owned")).toBe(false);
  const claims=await Promise.all(Array.from({length:8},()=>orders.claimDownload(o.id,slug)));
  expect(claims.filter(Boolean)).toHaveLength(5);
 });
});
