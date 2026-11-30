import {describe,expect,it,vi} from "vitest";
import {boundedVideo} from "./bounded-video";

describe("bounded private video",()=>{
 it("preserves bytes at the exact limit",async()=>{
  expect(await boundedVideo(new Response(new Uint8Array([1,2,3,4])),4)).toEqual(Buffer.from([1,2,3,4]));
 });
 it("rejects an oversized declared length without reading the body",async()=>{
  const cancel=vi.fn();
  const body=new ReadableStream<Uint8Array>({cancel});
  await expect(boundedVideo(new Response(body,{headers:{"content-length":"5"}}),4)).rejects.toThrow("exceeds limit");
  expect(cancel).toHaveBeenCalledOnce();
 });
 it("cancels an oversized stream even if its declared length is small",async()=>{
  const cancel=vi.fn();
  const body=new ReadableStream<Uint8Array>({start(c){c.enqueue(new Uint8Array([1,2,3]));c.enqueue(new Uint8Array([4,5]));},cancel});
  await expect(boundedVideo(new Response(body,{headers:{"content-length":"3"}}),4)).rejects.toThrow("exceeds limit");
  expect(cancel).toHaveBeenCalledOnce();
 });
 it("rejects empty video and failed responses",async()=>{
  await expect(boundedVideo(new Response(new Uint8Array()),4)).rejects.toThrow("Empty video");
  await expect(boundedVideo(new Response("error",{status:503}),10)).rejects.toThrow("unavailable");
 });
 it("rejects invalid limits and invalid length headers",async()=>{
  await expect(boundedVideo(new Response("a"),0)).rejects.toThrow("Invalid video limit");
  await expect(boundedVideo(new Response("a",{headers:{"content-length":"invalid"}}),4)).rejects.toThrow("exceeds limit");
 });
});
