# Royal Fitness Platform — premium architecture v2

Status: staged redesign, not production-approved. Keep the existing Next.js / Cloud Run application, Supabase Free database and storage, and GitHub repository. AWS is a temporary asset-generation environment only. Do not enable paid services or assume existing hosting/provider costs are zero.

## System boundaries

```mermaid
flowchart TD
 V[Visitors and members] --> W[Next.js website and member portal]
 A[Authorized staff] --> W
 W --> C[Leads and consent]
 W --> P[Orders and payment verification]
 W --> H[Health tools and private products]
 C --> DB[(Supabase)]
 P --> DB
 H --> DB
 S[One Cloud Scheduler] --> T[Authenticated tick]
 T --> R[Payment recovery]
 T --> J[Durable job coordinator - target]
 R --> P
 J --> M[Marketing worker]
 J --> DB
 B[Approved portable content bank] --> M
 G[Existing GitHub media runner] --> M
 M --> I[Instagram]
 M --> F[Facebook]
 M --> Y[YouTube]
 M --> O[Consent-checked messaging]
 DB --> D[Admin reporting and alerts]
```

Maintain modular boundaries inside the existing application rather than creating more infrastructure. Never expose privileged database roles or credentials. Customer support, order delivery and payment recovery must survive a marketing pause. Keep sensitive PDFs private and never use customer health records in marketing prompts.

## Premium experience

- Home is a direct landing page, not a mandatory chooser. The dedicated /portal and explicit ?portal=1 remain available. Use the existing navy/red identity, genuine gym photography and accessible type; do not add decorative animation at the cost of usability.
- Lead with clear trial, membership and nutrition journeys, then pricing before videos. Use current admin-managed prices and offers; never invent claims.
- Homepage free-trial action goes directly to the existing form; WhatsApp bypass is real. Record a browser Lead event only after a successful lead API response (server-side deduplication stays in place).
- Next: test the mobile navigation, forms, focus order, reduced motion, contrast, gallery, checkout, Hindi experience, slow network and no-JS behavior; check Lighthouse and field data. Targets: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 at p75, not measured results.
- Retain accessible member tools, digital library, store, health portal and genuine reviews. No invented ratings or transformations.

## Automation architecture

Current scheduler triggers a five-minute tick and sequential daily jobs. Keep payment recovery at five minutes until performance data supports a change. Staged tick heartbeat distinguishes HTTP-level partial failures; HTTP 200 avoids blind replay of completed orchestration. Provider failures inside a successful HTTP response still require explicit status monitoring.

Target durable coordinator (not yet implemented):
- Store unique job key, scheduled UTC time, priority, attempts, next eligibility, lease expiry and fencing token, state, sanitized reason and provider reference. Use RLS and server-only access.
- Enqueue idempotently; catch up bounded safe work only. Never replay expired offers automatically.
- Claim within a short transaction; release DB connection before rendering/network I/O; finalize only with matching lease token. Isolate critical payment/utility work from promotional work.
- States: scheduled -> claimed -> processing -> succeeded, retry_wait, blocked_auth, needs_reconciliation, failed or cancelled.
- Retry classified transient failures with bounded attempts/backoff/jitter. Quota exhaustion waits until reset without busy waiting. Authorization errors require reconnection. Unknown provider write results must be reconciled by external ID or staff review before retry; do not claim exactly-once external delivery.
- Separate outcome for every platform and media slot; one success must not hide a failure on another. Cross-platform clip status currently collapses outcomes and still needs redesign.
- Bound execution, concurrency, backlog, and storage growth. Alert on meaningful changes only.

## Content and acquisition flow

Approved asset or active offer -> factual/expiry/licensing review -> render once per asset version -> independent channel policy/quota/permission -> publish -> reconcile visibility -> campaign link -> lead -> trial -> membership/payment -> fulfillment -> retention.

