import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminIdentity, isAdmin } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content/store";
import { DEFAULT_CONTENT } from "@/lib/content/defaults";
import { validateContent } from "@/lib/content/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ content: await getContent(), defaults: DEFAULT_CONTENT });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const result = validateContent(body?.content);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  try {
    await saveContent(result.content, await adminIdentity());
  } catch (err) {
    console.error("[admin] save failed:", err);
    return NextResponse.json(
      { error: "Couldn't save. Nothing was changed; please try again." },
      { status: 500 },
    );
  }
  revalidatePath("/", "layout");
  // The health portal has its own root layout, so its admin-driven pages need their own refresh.
  revalidatePath("/health/baby-care", "layout");
  return NextResponse.json({ ok: true });
}
