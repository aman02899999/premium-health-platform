# Royal Fitness Club: execution report (PR #254)

Branch `royal-fitness-ai/zero-aws-audit`, draft PR #254. Session of 2 Dec 2026.
Status labels: VERIFIED · IMPLEMENTED — TESTING PENDING · PARTIALLY COMPLETED ·
BLOCKED — EXTERNAL DEPENDENCY · NOT STARTED.

## 1. Executive summary

The master brief covers about twelve workstreams. One session cannot honestly finish all of them,
so this session took the largest gap that blocked a stated goal and finished it end to end:
**realistic voiceover for Reels and Shorts**. Before this session the encoders accepted a
narration WAV, but nothing could produce one. Now there is a working speech engine, a
speech-recognition gate (the owner's 19 Nov rule), real music ducking, scene timing that never
cuts a line, a silent CTA, and an FFmpeg quality gate. A narrated Reel was rendered, checked by
speech recognition and inspected.

Uncomfortable findings:

- The first rendered sample **failed** the speech check: the open-source Hindi voice read English
  digits in Hindi and added filler sounds ("you need hee paa good days out of hee saad"). Fixed by
  switching English lines to the English phonemizer; the re-render was transcribed word for word
  except "crash diet" heard as "crush diet".
- Two of the three free Piper Hindi voices are **non-commercial licences** (CC BY-NC-SA), and the
  third (IIT Madras IndicTTS) is not cleared for commercial use. They are not used. Kokoro
  (Apache-2.0) is the licence-safe open option.
- No open-source voice in reach speaks true Indian English. For international English,
  Amazon Polly (Kajal, neural en-IN) or Google Chirp 3 HD en-IN is the realistic choice; both are
  wired in but **switched off** until the owner approves them.
- AWS credits could not be checked: the AWS connector's sign-in has expired.
- Realistic talking-human video (AI presenter, lip sync) is **not built**. No authorised,
  licence-clear provider is connected, and the owner's rules require AI presenters to be labelled.

The PR stays in draft. It must not merge until CI is green and the owner says "merge".

## 2. What was built this session

| Commit | What |
|---|---|
| `b3dba36` | FFmpeg quality gate for rendered videos (`src/lib/video/qc.ts`, `qc-run.ts`) |
| `c182d00` | Speech provider engine + optional Reel voiceover (`src/lib/voice/*`, `src/lib/social/reel*.ts`, sidechain ducking in both encoders) |
| `1bdfacb` | Speech-recognition gate, Kokoro pronunciation fixes, private preview script |

How the voice pipeline works:

1. `reel-narration.ts` picks each scene's line. The CTA/ending scene is never voiced.
2. `lexicon.ts` makes text speakable: drops emoji, hashtags, links and handles; expands HIIT, BMI,
   kg, 3x12, %, ₹; writes Hindi numbers as words (हज़ार/लाख/करोड़); adds a nukta to f-sound
   loanwords (फ़ैट) so they are not read as "p".
3. `synth.ts` tries providers in the owner's order (`TTS_PROVIDERS`), one voice per video, one line
   at a time. Each line is cached by content hash, counted against `TTS_DAILY_CHAR_LIMIT`
   (default 20,000), trimmed and loudness-normalised to −16 LUFS, 48 kHz mono.
4. With `TTS_ASR_COMMAND` set, every line is transcribed. Up to 3 takes at speeds ×1, ×0.95,
   ×1.05; the best must reach `TTS_ASR_MIN` (default 0.9) word accuracy, else the narration fails.
5. `timeline.ts` stretches each voiced scene so the line fits between cross-fades, with a lead-in
   and a breath, and writes SRT subtitles. A line too long for a 12 s scene fails instead of being cut.
6. `mix.ts` lays the voice over the music with a voice-keyed sidechain compressor: music ducks
   while someone speaks and comes back in pauses and in the silent ending.
7. Any failure returns an error and the Reel is rendered music-only. A half-voiced Reel is never
   published.

Providers (`src/lib/voice/providers.ts`):

| Provider | Cost | Switch | Notes |
|---|---|---|---|
| `command` (Kokoro via `scripts/tts/kokoro_tts.py`) | Free, Apache-2.0 | `TTS_PROVIDERS=command`, `TTS_COMMAND`, `KOKORO_DIR` | Hindi voices hf_alpha/hf_beta (female), hm_psi/hm_omega (male). Runs on a render runner, not in the web container. |
| `polly` (Amazon Polly neural, Kajal) | Billable after free tier | `TTS_POLLY_ENABLED=on` + AWS keys | en-IN and hi-IN. Female only (Polly has no male neural en-IN voice). SigV4 signing written in-house and tested against two AWS published signatures. |
| `google` (Cloud Text-to-Speech, Chirp 3 HD) | Trial credit, then billable | `TTS_GOOGLE_ENABLED=on`, Cloud Run service account | Needs the Text-to-Speech API enabled by the owner. |

## 3. Test results

| Check | Result | Evidence |
|---|---|---|
| Typecheck (`tsc --noEmit`) | VERIFIED: pass | local, at `1bdfacb` |
| Unit tests (`vitest run`) | VERIFIED: 1,528 passed, 237 skipped (DB integration tests need the CI database); baseline before this session 1,492 | local |
| New tests | 41 tests across `voice.test.ts`, `synth.test.ts`, `asr.test.ts`, `qc.test.ts`, `reel-narration.test.ts`, updated `narration-mixing.test.ts` | |
| Lint (`eslint .`) | VERIFIED: 0 errors; 14 warnings, all pre-existing `<img>` warnings, none in new files | local |
| Production build (`npm run build`) | VERIFIED: exit 0 | local |
| GitHub Actions (DB integration, Docker build, container smoke, Chromium) | IMPLEMENTED — TESTING PENDING until the run for the pushed commit finishes | last green run before this session: https://github.com/aman02899999/premium-health-platform/actions/runs/46715639571 |

Rendered preview (private, not posted anywhere), in the project files folder
`voice-pipeline-2026-12/`:

- `sample-reel-en-IN-kokoro.mp4`: the 3 Dec daily Reel, narrated. QC: 1080×1920, 30 fps,
  19.5 s, AAC 48 kHz, mean −17.3 dB, peak −3.6 dB, no black frames, voice ends 13.1 s,
  CTA starts 13.4 s, voice track in the CTA is digital silence.
- Whisper (small) transcript of the final MP4: "You don't need a perfect week. You need five good
  days out of seven. / Plan tomorrow's meals tonight, keep water near you, and walk after dinner. /
  Small, repeatable steps beat a crush diet every time." (script says "crash").
- `sample-hindi-line-kokoro.wav`: "दोस्तों, फ़ैट लॉस के लिए भूखे रहने की ज़रूरत नहीं है।", Whisper
  (medium) heard "दोस्तों फैट लाज के लिए भूखे रहने की जरूरत नहीं है।" (लॉस → लाज: score 0.9,
  exactly at the threshold). Two other Hindi lines were heard word for word.
- I can check words with speech recognition, but I cannot hear the voice. Whether the accent sounds
  natural is the owner's call after listening.

## 4. Task matrix (whole brief)

Only items with evidence from this session are marked VERIFIED. Earlier work is listed as reported
by earlier commits, with what was re-checked.

| Area | Requirement | Status | Evidence / gap |
|---|---|---|---|
| B8 | Speech provider interface, caching, normalisation, ducking, duration, subtitles, scene fitting, failure fallback, cost limits | VERIFIED | §2, §3, tests and rendered sample |
| B8 | Natural Indian-accent English | PARTIALLY COMPLETED | Kokoro Hindi voice through English phonemizer passes ASR; accent quality unheard. Polly/Google wired, off, need owner approval |
| B8 | Hinglish / Hindi narration | PARTIALLY COMPLETED | Works for Devanagari scripts. Daily Reels are English text; Hinglish scripts must be written (no auto-translation, to keep health claims reviewed) |
| B8 | Voiceover on YouTube Shorts | PARTIALLY COMPLETED | Renderer voices a Short when `SHORTS_NARRATION=on` and the Short has a Devanagari `narration` script (none in the bank yet). Sample rendered, QC passed; Hindi pronunciation slips remain (§11) |
| B11 | Video QC: validity, resolution, fps, audio, level, clipping, black frames, truncation, silent CTA | VERIFIED | `qc.test.ts`, sample QC |
| B11 | Speech intelligibility | VERIFIED | ASR gate, `synth.test.ts`; caught a real failure |
| B11 | Subtitle timing, safe zones, text readability, correct exercise instructions, duplicate content | PARTIALLY COMPLETED | SRT generated from real timings; safe zones are designed into frames (checked by eye on the sample); no automatic readability/instruction check |
| B9 | Realistic AI presenter / lip sync / trainer footage | BLOCKED — EXTERNAL DEPENDENCY | No authorised talking-head provider connected; needs owner choice, budget and consent for any real likeness |
| B10 | Content factory (calendar, captions, scheduling, approval, retries, pause switches, audit) | PARTIALLY COMPLETED | Existing daily posts, Reels, Stories, Shorts, evergreen queue with review and pause switches (tests pass). Not re-audited end to end this session |
| A6/A7 | Premium 3D site, 8K asset pipeline | NOT STARTED this session | Earlier branch commits add WebGL showroom, fallback, context recovery, reduced motion (covered by CI browser suite). Visual quality not re-judged |
| C12/C13/C14 | Funnels, CRM, messaging | PARTIALLY COMPLETED | Attribution, revenue dedup, unique prospects from earlier commits, unit-tested. Not re-audited |
| D15 | SEO | PARTIALLY COMPLETED | Sitemap escaping, hreflang from earlier commits, browser-tested in CI. No Search Console access |
| E16 | Razorpay sandbox | PARTIALLY COMPLETED | Payment tests run in CI on a disposable database. Live checkout blocked until the owner switches to the business account's keys |
| F17–F19 | Google Cloud, Supabase audit | NOT STARTED this session | No gcloud login in this workspace |
| F18 | AWS credits | BLOCKED — EXTERNAL DEPENDENCY | AWS connector sign-in expired |
| G20–G22 | Security, performance, full browser QA | NOT STARTED this session | Relies on CI suites |

## 5. Security considerations (this slice)

- Paid speech services need two switches (provider listed + `*_ENABLED=on`); unit-tested.
- No secrets in code or logs. Polly keys come from env; Google uses the Cloud Run service account.
- `TTS_COMMAND`/`TTS_ASR_COMMAND` are owner-set env, never user input; spawned without a shell.
- Polly text is XML-escaped before SSML. Cache keys are SHA-256 of provider, language, voice,
  speed and text.

## 6. Environment variables (names only)

`REEL_NARRATION` (off | en-IN | hi-IN), `TTS_PROVIDERS`, `TTS_COMMAND`, `KOKORO_DIR`,
`TTS_ASR_COMMAND`, `ASR_MODEL`, `TTS_ASR_MIN`, `TTS_ASR_TAKES`, `TTS_CACHE_DIR`,
`TTS_DAILY_CHAR_LIMIT`, `TTS_POLLY_ENABLED`, `TTS_POLLY_REGION`, `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `TTS_GOOGLE_ENABLED`, `FFMPEG_PATH`.

## 7. Cost

- Default: zero. Nothing is switched on by this PR; Reels render exactly as before.
- Kokoro + Whisper: free, CPU only, about 1–2 minutes per Reel on a GitHub runner. Must not run
  in the Cloud Run web container (model size and memory).
- Polly neural: about $16 per million characters after free tier. A daily 300-character Reel is
  about 9,000 characters a month, well under a rupee-scale cost and inside the free tier if the
  account has one. Not verified because AWS access expired.
- Google Chirp 3 HD: billed to trial credit until ~10 Feb 2027, then counts against the ₹500/month cap.

## 8. Deployment and rollback

- Merging changes nothing visible: `REEL_NARRATION` is unset, so Reels stay music-only.
- To try voiceover: set the env on the render runner, run `scripts/voice/render-sample.ts`
  privately, listen, then set `REEL_NARRATION`.
- Rollback: unset `REEL_NARRATION` (instant), or revert the three commits.

## 9. Production build

VERIFIED: `npm run build` (posts validator, `check:ads`, Next.js production build) exited 0 locally at `1bdfacb`.

## 10. Owner actions, in order

1. Listen to `voice-pipeline-2026-12/sample-reel-en-IN-kokoro.mp4` and the Hindi line and say
   whether the voice is good enough.
2. Reconnect the AWS connector so the free credits can be checked, then decide whether Polly
   (Kajal) may be used for English.
3. Switch the website's Razorpay keys to the business account (still open from 28 Nov).
4. Decide on AI presenters: which provider, monthly budget, and whether any real person's likeness
   or voice is involved (needs their written consent).
5. Say "merge" only after CI is green on the latest commit.

## 11. Follow-up (same day): voiceover on YouTube Shorts

- `src/lib/youtube/shorts-narration.ts`: one line per scene from an optional `narration` script on
  the Short (Devanagari Hinglish; the Shorts' Roman Hinglish is not readable by any engine).
  Subscribe and end scenes are always silent. Scenes stretch by lengthening only their final hold,
  so the word pops keep their pace. A voiced Short that would pass 90 s goes out music-only.
- `SHORTS_NARRATION=on` switches it on; unset by default. No Short in the bank has a script yet.
- The speech gate now compares letters, not words: Hindi ASR re-spells and joins words freely
  (यह/ये, ग्लाइकोजन/ग्लाईकोजन, "एक मिथ" → "एकमित"). Dropped words and garbled phrases still fail.
- Sample (private): `voice-pipeline-2026-12/sample-short-hindi-kokoro.mp4`, the
  "10 din mein 6 kg" myth Short, 66 s, QC passed, voice ends 56.9 s, last two scenes silent.
  The gate rejected the first two renders ("मिथ" said as "मित", then ज़्यादातर/फ़ैट slips); the
  script line was reworded and the gate retuned.
- [Certain] Whisper (medium) on the final MP4 still shows slips a Hindi listener will notice:
  ग़लत → "कलत", बॉडी → "बौरी", छोड़ती → "चोरती", ख़ुश → "हुश", बताता → "पताता". Kokoro's Hindi is
  understandable but not natural on ड़, ख़ and some consonants. Earlier long videos used voice G
  (Chatterbox multilingual); a cloud Hindi voice (Polly Kajal, Google Chirp 3 HD hi-IN) should
  also be compared before anything is published.
