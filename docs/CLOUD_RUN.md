# Deploy Royal Fitness Club to Google Cloud Run

A push to `main` runs [Deploy to Cloud Run](../.github/workflows/cloud-run.yml). It builds the
Docker image, publishes it to Artifact Registry, and deploys `royal-fitness-site` in
`asia-northeast1` (Tokyo). Cloud Scheduler calls `/api/cron/tick` every five minutes.
The application dispatches the jobs in [cron-jobs.json](../src/lib/cron-jobs.json) at their
scheduled UTC times. Supabase continues to provide Postgres, authentication and storage.

## 1. Configure GitHub Actions

In the repository, open **Settings → Secrets and variables → Actions**. Set the repository
variable `GCP_PROJECT_ID` to the Google Cloud project with the existing service and billing
enabled. The workflow skips deployment if this variable is empty.

Keep the existing `GCP_SA_KEY` Actions secret for the Google Cloud deploy service account.
The account needs access to deploy Cloud Run revisions, push Artifact Registry images and
manage the Cloud Scheduler job. Keep the credential out of the repository.

## 2. Configure application settings

Store application settings in the GitHub Actions secret **`APP_ENV`**, one `NAME=value`
entry per line. Preserve the complete set of values when editing it. The deployment workflow
uses that configuration at build time and to set the Cloud Run revision's environment.
For this workflow, update `APP_ENV` before redeploying so subsequent deployments retain your
changes. Editing the Cloud Run revision directly can be overwritten by the next deployment.

| Name | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase → Project Settings → Database → Connection string → "Transaction pooler" (URI). Reuse the current connection string. |
| `SUPABASE_URL` | `https://trcnjdtbaydmtmdmpxbj.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys (reveal). |
| `SUPABASE_JWT_SECRET` | Supabase → Project Settings → API / JWT Keys → legacy JWT secret. **Keep the same value**: it signs the unsubscribe links already in people's emails. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay → Account & Settings → API Keys. Use the live key pair on customer checkout. Use the test pair on a separate staging service or locally. |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay → Webhooks → use the secret configured for the matching webhook and mode. The production callback is `https://www.royalfitnesclub.in/api/webhooks/razorpay`. |
| `RESEND_API_KEY` | Resend → API Keys → Create (sending access). |
| `RESEND_WEBHOOK_SECRET` | Resend → Webhooks → the site's webhook → signing secret. |
| `EMAIL_FROM` | The sender you use, for example `Royal Fitness Club <hello@royalfitnesclub.in>`. |
| `COACH_EMAIL` | The inbox that gets lead/chat alerts. |
| `WHATSAPP_TOKEN` | Meta Business Settings → System users → generate token (whatsapp_business_messaging, whatsapp_business_management). |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID` | WhatsApp Manager / developers.facebook.com → your app → WhatsApp → API Setup. |
| `META_APP_SECRET`, `INSTAGRAM_APP_SECRET` | developers.facebook.com → your app → App settings → Basic → App secret (and the Instagram app's). |
| `META_VERIFY_TOKEN` | The word you typed when setting up the Meta webhook. If unknown: choose a new one, put it here, and enter the same in the app's Webhooks settings after the move. |
| `INSTAGRAM_ACCESS_TOKEN`, `FACEBOOK_PAGE_TOKEN`, `FACEBOOK_PAGE_ID` | Graph API Explorer / Business Settings. (The Instagram token the site refreshes itself is stored in the database, so this is a fallback.) |
| `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` | Google Cloud → APIs & Services → Credentials → the OAuth client (add a new secret if the old one is hidden). |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Reuse the existing key pair to preserve push subscriptions. |
| `CRON_SECRET` | Use the same value in `APP_ENV` and the separate GitHub secret `CRON_SECRET` used by automation workflows. |
| `NEWS_ADMIN_TOKEN` | Any long random text. |
| `DIET_AUTO_SEND` | `no-conditions` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.royalfitnesclub.in` |

To test Razorpay, use local `.env.local` or a separate Cloud Run staging service with its own
test configuration. Add `RAZORPAY_KEY_ID` (starts with `rzp_test_`) and
`RAZORPAY_KEY_SECRET`. For webhook tests, add `RAZORPAY_WEBHOOK_SECRET` and set the Test Mode
callback to `https://<staging-host>/api/webhooks/razorpay`. Keep the staging service on the
test configuration and use separate application data if testing order fulfilment. The
production deploy workflow always targets `royal-fitness-site`; use a separate service for
staging. Set `NEXT_PUBLIC_APP_ENV=staging` at build time to exclude staging visits from GA4.

## 3. Deploy and verify

Merge to `main`, or run **Actions → Deploy to Cloud Run → Run workflow** on `main`.
Check the workflow is green and open the service URL printed by the smoke test.
Verify the home page, `/health`, `/membership`, and Google sign-in. In Cloud Scheduler,
check that `cron-tick` is enabled and that its executions succeed in Cloud Run logs.
Use a test checkout on staging to confirm payment and webhook delivery.

If the website domain already routes to Cloud Run, use the existing mapping. If you need
to connect it, follow [Google's custom domain instructions](https://cloud.google.com/run/docs/mapping-custom-domains).
Use only the DNS records Google provides for the website. Keep email DNS records in place.
