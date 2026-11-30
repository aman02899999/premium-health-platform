# Global content production

Draft assets: marketing/global-episode-briefs.json. These are outlines, not finished episodes or authorized posts.

## Production pipeline
1. Check existing month-plan.ts, December cards, shorts-bank and long-video catalog; compare topics against publication records.
2. Write distinct chapter scripts, verify claims against primary sources, and review commercial eligibility.
3. Generate reusable narration offline (candidate: Amazon Polly generative English/Hindi; confirm plan access). Save audio, captions, source references, and content hash before credits expire.
4. Render using the existing local FFmpeg and brand assets. Long videos require landscape 16:9 masters and chapter-level narration timing; Shorts use existing portrait renderer only when timing matches narration.
5. Inspect actual audio intelligibility, subtitle timing, resolution, duration, loudness, and video playback. Human review is required before authorizing public dispatch.
6. Archive originals outside AWS before account expiry. Google Drive requires separate authorization; do not put large binary masters in Git history.
7. Schedule against live platform analytics and existing slots. Never replay uncertain publishing records. Do not promise views, results or search rankings.

## Candidate editorial sequence (not live reservations)
Release one reviewed long episode weekly, replacing an existing long slot rather than adding a competing upload. Reuse three distinct clips across the existing short/reel slots. Record campaign attribution by episode and channel. Keep local trial promotions separate from worldwide coaching campaigns.

## International conversion
Use existing workout-planner, diet-plans, progress and nutrition URLs; qualify online coaching availability, country/payment support and consent before purchase. No invented local branches or country-specific testimonials. Do not mass-produce doorway pages. Add locale URLs only for useful reviewed translations.

## Release gates
Run lint, types, unit tests, database integration tests, production build, mobile/desktop browser smoke. Add audio/video fixture tests before enabling narration. Compare analytics using real sessions and settled purchases; simulations are not backtests. No AWS paid-plan upgrade, no recurring AWS dependencies.