Do not auto-publish generated drafts or unreviewed health claims. Use portable JSON and existing rendering tools; no AWS runtime. UTM identifiers contain no personal details. Optimize against leads, attendance and paid orders rather than posting volume. Imported contacts without recorded consent are not a broadcast list. Utility and promotional messaging remain distinct.

## Revenue and customer flow

Lead status is a staff-managed CRM stage. A paid diet or book order is not automatically a gym membership. Keep consent separate from purchase state. Normalize buyer identifiers and enforce IST report boundaries (staged). Purchase after reporting end must not inflate past conversion rates. Remaining: deduplicated attribution, shared phone ambiguity, payment-link overlap, refund/dispute handling and offline sales. Do not mutate historical lead status merely to improve reporting.

Keep signed payment webhooks, capture/amount/currency/order verification, recovery, idempotent fulfillment and private delivery. No payment runtime changes this phase.

## Controls and cost

Global SOCIAL_PUBLISHING_PAUSED and independent FACEBOOK_PUBLISHING_PAUSED / INSTAGRAM_PUBLISHING_PAUSED affect updated publishing paths, not inbound messages. Authorization failure in Reel publishing avoids immediate photo fallback. This does not yet implement a persistent authorization circuit breaker. Existing retry schedules remain; stale pending / ambiguous writes still need reconciliation changes.

ALLOW_PAID_CUSTOMER_AI and ALLOW_PAID_MARKETING_AI default denied in inspected paths; other providers require separate audit. Preserve messaging quotas and consent. Existing quota counters are per-run and can race; target atomic reservations. Zero promotion quota does not remove transactional fees. Keep current infrastructure, no AWS plan upgrade. Google Cloud bills, domain, API/payment fees and actual free quota usage must be verified. Never delete indexes or relax RLS merely to silence advisories.

## Verification and release

Previous completed CI: 1,585 passed / 3 failed. Staged fixes: align YouTube metadata integration assertions to current bilingual formatter; isolate two retrieval tests from remote providers; retain real local retrieval where tested. These are not external API integration tests. Add regression tests for period boundaries, platform isolation and portal choice. Full latest CI and production build/browser checks required; no deployment until they pass.

Live Supabase aggregate audit found recent successful posts on all three platforms and historical Facebook failures classified as permissions or token/authentication. Do not publish account-specific operational statistics, secrets, personal information or identifiers in this public repository. Live provider permissions and billing remain unverified. No database changes made for this redesign.

Release in small reviewed batches: verification -> homepage and telemetry -> provider controls -> durable coordinator and migration on disposable DB -> approved asset ingestion -> admin metrics -> production smoke tests and rollback rehearsal. Keep previous Cloud Run revision for rollback; do not deploy an untested branch.

## Incremental durable dispatch implementation

The first coordinator increment reuses the existing RLS-protected public.automation_events ledger; no migration, new database instance, or AWS resource is needed. Set DURABLE_PUBLISH_DISPATCH=true in the server environment only after CI and rollout review. The default remains off.

For scheduled Reel, social and YouTube dispatches, the static job path, scheduled UTC minute and UTC date form a unique namespaced key. Atomic INSERT ON CONFLICT DO NOTHING reserves the dispatch before the local HTTP call. Concurrent ticks cannot dispatch the same guarded slot twice. Explicit evening retry slots remain distinct. Payment recovery, daily customer/health work and status checks are not guarded by this increment. The latest tick heartbeat records duplicate slots.

A failed ledger access prevents that guarded dispatch rather than bypassing the claim. A crash after claiming may miss the slot. Do not delete claims blindly: verify platform state before any manual replay. This is not a complete queue, lease/fencing system, cross-slot provider reconciliation or catch-up mechanism. Existing downstream retry behavior is unchanged. Claims accumulate about 10 rows/day under the current registry; review retention before adding a narrowly scoped cleanup. No production configuration or data changed. A disposable Postgres concurrency test was committed; latest CI is required.
