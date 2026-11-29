# Royal Fitness evergreen media kit

The existing Sharp / ImageResponse / FFmpeg renderers are reused. No AWS runtime, remote inference, new dependency or publishing credential is needed after the repository and dependencies have been installed.

From the repository root:
```bash
node scripts/marketing-calendar.mjs 2026-12-01 > calendar.csv
npx --no-install tsx --conditions=react-server scripts/render-evergreen-pack.ts ./draft-media
# Optional, CPU-intensive: use a different, new directory.
npx --no-install tsx --conditions=react-server scripts/render-evergreen-pack.ts ./draft-media-video --reels
```

Six reusable campaign themes (trial, workout planner, trainer enquiry, membership, gym bag, training log); each has a poster, three-language caption file and optional Reel. Existing renderers produce 1080x1350 JPEG and 1080x1920 MP4. Graphics and video text are English; Hindi and Hinglish are separate caption drafts, not translated video audio. No price, expiring offer or fabricated testimonial is included.

Review branding, public business details (seed values may be stale), images, text overflow, audio, landing pages, and language before publication. Captions have channel-specific UTM link suggestions; Instagram bio links need separate setup. Do not add health/medical claims or customer details without appropriate review. The output manifest contains file hashes and lengths, not approval or evidence of successful publication. An interrupted export leaves a partial draft directory; use a new directory for the next attempt. Existing output directories are refused. The script does not upload, schedule, publish, or change the existing production media schedule.

CI tests the pure campaign assembly and attribution. Real image/video rendering, visual review and approval remain required before publication. No media output has been produced by committing the script alone.

## Admin copy approval

After deployment, owners and managers can open /admin/campaign-review from the Command Center. The screen shows each campaign concept, target path and the exact three language captions. Explicit copy approval is saved in the existing server-only system_status table using a separate key per campaign. The stored SHA-256 binds approval to the current concept and caption texts; edits require fresh approval. The approval can be revoked. This is a current-state record, not a complete historical audit trail. The server action independently checks the user's role and submitted version. Database failure never implies approval.

Copy approval does not approve the rendered artwork, contact details, audio, or final channel-specific URLs. The publisher does not yet consume this approval record. Keep existing schedules unchanged until immutable rendered assets and final captions can be reviewed, bound to their hashes, and reconciled safely with external delivery. Do not automatically treat generated content as approved.

The PR verification workflow now attempts actual offline JPEG rendering and verifies six images at 1080x1350, file lengths and SHA-256 hashes. It does not retain artifacts or post them. Actual results and visual review remain required; MP4 rendering is not covered by this check.
