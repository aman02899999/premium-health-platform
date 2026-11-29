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
