# Zero-AWS automation rollout

## Scope
Preserve the current gym and health applications, Supabase data, domain and Cloud Run deployment. No new paid services, AWS runtime resources or production deployment in this branch.

## Verified source inventory
- `package.json`: existing media tools (sharp, ffmpeg-static), Supabase, Drizzle and AI SDK.
- `.github/workflows/cloud-run.yml`: deployment on main; Cloud Run min 0/max 3; scheduler every five minutes; service-account key authentication. The workflow can enable services and create resources. Do not run it for this audit.
- `vercel.json`: 16 scheduled entries, including social, Reels, YouTube and health tasks.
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
Partial source audit only. Full clone unavailable in the review environment. Live billing, credentials, platform permissions and actual job success not verified. No runtime changes made. Zero additional cost is a target, not a guarantee; Google Cloud budgets are alerts, not hard caps.
