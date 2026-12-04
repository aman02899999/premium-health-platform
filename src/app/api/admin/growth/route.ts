import { after, NextResponse } from "next/server";
import { adminIdentity, adminRole, isAdmin } from "@/lib/auth";
import { growthActionAllowed } from "@/lib/admin/team-core";
import { archiveMember } from "@/lib/admin/archive";
import { isDbConfigured } from "@/health/db";
import { nurtureBusiness, runDaily } from "@/lib/growth/daily";
import { setDietStage } from "@/lib/growth/diet-orders";
import { PLAN_ERRORS, autoSendMode, prepareDietPlan, sendDietPlan } from "@/lib/growth/plan-delivery";
import { LEAD_STATUSES, funnelBySource, listPipeline, updateLead, type LeadStatus } from "@/lib/growth/leads";
import { toInstant } from "@/lib/growth/trials";
import { stepRows } from "@/lib/growth/funnel-steps";
import { afterDeskMemberSaved, afterMembershipPaid } from "@/lib/growth/hooks";
import { listMembers, memberById, listRewards, parseDeskInput, saveDeskMember, unappliedPaidOrders } from "@/lib/growth/members";
import { customerValue } from "@/lib/growth/customer-value";
import { listOutbox, markOutbox } from "@/lib/growth/outbox";
import { emailConfigured, whatsappConfigured } from "@/lib/growth/providers";
import { storageConfigured } from "@/lib/growth/storage";
import { todayIST } from "@/lib/growth/dates";
import { SITE_URL } from "@/lib/site";
import { runReels, socialStatus } from "@/lib/social/automation";
import { businessAppKit } from "@/lib/social/app-kit";
import { getContent } from "@/lib/content/store";
import { applyOffer } from "@/lib/offers";
import { listClientOrders, rejectVersion, updateAccess } from "@/lib/growth/client-plans";
import { lastDailyRun, recordDailyRun, setupChecklist } from "@/lib/growth/system-status";

export const dynamic = "force-dynamic";
// "Regenerate" builds a plan PDF on the server; "Post today's Reel" renders a video and waits for
// Instagram to process it.
export const maxDuration = 300;

const OFFLINE = () => NextResponse.json({ error: "The database connection isn't configured, so growth tools are offline." }, { status: 503 });
const isUuid = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

