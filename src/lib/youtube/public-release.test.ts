import {describe,it,expect,vi} from "vitest";
import {releaseExistingVideo} from "./public-release";
const id="abc_DEF-123";
const json=(data:unknown)=>Response.json(data);
describe("public release of existing private video",()=>{
 it("updates only writable status and verifies the exact returned video",async()=>{
  const f=vi.fn<typeof fetch>().mockResolvedValueOnce(json({items:[{id,status:{privacyStatus:"private",uploadStatus:"processed",embeddable:false,selfDeclaredMadeForKids:false,license:"youtube"}}]})).mockResolvedValueOnce(json({id,status:{privacyStatus:"public"}}));
  expect(await releaseExistingVideo("test",id,f)).toBe(true);
  expect(f).toHaveBeenCalledTimes(2);
  expect(JSON.parse(String(f.mock.calls[1][1]?.body))).toEqual({id,status:{privacyStatus:"public",embeddable:false,selfDeclaredMadeForKids:false,license:"youtube"}});
  expect(f.mock.calls[1][1]?.method).toBe("PUT");
 });
 it("does not mutate unrelated, already public, scheduled or unprocessed videos",async()=>{
  for(const [videoId,status] of [[id,{privacyStatus:"public",uploadStatus:"processed"}],[id,{privacyStatus:"private",uploadStatus:"uploaded"}],[id,{privacyStatus:"private",uploadStatus:"processed",publishAt:"2030-01-01"}],["different11",{privacyStatus:"private",uploadStatus:"processed"}]]){
   const f=vi.fn<typeof fetch>().mockResolvedValue(json({items:[{id:videoId,status}]}));
   expect(await releaseExistingVideo("test",id,f)).toBe(false);
   expect(f).toHaveBeenCalledTimes(1);
  }
 });
 it("fails closed after ambiguous mutation without retry",async()=>{
  const f=vi.fn<typeof fetch>().mockResolvedValueOnce(json({items:[{id,status:{privacyStatus:"private",uploadStatus:"processed"}}]})).mockRejectedValueOnce(new Error("network lost"));
  expect(await releaseExistingVideo("test",id,f)).toBe(false);
  expect(f).toHaveBeenCalledTimes(2);
 });
 it("rejects mismatched provider outcome and invalid identifiers",async()=>{
  const f=vi.fn<typeof fetch>().mockResolvedValueOnce(json({items:[{id,status:{privacyStatus:"private",uploadStatus:"processed"}}]})).mockResolvedValueOnce(json({id:"other",status:{privacyStatus:"public"}}));
  expect(await releaseExistingVideo("test",id,f)).toBe(false);
  expect(await releaseExistingVideo("test","bad/id",f)).toBe(false);
  expect(f).toHaveBeenCalledTimes(2);
 });
});
