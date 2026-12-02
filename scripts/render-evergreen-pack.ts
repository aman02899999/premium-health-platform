// npx tsx --conditions=react-server scripts/render-evergreen-pack.ts <new-folder> [--reels]
// Run from repository root. No network requests or social publishing.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { CONCEPTS, buildEvergreen, type DraftCaption } from "@/lib/social/evergreen-pack";
import { renderCard } from "@/lib/social/card-image";
import { reviewableCampaigns } from "@/lib/social/evergreen-review";
import { finalPosterDraft, type Language } from "@/lib/social/evergreen-final";
import { renderReelPost } from "@/lib/social/reel";

async function main() {
  const [out, ...flags] = process.argv.slice(2);
  if (!out || flags.some(f=>f!=="--reels")) throw new Error("Specify a new output folder and optionally --reels");
  const bank = JSON.parse(await readFile("docs/marketing/evergreen-captions.json","utf8")) as {reviewRequired:boolean;items:DraftCaption[]};
  if (bank.reviewRequired!==true) throw new Error("Expected draft library");
  const biz = {name:"Royal Fitness Club",phone:"+91 88518 30081",siteUrl:"https://www.royalfitnesclub.in",coach:"Coach Aman Sharma",address:"Sector 93, Noida"};
  const date = new Date().toISOString().slice(0,10);
  // Refuse an existing folder so an approved asset is never overwritten.
  await mkdir(out);
  const files: {file:string;sha256:string;bytes:number}[] = [];
  async function save(file:string, data:Buffer|string) {
    const bytes = Buffer.isBuffer(data)?data:Buffer.from(data);
    await writeFile(join(out,file),bytes,{flag:"wx"});
    files.push({file,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")});
  }
  for (const [i,concept] of CONCEPTS.entries()) {
    const pack = buildEvergreen(concept,bank.items,biz,date);
    const image = await renderCard(pack.poster,biz);
    await save(concept.id+".jpg",image);
    const review = reviewableCampaigns().find(c=>c.concept.id===concept.id);
    if (!review) throw new Error("Missing campaign review version");
    const finalDrafts = (["instagram","facebook"] as const).flatMap(platform =>
      (["English","Hindi","Hinglish"] as Language[]).map(language =>
        finalPosterDraft({id:concept.id,copyVersion:review.version,platform,language,bytes:image})
      )
    );
    await save(concept.id+".captions.json",JSON.stringify({status:"draft",reviewRequired:true,captions:pack.captions,links:pack.links,finalDrafts},null,2)+"\n");
    if(flags.includes("--reels")) await save(concept.id+".mp4",await renderReelPost(pack.reel,300000+i,pack.poster.photo,biz));
    console.log("Draft exported:",concept.id);
  }
  await writeFile(join(out,"manifest.json"),JSON.stringify({version:1,status:"draft",reviewRequired:true,artworkLanguage:"English",files},null,2)+"\n",{flag:"wx"});
}
main().catch(err=>{console.error(err);process.exitCode=1;});
