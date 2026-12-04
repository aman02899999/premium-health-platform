import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BOOKS } from "@/lib/library/catalog";
import { FLAGSHIP_BOOKS, isLibraryProductSlug } from "@/lib/library/flagship";
import { LIBRARY_BUCKET, bookPath, librarySigningConfigured } from "@/lib/library/storage";
import { listBookOrders } from "@/lib/library/orders";
import { razorpayConfigured } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

// Admin: which book PDFs are in the private bucket, plus recent book orders.
// The flagship programmes are 4.6-5.3 MB. Cloud Run takes 32 MB requests; the proxy buffers request
// bodies up to 10 MB (Next's proxyClientMaxBodySize default) and the bucket allows 20 MB, so 9 MB is safe.
// (The old 4 MB cap was Vercel's 4.5 MB request limit.)
const MAX_PDF_BYTES = 9 * 1024 * 1024;

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(LIBRARY_BUCKET).list("books", { limit: 1000 });
  const uploaded = new Set((data ?? []).map((f) => f.name.replace(/\.pdf$/, "")));
  let orders: Awaited<ReturnType<typeof listBookOrders>> = [];
  let ordersError: string | undefined;
  try {
    orders = await listBookOrders();
  } catch (err) {
    console.error("[library] admin orders failed:", (err as Error).message);
    ordersError = "Couldn't load book orders from the database.";
  }
  return NextResponse.json({
    razorpay: razorpayConfigured(),
    signing: librarySigningConfigured(),
    storageError: error?.message,
    books: [...BOOKS, ...FLAGSHIP_BOOKS].map((b) => ({ volume: b.volume, slug: b.slug, title: b.title, uploaded: uploaded.has(b.slug) })),
    orders,
    ordersError,
  });
}

// Admin: upload one book PDF. The file name must match a catalogue slug, e.g. 01-foundations-of-strength.pdf.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const slug = file.name.replace(/\.pdf$/i, "");
  if (!isLibraryProductSlug(slug)) return NextResponse.json({ error: `${file.name} doesn't match any book in the catalogue` }, { status: 400 });
  if (file.size > MAX_PDF_BYTES) return NextResponse.json({ error: `File too large (max ${MAX_PDF_BYTES / 1048576} MB)` }, { status: 413 });
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString() !== "%PDF-") return NextResponse.json({ error: `${file.name} isn't a PDF` }, { status: 400 });

  const supabase = await createClient();
  const bucket = supabase.storage.from(LIBRARY_BUCKET);
  // Replacing a book keeps the old file: it's copied to archive/ first (never overwritten unseen).
  const { data: existing } = await bucket.list("books", { search: `${slug}.pdf`, limit: 5 });
  if (existing?.some((f) => f.name === `${slug}.pdf`)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const { error: copyError } = await bucket.copy(bookPath(slug), `archive/${slug}-${stamp}.pdf`);
    if (copyError) {
      console.error("[library] archive copy failed:", copyError.message);
      return NextResponse.json({ error: "Couldn't keep a copy of the current file, so nothing was replaced. Try again." }, { status: 500 });
    }
  }
  const { error } = await bucket.upload(bookPath(slug), bytes, { contentType: "application/pdf", upsert: true });
  if (error) {
    console.error("[library] upload failed:", error.message);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, slug });
}
