import { NextResponse } from "next/server";
import { findOrder } from "@/lib/payments/ledger";
import { captureProblem, isDoublePayment } from "@/lib/payments/webhook-event";
import { fetchOrderPayments, verifyPaymentSignature } from "@/lib/payments/razorpay";
import { afterBookPaid } from "@/lib/library/orders";

export const dynamic = "force-dynamic";

// Step 2: the browser returns Razorpay's signed result; only a valid signature unlocks the downloads.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const orderId = typeof body?.razorpay_order_id === "string" ? body.razorpay_order_id : "";
  const paymentId = typeof body?.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const signature = typeof body?.razorpay_signature === "string" ? body.razorpay_signature : "";
  if (!orderId || !paymentId || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json({ error: "We couldn't verify this payment. If money was deducted, WhatsApp us with your payment ID." }, { status: 400 });
  }
  try {
    const known = await findOrder(orderId);
    if (!known || known.kind !== "library") return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (isDoublePayment(known, paymentId)) return NextResponse.json({ error: "This order already has another payment. Contact support with your payment ID." }, { status: 409 });
    const payment = (await fetchOrderPayments(orderId)).find(p => p.id === paymentId && p.order_id === orderId);
    if (!payment || payment.status !== "captured") return NextResponse.json({ error: "Payment capture is not confirmed yet. Use Recover my books once confirmed." }, { status: 409 });
    if (captureProblem(known, { paymentId, amountPaise: payment.amount, currency: payment.currency }) || (payment.amount_refunded ?? 0) >= known.amountPaise) return NextResponse.json({ error: "Payment details do not match an eligible purchase. Contact support." }, { status: 409 });
    const order = await afterBookPaid(orderId, paymentId);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ ok: true, paymentId, accessUrl: `/library/access/${order.accessToken}` }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    console.error("[library] verify failed:", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "We couldn't confirm your downloads yet. Use 'Recover my books' with your payment ID in a minute." }, { status: 500 });
  }
}
