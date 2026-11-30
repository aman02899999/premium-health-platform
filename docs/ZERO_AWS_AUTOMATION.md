# Zero-AWS automation rollout

## Scope
Preserve the current gym and health applications, Supabase data, domain and Cloud Run deployment. No new paid services, AWS runtime resources or production deployment in this branch.

## Verified source inventory
- `package.json`: existing media tools (sharp, ffmpeg-static), Supabase, Drizzle and AI SDK.
- `.github/workflows/cloud-run.yml`: deployment on main; Cloud Run min 0/max 3; scheduler every five minutes; service-account key authentication. The workflow can enable services and create resources. Do not run it for this audit.
- `src/lib/cron-jobs.json`: 16 scheduled entries, including social, Reels, YouTube and health tasks.
- `src/app/api/cron/tick/route.ts`: payment recovery on every tick, sequential dispatch of due jobs.
- `src/lib/cron-schedule.ts`: five-minute UTC buckets; no durable catch-up or claim visible in this helper. Inspect downstream idempotency before changing behavior.
- `src/app/api/cron/{social,reel,youtube}/route.ts`: existing authorized publishing orchestration, retries/status, and YouTube runner dispatch. Reuse rather than duplicate.
- `CONSTRAINTS.md`: historical quality baseline, not a current test result.

## Implementation gates
1. Inventory all external provider calls, actual quotas, credentials presence (never values), workflows, and existing publishing status records. Confirm live deployment and billing separately.
2. Add a provider-independent generation interface only where existing code needs it. Default to approved templates or saved assets when free inference is unavailable. No automatic paid fallback.
3. Verify durable per-platform/per-slot idempotency, bounded retries and an emergency marketing stop. Do not disable payment recovery or security jobs with marketing controls.
4. Keep rendering on existing eligible free runners or local tooling; verify artifact size, usage allowances and licensing. Do not schedule duplicate publishers.
5. Reuse current lead and admin systems; enforce authorization and avoid sending health or personal data to marketing AI.
6. Export any temporary AWS outputs to owner-controlled storage; verify asset manifest and remove AWS runtime credentials. No AWS upgrade.
7. Run lint, typecheck, unit/integration tests, content/ad checks and build in a safe environment. Test publishing with mocks, then explicitly authorized accounts. Review billing before merging or deploying.

## Known limitations
Partial source audit only. Full clone unavailable in the review environment. Live billing, credentials, platform permissions and actual job success not verified. Runtime changes are staged on the development branch only; production has not been changed. Zero additional cost is a target, not a guarantee; Google Cloud budgets are alerts, not hard caps.

## Staged implementation and operator instructions

All changes are on the development branch. Do not merge until verification succeeds and current production settings have been reviewed.

| Server environment setting | Recommended value | Effect |
|---|---|---|
| ALLOW_PAID_CUSTOMER_AI | false | No paid customer agent calls; existing keyword replies remain available. |
| ALLOW_PAID_MARKETING_AI | false | No paid inference in the YouTube queue writers, including automatic cloud-credential fallback. Existing prewritten scripts and owner-approved drafts remain available. |
| SOCIAL_PUBLISHING_PAUSED | false | Set true to stop new work in the updated automated social publishing paths. Existing claimed uploads may finish; already-published content is not removed. |

These settings are separate. For Cloud Run, configuration belongs in the server environment and the existing APP_ENV deployment secret, never in public source. No production environment values were changed. Changing a Cloud Run setting may create a revision. Do not use a paid opt-in to bypass the owner's spending restriction.

The shared publishing pause also prevents new runner claims through the existing YouTube switch and preserves recording of in-flight results. It is not a global network-level kill switch; other manual publishing entry points and workflows must be audited. Instagram token refresh can still occur. Payment recovery and utility messages are deliberately not paused by this switch.

## Verification and evidence

- Three pure cost/pause policy files tested in isolation with Node's test runner: 26 cases passed. Local blob hashes matched the branch.
- Added repository tests for the new policies and extended existing customer-agent integration and YouTube client tests. The full repository test suite has not yet been executed in this review environment.
- Added a pull-request-only verification workflow using a standard hosted runner, read-only repository permissions, no production credentials, and a throwaway PostgreSQL 16 database. No deployment step.
- Full repository clone blocked by DNS in the review environment; source review used the GitHub API and code search. Do not treat the partial audit as proof that every runtime dependency was removed.
- The optional health download storage helper supports S3 and R2. The connected AWS Free account had no S3 buckets when queried; this does not prove all production storage settings or other accounts are independent. Verify purchased-file delivery before removing any storage configuration. Do not place paid customer PDFs in a public bucket.
- Existing manual GCP visual and disease-draft workflows can consume billable Vertex AI resources if run. They were not run or enabled by this work. Review them separately; never run them with a paid budget absent approval.
- Existing WhatsApp marketing templates may incur charges, and email and hosting have provider limits. Existing WHATSAPP_MARKETING_DAILY_CAP and EMAIL_MARKETING_DAILY_CAP settings can be set to 0 to hold classified promotions; this does not stop utility messages or guarantee a zero bill. Verify actual billing and concurrency before promising a hard cap.
- Pending publication claims may be retried after 20 minutes; if a platform accepted a post before a response was lost, the retry can duplicate it. Durable reconciliation and quota-safe retry behavior need separate integration tests before changing that policy.

## Temporary asset export

The first first-party on-demand AWS inference request succeeded with 141 input and 699 output tokens. Twelve editorially revised multilingual caption drafts are exported in `docs/marketing/evergreen-captions.json` with draft status. They are portable and require no AWS runtime or new storage bucket. No social content has been published; the asset bank is not yet wired into the live scheduler.