/** Everything the Growth dashboard shows, in one round trip. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDbConfigured) return OFFLINE();
  try {
    const [members, leads, outbox, dietOrders, rewards, unapplied, social, funnel, funnelSteps, value] = await Promise.all([
      listMembers(),
      listPipeline(),
      listOutbox("all", 400),
      listClientOrders(),
      listRewards(),
      unappliedPaidOrders(),
      // The rest of the dashboard still loads if the social tables aren't migrated yet.
      socialStatus().catch(() => null),
      // Empty until the trial-booking migration is applied.
      funnelBySource(30).catch(() => []),
      // Empty until the funnel-map migration is applied.
      stepRows(todayIST(), 30).catch(() => []),
      // Read-only: recorded online membership collections, net of refunds.
      customerValue().catch(() => null),
    ]);
    const [lastRun, content] = await Promise.all([lastDailyRun(), getContent()]);
    const appKit = businessAppKit(content.business, applyOffer(content.plans, todayIST(), content.offers), SITE_URL);
    return NextResponse.json({
      today: todayIST(),
      siteUrl: SITE_URL,
      channels: { whatsappApi: whatsappConfigured(), email: emailConfigured(), cronSecret: Boolean(process.env.CRON_SECRET), storage: storageConfigured(), autoSend: autoSendMode() },
      members,
      leads,
      outbox,
      dietOrders,
      rewards,
      unapplied,
      social,
      funnel,
      customerValue: value,
      funnelSteps,
      appKit,
      system: { lastRun, recent: !!lastRun && Date.now() - Date.parse(lastRun.at) < 26 * 3_600_000, setup: setupChecklist() },
    });
  } catch (err) {
    console.error("[growth] load failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't load the growth data. Check that the latest database migration is applied." }, { status: 500 });
  }
}

/** Admin actions: { action, ...fields }. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDbConfigured) return OFFLINE();
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b.action !== "string") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const role = await adminRole();
  if (!role || !growthActionAllowed(role, b.action)) return NextResponse.json({ error: "Your role doesn't include this. Ask an owner." }, { status: 403 });
  const by = await adminIdentity();
  try {
    switch (b.action) {
      case "save-member": {
        const input = parseDeskInput(b);
        if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });
        const id = isUuid(b.id) ? b.id : undefined;
        const before = id ? await memberById(id) : null;
        const member = await saveDeskMember(input, id);
        after(() => afterDeskMemberSaved(before, member));
        return NextResponse.json({ ok: true, member });
      }
      case "delete-member": // archived, not erased: see src/lib/admin/archive.ts
        if (!isUuid(b.id)) break;
        await archiveMember(b.id, await adminIdentity());
        return NextResponse.json({ ok: true });
      case "lead":
        if (!isUuid(b.id)) break;
        if (b.status !== undefined && !LEAD_STATUSES.includes(b.status as LeadStatus)) break;
        // trialAt: "YYYY-MM-DDTHH:MM" in India time from the admin's picker, or "" to clear it.
        if (b.trialAt !== undefined && !(b.trialAt === "" || (typeof b.trialAt === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(b.trialAt)))) break;
        if (b.showedUp !== undefined && b.showedUp !== null && typeof b.showedUp !== "boolean") break;
        await updateLead(b.id, {
          status: b.status as LeadStatus | undefined,
          notes: typeof b.notes === "string" ? b.notes : undefined,
          followUps: typeof b.followUps === "boolean" ? b.followUps : undefined,
          trialAt: typeof b.trialAt === "string" ? (b.trialAt ? toInstant(b.trialAt.slice(0, 10), b.trialAt.slice(11)) : null) : undefined,
          showedUp: b.showedUp as boolean | null | undefined,
        });
        return NextResponse.json({ ok: true });
      case "message": {
        if (!isUuid(b.id) || !["sent", "cancelled", "pending"].includes(b.status as string)) break;
        // A message to a no-consent list never goes back in the queue (see markOutbox).
        const refused = await markOutbox(b.id, b.status as "sent" | "cancelled" | "pending", by);
        return refused ? NextResponse.json({ error: refused }, { status: 409 }) : NextResponse.json({ ok: true });
      }
      case "diet-stage":
        if (!isUuid(b.id) || !["new", "draft_ready", "in_progress", "sent", "refunded"].includes(b.stage as string)) break;
        await setDietStage(b.id, b.stage as "new" | "draft_ready" | "in_progress" | "sent" | "refunded");
        return NextResponse.json({ ok: true });
      case "diet-send": {
        // Approve & send: the stored plan goes to the client on WhatsApp and email.
        if (!isUuid(b.id)) break;
        const r = await sendDietPlan(b.id).catch((e: Error) => e);
        if (r instanceof Error) {
          // Our own checks are shown as they are; anything else is logged.
          if (PLAN_ERRORS.includes(r.message)) return NextResponse.json({ error: r.message }, { status: 400 });
          console.error("[growth] diet-send:", r.message);
          return NextResponse.json({ error: "Couldn't send the plan. Try again." }, { status: 502 });
        }
        return NextResponse.json({ ok: true, ...r });
      }
      case "diet-regenerate": {
        if (!isUuid(b.id)) break;
        const r = await prepareDietPlan(b.id);
        return r ? NextResponse.json({ ok: true, ...r }) : NextResponse.json({ error: "Order not found or not paid" }, { status: 404 });
      }
      case "client-access": {
        // Admin control over a client's plan access: extra plans, end date, pause, email.
        if (!isUuid(b.id)) break;
        const r = await updateAccess(b.id, {
          extraGenerations: typeof b.extraGenerations === "number" ? b.extraGenerations : undefined,
          accessUntil: typeof b.accessUntil === "string" || b.accessUntil === null ? (b.accessUntil as string | null) : undefined,
          revoked: typeof b.revoked === "boolean" ? b.revoked : undefined,
          email: typeof b.email === "string" ? b.email.trim() : undefined,
          unlink: b.unlink === true,
        }).catch((e: Error) => e);
        if (r instanceof Error) {
          // Our own checks are shown as they are; anything else is logged.
          if (PLAN_ERRORS.includes(r.message)) return NextResponse.json({ error: r.message }, { status: 400 });
          console.error("[growth] diet-send:", r.message);
          return NextResponse.json({ error: "Couldn't send the plan. Try again." }, { status: 502 });
        }
        return NextResponse.json({ ok: true });
      }
      case "version-reject": {
        if (!isUuid(b.versionId)) break;
        await rejectVersion(b.versionId);
        return NextResponse.json({ ok: true });
      }
      case "apply-order": {
        if (typeof b.razorpayOrderId !== "string") break;
        // The same steps as a live payment: welcome message, email sequences, referral reward.
        const applied = await afterMembershipPaid(b.razorpayOrderId);
        return NextResponse.json({ ok: true, applied });
      }
      case "run-daily": {
        const result = await runDaily();
        await recordDailyRun("admin", true, result);
        return NextResponse.json({ ok: true, result });
      }
      case "post-reel": {
        const result = await runReels(new Date(), await nurtureBusiness());
        await recordDailyRun("admin", true, result, "reel-run");
        return NextResponse.json({ ok: true, result });
      }
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  } catch (err) {
    const e = err as { code?: string; message: string };
    if (e.code === "23505") return NextResponse.json({ error: "A member with this mobile number already exists." }, { status: 409 });
    console.error("[growth] action failed:", e.message);
    return NextResponse.json({ error: e.message.includes("can't be read") ? e.message : "That didn't work. Please try again." }, { status: 500 });
  }
}
