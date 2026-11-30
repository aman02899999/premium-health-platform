import {afterAll,beforeAll,describe,expect,it,vi} from "vitest";
import {randomUUID} from "node:crypto";
vi.mock("server-only",()=>({}));
const url=process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("private clip distribution ledger",()=>{
 let pool:import("pg").Pool;
 let distribution:typeof import("./clip-distribution");
 const ids:string[]=[];
 const version="a".repeat(64),hash="b".repeat(64);
 beforeAll(async()=>{process.env.POSTGRES_URL=url;pool=(await import("@/health/db")).pool;distribution=await import("./clip-distribution");});
 afterAll(async()=>{if(pool){await pool.query("delete from public.clip_distribution where clip_id=any($1::uuid[])",[ids]);await pool.query("delete from public.phone_clips where id=any($1::uuid[])",[ids]);await pool.end();}});
 async function seed(staged=true){
  const id=randomUUID();ids.push(id);
  await pool.query("insert into public.phone_clips(id,status,source_path,final_path,hook,consent,error) values($1,$2,$3,$4,'Test video',true,$5)",[id,staged?"published":"pending","private/clips/"+id+"/raw.mp4","private/clips/"+id+"/draft.mp4",staged?"Staged privately on YouTube":"Private draft awaiting final approval"]);
  for(const platform of ["youtube","instagram","facebook"])await pool.query("insert into public.clip_distribution(clip_id,platform,version,media_hash,approved_by) values($1,$2,$3,$4,'test manager')",[id,platform,version,hash]);
  return id;
 }
 it("reserves exactly once per platform under simultaneous claims",async()=>{
  const id=await seed();
  const claims=await Promise.all(Array.from({length:8},()=>distribution.reserveDistribution(id,"instagram",version)));
  expect(claims.filter(Boolean)).toEqual([hash]);
  expect(await distribution.reserveDistribution(id,"facebook",version)).toBe(hash);
  expect(await distribution.settleDistribution(id,"instagram",version,"ig_test")).toBe(true);
  expect(await distribution.settleDistribution(id,"facebook",version,null)).toBe(true);
  expect(await distribution.reserveDistribution(id,"facebook",version)).toBeNull();
  expect(await distribution.settleDistribution(id,"instagram",version,"another")).toBe(false);
  const {rows}=await pool.query("select platform,status,provider_id from public.clip_distribution where clip_id=$1 order by platform",[id]);
  expect(rows).toEqual([{platform:"facebook",status:"needs_reconciliation",provider_id:null},{platform:"instagram",status:"published",provider_id:"ig_test"},{platform:"youtube",status:"queued",provider_id:null}]);
 });
 it("rejects stale versions, cancellation and unstaged footage",async()=>{
  const id=await seed();
  expect(await distribution.reserveDistribution(id,"youtube","c".repeat(64))).toBeNull();
  expect(await distribution.cancelDistribution(id,"youtube")).toBe(true);
  expect(await distribution.reserveDistribution(id,"youtube",version)).toBeNull();
  expect(await distribution.settleDistribution(id,"youtube",version,"yt_test")).toBe(false);
  const draft=await seed(false);
  expect(await distribution.reserveDistribution(draft,"instagram",version)).toBeNull();
 });
 it("does not allow cancellation after dispatch begins",async()=>{
  const id=await seed();
  expect(await distribution.reserveDistribution(id,"youtube",version)).toBe(hash);
  expect(await distribution.cancelDistribution(id,"youtube")).toBe(false);
  expect(await distribution.settleDistribution(id,"youtube",version," ")).toBe(false);
  expect(await distribution.settleDistribution(id,"youtube",version,null)).toBe(true);
 });
});
