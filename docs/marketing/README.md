# Royal Fitness evergreen media kit

The existing Sharp / ImageResponse / FFmpeg renderers are reused. No AWS runtime, remote inference, new dependency or publishing credential is needed after the repository and dependencies have been installed.

From the repository root:
```bash
node scripts/marketing-calendar.mjs 2026-12-01 > calendar.csv
node scripts/marketing-calendar.mjs 2026-12-01 --channel facebook > facebook-drafts.csv
TSX_TSCONFIG_PATH=scripts/tsconfig.offline.json node --import tsx --conditions=react-server scripts/render-evergreen-pack.ts ./draft-media
TSX_TSCONFIG_PATH=scripts/tsconfig.offline.json node --import tsx --conditions=react-server scripts/rehearse-evergreen-publish.ts ./draft-media
# Optional, CPU-intensive: use a different, new directory.
npx --no-install tsx --conditions=react-server scripts/render-evergreen-pack.ts ./draft-media-video --reels
```

## Zero-new-spend publishing preparation (nothing goes live)

- **Plan:** Export English, Hindi and Hinglish drafts using the original CSV or
  `--channel facebook|instagram|whatsapp|email` for destinations tagged for the
  site's existing attribution. The export is offline and does not send messages.
  Instagram's destination column is a suggestion for a bio or story link; verify
  placement manually. Message delivery costs or platform limits do not apply to
  these local exports, but can apply if someone later sends the drafts.
- **Rehearse:** Render the poster-only bundle in a new local folder, then run the
  rehearsal. It checks the complete manifest, poster bytes and dimensions, and
  the exact current platform/language variants, including copy revision,
  artwork hash, caption, link and fingerprint. Any mismatch fails. It does not
  read credentials, change a database, schedule jobs, upload files, or contact
  Meta. A pass means the files match the branch; it does not count as editorial
  approval or validate a live account, quota, or billing.
- **Keep off:** Leave the new poster publisher disabled on this branch; do not
  run production workflows, touch existing queues, or merge it into main.
  Reuse the current site, local renderers and attribution instead of adding an
  AI API or subscription. Future activation requires a separate decision after
  the existing isolated queue checks, visual review and provider budget review.
  There is no paid fallback in the offline workflow.

Six reusable campaign themes (trial, workout planner, trainer enquiry, membership, gym bag, training log); each has a poster, three-language caption file and optional Reel. Existing renderers produce 1080x1350 JPEG and 1080x1920 MP4. Graphics and video text are English; Hindi and Hinglish are separate caption drafts, not translated video audio. No price, expiring offer or fabricated testimonial is included.

Review branding, public business details (seed values may be stale), images, text overflow, audio, landing pages, and language before publication. Captions have channel-specific UTM link suggestions; Instagram bio links need separate setup. Do not add health/medical claims or customer details without appropriate review. The output manifest contains file hashes and lengths, not approval or evidence of successful publication. An interrupted export leaves a partial draft directory; use a new directory for the next attempt. Existing output directories are refused. The script does not upload, schedule, publish, or change the existing production media schedule.

CI tests the pure campaign assembly and attribution. Real image/video rendering, visual review and approval remain required before publication. No media output has been produced by committing the script alone.

## Admin copy approval

After deployment, owners and managers can open /admin/campaign-review from the Command Center. The screen shows each campaign concept, target path and the exact three language captions. Explicit copy approval is saved in the existing server-only system_status table using a separate key per campaign. The stored SHA-256 binds approval to the current concept and caption texts; edits require fresh approval. The approval can be revoked. This is a current-state record, not a complete historical audit trail. The server action independently checks the user's role and submitted version. Database failure never implies approval.

Copy approval does not approve the rendered artwork, contact details, audio, or final channel-specific URLs. The publisher does not yet consume this approval record. Keep existing schedules unchanged until immutable rendered assets and final captions can be reviewed, bound to their hashes, and reconciled safely with external delivery. Do not automatically treat generated content as approved.

The PR verification workflow now attempts actual offline JPEG rendering and verifies six images at 1080x1350, file lengths and SHA-256 hashes. It does not retain artifacts or post them. Actual results and visual review remain required; MP4 rendering is not covered by this check.

## Final poster review

The export now includes six final-draft payloads per campaign (Instagram/Facebook × English/Hindi/Hinglish). Each fingerprint binds the exact JPEG SHA-256, copy version, platform, language, caption and tracked destination. The final review UI accepts a selected JPEG up to 750,000 bytes, validates and decodes a 1080×1350 image, and records only its fingerprint and approved metadata in the existing server-only system_status ledger. No file is retained or uploaded; retain the original bytes locally. Only an owner or manager may approve or revoke. A current copy approval is required and final reviews older than the latest copy approval are treated as stale in the UI. This is current-state review, not a complete audit log or guarantee that the image is the original renderer output; the reviewer is responsible for its content. The same image may be used across caption languages; artwork is English.

The live publisher does not yet consume these records. Before integrating it, load the original bytes from an approved source, recompute the final payload/version against the current copy and destination, recheck current nonrevoked approval and timestamps, verify provider availability and quotas, and use a non-overwriting content-addressed storage path. Do not treat the hash alone as approval or as proof of successful publication. No YouTube/video approval path is included yet. CI tests the fingerprint logic and attempts JPEG export; visual and end-to-end server-action tests remain necessary.

## Staged approved-poster scheduler (default off)

The new migration adds a server-only RLS-protected evergreen_publish_queue. Public, anon and authenticated roles have no table grants. No live migration was applied during development. After passing disposable-database tests and reviewing storage/billing, apply the migration as part of the controlled release. EVERGREEN_PUBLISH_ENABLED remains false/unset until the owner approves rollout; no separate scheduler or new cloud service is provisioned.

The admin review page can schedule an exact previously approved JPEG and platform caption for a date 1–7 days ahead (IST), or cancel a queued job. The original bytes are temporarily stored in the database, not publicly accessible. The existing Cloud Scheduler tick checks the queue at 11:10–11:14 AM IST only. This is an additional poster slot, not a replacement for the existing schedule. The conservative first release allows one job per platform/date and one lifetime job per campaign/platform/language (36 maximum); cancellations and failures consume their slots and need manual review before any future rescheduling feature. The queue therefore bounds stored image bytes to at most 27 MB. No auto-retry or catch-up of missed dates.

The worker atomically claims queued jobs and checks exact current approvals, global/platform pause, configuration and bytes. It uploads to a non-overwriting public path evergreen/<final-version>.jpg in the existing social-media bucket, verifies the publicly delivered image hash, and checks approvals again before the external API request. Once a request begins, a late revocation cannot recall it. No external side effect is retried automatically. Unconfirmed or interrupted sends are marked needs_reconciliation; successful provider responses are recorded with their ID, not independent visibility verification. Bytes are cleared on terminal transitions; public marketing images are retained for now (bounded by the one-time job limit). If disabled, queued bytes are retained until cancellation or a subsequent enabled cleanup. No customer or private health material may be submitted as marketing assets.

Tests cover exact approvals, disabled configuration, concurrency, revoked approvals and ambiguous outcomes using mocked provider/storage calls and disposable Postgres. No actual social post is sent by CI. Remaining: live credential verification, public storage access and quota checks, independent platform reconciliation, full browser tests, asset visual review and video/YouTube publishing. The new queue is not active on production.
