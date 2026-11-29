import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only",()=>({}));
const mocks=vi.hoisted(()=>({send:vi.fn(),upload:vi.fn()}));
vi.mock("./meta",()=>({facebookConfigured:()=>true,instagramConfigured:()=>true,publishFacebookPhoto:mocks.send,publishInstagramPhoto:mocks.send}));
vi.mock("./media-storage",()=>({mediaStorageConfigured:()=>true,putPublicMedia:mocks.upload}));
const url=process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("approved poster queue",()=>{
  let q:typeof import("./evergreen-queue");
  let pool:import("pg").Pool;
  let drafts:typeof import("./evergreen-final");
  let reviews:typeof import("./evergreen-review");
  const bytes=Buffer.from("mock approved image bytes");
  const before=new Date("2098-01-01T06:00:00Z");
  const due=new Date("2098-01-02T05:40:00Z");
  const clean=async()=>{
    await pool.query("delete from public.evergreen_publish_queue");
    await pool.query("delete from public.system_status where key like 'evergreen-review:%' or key like 'evergreen-final:%'");
  };
  beforeAll(async()=>{
    process.env.POSTGRES_URL=url;
    pool=(await import("@/health/db")).pool;
    q=await import("./evergreen-queue");
    drafts=await import("./evergreen-final");
    reviews=await import("./evergreen-review");
    await clean();
    vi.stubEnv("EVERGREEN_PUBLISH_ENABLED","true");
    vi.stubEnv("SOCIAL_PUBLISHING_PAUSED","false");
    vi.stubEnv("FACEBOOK_PUBLISHING_PAUSED","false");
    vi.stubEnv("INSTAGRAM_PUBLISHING_PAUSED","false");
    mocks.upload.mockResolvedValue("https://example.invalid/poster.jpg");
    vi.stubGlobal("fetch",vi.fn(async()=>new Response(new Uint8Array(bytes))));
  });
  afterAll(async()=>{
    vi.unstubAllEnvs();vi.unstubAllGlobals();
    if(pool){await clean();await pool.end();}
  });
  async function approval(id:string,platform:"facebook"|"instagram"){
    const c=reviews.reviewableCampaigns().find(x=>x.concept.id===id)!;
    const d=drafts.finalPosterDraft({id,copyVersion:c.version,platform,language:"English",bytes});
    await pool.query("insert into public.system_status(key,value) values($1,$2)",["evergreen-review:"+id,JSON.stringify({version:c.version,approved:true})]);
    await pool.query("insert into public.system_status(key,value) values($1,$2)",["evergreen-final:"+id+":"+platform+":English",JSON.stringify({version:d.version,approved:true})]);
    return d;
  }
  it("rejects disabled and stale inputs, and claims one approved post across concurrent workers",async()=>{
    const d=await approval("trial","facebook");
    vi.stubEnv("EVERGREEN_PUBLISH_ENABLED","false");
    await expect(q.queuePoster(d,bytes,"2098-01-02",before)).rejects.toThrow("disabled");
    vi.stubEnv("EVERGREEN_PUBLISH_ENABLED","true");
    await expect(q.queuePoster(d,bytes,"2098-01-01",before)).rejects.toThrow();
    await expect(q.queuePoster(d,Buffer.from("other"),"2098-01-02",before)).rejects.toThrow();
    await q.queuePoster(d,bytes,"2098-01-02",before);
    await expect(q.queuePoster(d,bytes,"2098-01-02",before)).rejects.toThrow();
    mocks.send.mockResolvedValue({ok:true,id:"provider-test"});
    const results=await Promise.all([q.runQueuedPosters(due),q.runQueuedPosters(due)]);
    expect(results.reduce((n,r)=>n+r.published,0)).toBe(1);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect((await pool.query("select status,image_bytes from public.evergreen_publish_queue where version=$1",[d.version])).rows[0]).toEqual({status:"published",image_bytes:null});
  });
  it("blocks revoked approvals and never replays uncertain outcomes",async()=>{
    mocks.send.mockClear();
    const d=await approval("coach","instagram");
    await q.queuePoster(d,bytes,"2098-01-02",before);
    await pool.query("update public.system_status set value=value || '{\"approved\":false}'::jsonb where key='evergreen-review:coach'");
    expect((await q.runQueuedPosters(due)).attention).toBe(1);
    expect(mocks.send).not.toHaveBeenCalled();
    const next=await approval("membership","facebook");
    await q.queuePoster(next,bytes,"2098-01-03",before);
    mocks.send.mockResolvedValue({ok:false,error:"timeout",retry:true});
    const nextDue=new Date("2098-01-03T05:40:00Z");
    await q.runQueuedPosters(nextDue);
    await q.runQueuedPosters(nextDue);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect((await pool.query("select status from public.evergreen_publish_queue where version=$1",[next.version])).rows[0].status).toBe("needs_reconciliation");
  });
});
