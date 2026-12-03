// Verify the exact offline poster export; this does not approve, queue, upload or post.
import { isDeepStrictEqual } from "node:util";
import { readFile, lstat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { finalPosterDraft, finalCaptionOptions, MAX_POSTER_BYTES, sha256 } from "@/lib/social/evergreen-final";
import { reviewableCampaigns } from "@/lib/social/evergreen-review";

async function boundedFile(folder: string, name: string, max: number) {
  const path = join(folder, name);
  const stat = await lstat(path);
  if (!stat.isFile() || stat.size < 1 || stat.size > max) throw new Error("Invalid local file: " + name);
  return readFile(path);
}

async function main() {
  const [folder, ...extra] = process.argv.slice(2);
  if (!folder || extra.length) throw new Error("Pass one offline poster export directory; omit --reels when exporting");
  const campaigns = reviewableCampaigns();
  const expectedNames = new Set(campaigns.flatMap(({ concept }) => [concept.id + ".jpg", concept.id + ".captions.json"]));
  const manifest = JSON.parse((await boundedFile(folder, "manifest.json", 64_000)).toString("utf8"));
  if (manifest?.version !== 1 || manifest.status !== "draft" || manifest.reviewRequired !== true ||
      !Array.isArray(manifest.files) || manifest.files.length !== expectedNames.size) throw new Error("Invalid poster draft manifest");

  const assets = new Map<string, Buffer>();
  for (const entry of manifest.files) {
    if (!entry || !expectedNames.has(entry.file) || assets.has(entry.file)) throw new Error("Unexpected or repeated manifest entry");
    const buffer = await boundedFile(folder, entry.file, entry.file.endsWith(".jpg") ? MAX_POSTER_BYTES : 64_000);
    if (buffer.length !== entry.bytes || sha256(buffer) !== entry.sha256) throw new Error("Manifest mismatch: " + entry.file);
    assets.set(entry.file, buffer);
  }

  let variants = 0;
  for (const { concept, version } of campaigns) {
    const bytes = assets.get(concept.id + ".jpg")!;
    const image = sharp(bytes, { limitInputPixels: 1080 * 1350 });
    const info = await image.metadata();
    if (info.format !== "jpeg" || info.width !== 1080 || info.height !== 1350) throw new Error("Invalid poster dimensions: " + concept.id);
    await image.stats();
    const saved = JSON.parse(assets.get(concept.id + ".captions.json")!.toString("utf8"));
    const exact = finalCaptionOptions(concept.id).map(({ platform, language }) => {
      if (language !== "English" && language !== "Hindi" && language !== "Hinglish") throw new Error("Unexpected draft language");
      return finalPosterDraft({ id: concept.id, copyVersion: version, platform, language, bytes });
    });
    if (saved?.status !== "draft" || saved.reviewRequired !== true || !isDeepStrictEqual(saved.finalDrafts, exact)) {
      throw new Error("Draft content does not match the current exact variants: " + concept.id);
    }
    variants += exact.length;
  }
  console.log(`Offline rehearsal passed: ${campaigns.length} posters and ${variants} exact draft variants. No approvals, uploads or posts.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
