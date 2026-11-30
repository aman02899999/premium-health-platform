import "server-only";
import { createClient } from "@supabase/supabase-js";

// The "library" bucket is private. Buyers are not admins, so issuing their download
// links needs the service-role key (set by the Supabase–Vercel integration, server only).

export const LIBRARY_BUCKET = "library";
export const bookPath = (slug: string) => `books/${slug}.pdf`;

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const serviceKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";

export const librarySigningConfigured = () => Boolean(url() && serviceKey());

function serviceClient() {
  return createClient(url(), serviceKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** A 60-second signed link that downloads the book with a friendly filename. */
export async function signedBookUrl(slug: string, filename: string): Promise<string> {
  const { data, error } = await serviceClient()
    .storage.from(LIBRARY_BUCKET)
    .createSignedUrl(bookPath(slug), 60, { download: filename });
  if (error || !data?.signedUrl) throw new Error(error?.message || "Could not sign the download");
  return data.signedUrl;
}

/** Slugs whose PDF is in the private bucket. Cached briefly so checkout doesn't list storage on every click. */
let uploadedCache: { at: number; slugs: Set<string> } | null = null;
export async function uploadedBookSlugs(fresh = false): Promise<Set<string>> {
  if (!fresh && uploadedCache && Date.now() - uploadedCache.at < 60_000) return uploadedCache.slugs;
  const client = serviceClient().storage;
  const bucket = await client.getBucket(LIBRARY_BUCKET);
  if (bucket.error || bucket.data?.public !== false) throw new Error("Private library unavailable");
  const { data, error } = await client.from(LIBRARY_BUCKET).list("books", { limit: 1000 });
  if (error) throw new Error(error.message);
  const slugs = new Set((data ?? []).filter((f) => f.name.endsWith(".pdf") && Number.isFinite(Number(f.metadata?.size)) && Number(f.metadata?.size) > 0).map((f) => f.name.replace(/\.pdf$/, "")));
  uploadedCache = { at: Date.now(), slugs };
  return slugs;
}
