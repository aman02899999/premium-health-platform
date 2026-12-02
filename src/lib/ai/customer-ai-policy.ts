type Env = Record<string, string | undefined>;

/** Paid inference is denied unless the owner explicitly opts in and a key exists. */
export function paidCustomerAiAllowed(env: Env): boolean {
  return env.ALLOW_PAID_CUSTOMER_AI === "true" && Boolean(env.ANTHROPIC_API_KEY?.trim());
}
