import type { PoseMedia } from "@/health/data/yoga-pose-media";
import { DEMO_CREDIT, ILLUSTRATION_CREDIT } from "@/health/data/yoga-pose-media";

/** A pose photo or looping demo with its credit line. Plain <img>: the files are small, pre-sized webp. */
export function PosePicture({ media, name, size = "lg", credit = true }: { media: PoseMedia | null; name: string; size?: "sm" | "lg"; credit?: boolean }) {
  const box = size === "lg" ? "aspect-[4/3] w-full rounded-2xl" : "aspect-[4/3] w-full rounded-xl";
  if (!media) {
    return (
      <div className={`${box} flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-3 text-center dark:from-stone-800 dark:to-emerald-950`}>
        <span className="text-xs font-semibold text-emerald-900/70 dark:text-emerald-100/70">{name}: follow the steps (no verified free photo yet)</span>
      </div>
    );
  }
  return (
    <figure className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element -- small static webp, already sized */}
      <img
        src={media.src}
        alt={media.alt}
        loading={size === "lg" ? "eager" : "lazy"}
        decoding="async"
        className={`${box} ${media.kind === "illustration" ? "bg-white object-contain" : "bg-stone-100 object-cover dark:bg-stone-800"}`}
      />
      {media.kind === "illustration" && (
        <span className="absolute left-2 top-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">AI illustration</span>
      )}
      {credit && (
        <figcaption className="mt-1.5 text-[11px] leading-snug text-stone-500">
          {media.note && <span className="block text-stone-600 dark:text-stone-300">{media.note}</span>}
          {media.kind === "photo" ? (
            <>
              Photo:{" "}
              <a href={media.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                {media.creator}
              </a>
              ,{" "}
              <a href={media.licenseUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                {media.license}
              </a>
              , resized
            </>
          ) : media.kind === "illustration" ? (
            ILLUSTRATION_CREDIT
          ) : (
            DEMO_CREDIT
          )}
        </figcaption>
      )}
    </figure>
  );
}
