import "server-only";

// Outbound messaging. Nothing is sent unless the keys are set in the Cloud Run deployment settings; until then every
// message waits in the outbox and the admin sends it with one tap from their own WhatsApp.
//
// WhatsApp Cloud API (Meta):   WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, optional WHATSAPP_TEMPLATE_LANG (default "en")
// Email (Resend):              RESEND_API_KEY, EMAIL_FROM (e.g. "Royal Fitness Club <hello@royalfitnesclub.in>")

export const whatsappConfigured = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export type SendResult = { ok: true; id: string } | { ok: false; error: string; retry: boolean };

// Overridable for local end-to-end tests against mock servers.
const WA_API = () => (process.env.WHATSAPP_API_URL || "https://graph.facebook.com/v21.0").replace(/\/$/, "");
const RESEND_API = () => (process.env.RESEND_API_URL || "https://api.resend.com").replace(/\/$/, "");

/** A document shown above the template text (the template must have a DOCUMENT header). */
export type DocumentHeader = { link: string; filename: string };

/**
 * Sends an approved template message (business-initiated messages must use templates).
 * doc: the file for a DOCUMENT header; image: the picture URL for an IMAGE header.
 */
export async function sendWhatsAppTemplate(to: string, template: string, params: string[], doc?: DocumentHeader, image?: string): Promise<SendResult> {
  if (!whatsappConfigured()) return { ok: false, error: "WhatsApp API not configured", retry: false };
  const components: unknown[] = [];
  if (doc) components.push({ type: "header", parameters: [{ type: "document", document: { link: doc.link, filename: doc.filename } }] });
  else if (image) components.push({ type: "header", parameters: [{ type: "image", image: { link: image } }] });
  if (params.length) components.push({ type: "body", parameters: params.map((text) => ({ type: "text", text })) });
  try {
    const res = await fetch(`${WA_API()}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components,
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string; code?: number } };
    if (res.ok && json.messages?.[0]?.id) return { ok: true, id: json.messages[0].id };
    // 4xx = our request is wrong (template not approved, bad number): retrying won't help.
    const code = json.error?.code ? `(#${json.error.code}) ` : "";
    return { ok: false, error: `${code}${json.error?.message || `HTTP ${res.status}`}`.slice(0, 300), retry: res.status >= 500 || res.status === 429 };
  } catch (err) {
    return { ok: false, error: (err as Error).message.slice(0, 300), retry: true };
  }
}

export type EmailExtras = {
  html?: string;
  /** Files to attach; content is base64. */
  attachments?: { filename: string; content: string }[];
  headers?: Record<string, string>;
  replyTo?: string;
};

export async function sendEmail(to: string, subject: string, text: string, extras: EmailExtras = {}): Promise<SendResult> {
  if (!emailConfigured()) return { ok: false, error: "Email not configured", retry: false };
  try {
    const res = await fetch(`${RESEND_API()}/emails`, {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [to],
        subject,
        text,
        ...(extras.html ? { html: extras.html } : {}),
        ...(extras.attachments?.length ? { attachments: extras.attachments } : {}),
        ...(extras.headers ? { headers: extras.headers } : {}),
        ...(extras.replyTo ? { reply_to: extras.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(20_000), // attachments make the request bigger
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (res.ok && json.id) return { ok: true, id: json.id };
    return { ok: false, error: (json.message || `HTTP ${res.status}`).slice(0, 300), retry: res.status >= 500 || res.status === 429 };
  } catch (err) {
    return { ok: false, error: (err as Error).message.slice(0, 300), retry: true };
  }
}

/** Meta's answer for a template that doesn't exist (yet) or isn't approved in this language. */
export const templateMissing = (error: string) => /#132001|template name does not exist|does not exist in the translation/i.test(error);
