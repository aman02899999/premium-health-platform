/** Read a private video without allocating an unbounded response body. */
export async function boundedVideo(response:Response,limit:number):Promise<Buffer>{
 if(!Number.isSafeInteger(limit)||limit<=0)throw new Error("Invalid video limit");
 const declared=response.headers.get("content-length");
 if(!response.ok||!response.body||(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>limit))){
  await response.body?.cancel().catch(()=>{});
  throw new Error("Video unavailable or exceeds limit");
 }
 const reader=response.body.getReader();
 const parts:Uint8Array[]=[];
 let total=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>limit)throw new Error("Video exceeds limit");
   parts.push(value);
  }
  if(!total)throw new Error("Empty video");
  return Buffer.concat(parts,total);
 }catch(err){
  await reader.cancel().catch(()=>{});
  throw err;
 }finally{reader.releaseLock();}
}
