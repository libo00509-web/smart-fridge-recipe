# Local AI recognition

Stage 7 hardening based on browser checkpoint `25b6e20`. [Local security acceptance](MANUAL_TESTING.md#stage-7-local-security-acceptance) covers owner-verified key restrictions and service startup only. The Node.js module-type warning remains non-blocking. Two authorized Stage 3 single-photo trials reached review. Core safeguards passed and real counts partially passed. Both requests were used. No further live call is authorized by this guide. Use the [class demonstration card](CLASS_DEMO.md) for startup and a no-network alternative.

For the separate, disabled [Stage 10.4 HTTPS handler](CLOUD_RECOGNITION.md), see its operator checklist.

Local scope: Mac desktop browser only, existing Expo UI, fixed `gemini-3.5-flash-lite`. The [web app build](WEB_APP.md) supports local photo preview outside the two approved origins. The recognition button and transfer are gated to HTTP localhost or 127.0.0.1 on port 8081. No hosted AI service or mobile deployment has been set up. Native camera/gallery/manual/sample flows remain; native AI recognition is deliberately unavailable because this backend is loopback-only.

## Start

1. Use Node 24/npm 11 and run `npm ci` after pulling these changes.
2. Keep root `.env.local` with `GEMINI_API_KEY` from an **unbilled/free-tier** AI Studio project. `.env.example` contains a placeholder only. Never expose the value, use `EXPO_PUBLIC_` for secrets, or commit the private file. No billing action is performed by the app. A key alone does not prove billing state; the developer must keep the project on the free tier.
3. Terminal A: `npm run server`. It listens only on `127.0.0.1:8787`; startup says configured/missing configuration, never the key. Restart after changing the key. Port conflicts produce a generic safe error.
4. Terminal B: `npm run web -- --port 8081`, then open `http://localhost:8081` on this Mac. Use exactly port 8081. If it is occupied, do not silently accept an alternate port. Stop your old preview first, or use the static option below.
5. Static option: `npm run build`, then `python3 -m http.server 8081 --bind 127.0.0.1 --directory dist`, open `http://127.0.0.1:8081`. Rebuild after application changes. Do not start this and Expo on the same port.
6. Stop your terminals with Ctrl+C. Manual and sample modes work without the backend or key.

Expo dotenv loading is disabled for dev/web/build so server configuration is not loaded into the Expo process. No server module is imported by client code. Frontend requests go only to the fixed loopback endpoint; the browser never contacts Google with a key. The Google project tier is not independently queryable by this service and is not changed by it.

## Browser manual check for a separately authorized live run

- Select a non-sensitive JPG/PNG/WebP food photo (prefer a few clearly visible foods). Selection and preview alone must not upload anything.
- Press **AI 식재료 인식 시작**, read the Korean notice. **전송 취소** returns to preview without an upload; **동의하고 Google로 전송** starts exactly one request for the selected group (up to four photos).
- Review **실제 AI 인식 결과**. Uncertain names show **인식 불확실**; even other names can be wrong. Correct names, remove wrong entries, and add omissions. Allowlisted separated counts prefill estimated quantities; ambiguous/multi-photo amounts stay unknown. Units are editable ingredient-specific recommendations; dates stay blank.
- Review or correct quantities/units, optionally enter package dates, then use individual **확인 완료** or **전체 확인 완료**. Batch risks require explicit acknowledgment. Changes require review again. Only **재고에 추가** writes inventory. Verify refresh persistence with test data you choose to save.
- During recognition, back/manual cancels and ignores late results. After success, failure, or cancellation previews are cleared and browser blob URLs revoked. Originals/OS files are not deleted. Canceling consent alone keeps the local preview for another decision.
- Stop the backend and retry: Korean error plus manual entry must remain. No automatic retry occurs. Quota errors ask the user to wait or enter manually; do not repeatedly request AI.
- Sample mode remains explicitly labeled **체험용** and does not call the backend. Stage 8 retains the original fifteen recipes and adds two potato dishes. Recommendations now require a shared main ingredient.

Desktop **사진 촬영** still delegates to the existing system/browser picker; a dedicated desktop webcam view is not part of this integration. Physical phones, HEIC compatibility, native AI transport, and broad real-photo accuracy testing remain unverified. Browser support requires canvas/createImageBitmap; unsupported or damaged files fail safely.

## API and protections

`POST http://127.0.0.1:8787/api/recognize` with `Content-Type: application/json`, `X-Fridge-Consent: google-v1`, and body `{ consent: true, images: [{ mimeType, data }] }`. `data` is base64, never an external URL. No filename, inventory, dates, or personal identifiers are submitted. Successful response is `{ proposals: [{ name, uncertain, evidence }] }` (the older names-only format remains supported); all error bodies contain only a safe code.

- Bound to IPv4 loopback; exact allowed origins: `http://localhost:8081`, `http://127.0.0.1:8081`. Host must match localhost/127.0.0.1 and the actual bound port. Missing/null/foreign origins are rejected, including direct requests without the Origin header. No wildcard CORS or cookies. This protects the browser boundary, not against malware or another trusted local process.
- JSON body at most 12 MiB; one to four input images, each decoded file at most 2 MiB; JPEG/PNG/WebP only; at most 24 million pixels/image. Web inputs above 12 MiB are refused; supported inputs are resized/reencoded to JPEG at most 1280×1280 before upload. Server decodes/reencodes again, strips EXIF/XMP/IPTC, rejects corrupt or animated images, and never enables keepMetadata.
- Web checks picker size and dimensions, reads local files or blob/data URLs, verifies image signatures before app decoding and checks decoded dimensions and encoded size. Discarded blob URLs, bitmaps and canvas buffers are released. The picker can already have read image metadata. Server checks the declared MIME against the signature and Sharp format before JPEG conversion. It stops between images on abort, sets an eight-second Sharp processing timeout per image and destroys the pipeline in cleanup. See [limitations](SECURITY.md).
- One active request globally; at most five attempts per rolling minute and forty per UTC day **per running process**. Invalid authenticated-shape attempts count too. Restart resets local counters: these are conservative protections, not a durable account-wide quota. Google enforces the real shared project quota (user dashboard previously reported 15 RPM, 250,000 TPM, 500 RPD; subject to change).
- Provider timeout 30 seconds; request/upload bound 40 seconds; client abort 45 seconds. Back/manual aborts, late responses cannot overwrite drafts. A canceled upstream request may already have been processed/retained by Google. No retries, paid models, search tools, caching API, Files API, or paid fallback.
- The active schema requests Korean names, uncertainty flags and structured evidence for visible counts, units and photo indices. A compatibility parser also accepts legacy names-only arrays. Runtime validation rejects malformed fields, non-Hangul names, extra fields, overlong lists, and incomplete/blocked responses. Duplicate names retain uncertainty conservatively. It cannot prove a valid-looking name actually matches pixels: all proposals need user review.
- Quota/local rate limit, missing/invalid credentials, bad/oversize images, empty or malformed results, network outage, cancellation, and timeouts have localized Korean and Simplified Chinese fallback messages. Raw provider errors are never sent to clients or logs.
- Sharp operation caching is disabled. Photos exist in transient memory only: no application disk writes, request/access logs, photo persistence, result-history database, or analytics. Memory is released by normal garbage collection, not certified secure erasure. Inventory contains only explicitly saved fields.

## Google privacy and official references

The bilingual consent screen explains external Google processing, unpaid-service product improvement and possible human review, and 55-day abuse-monitoring retention. That period is **not** a promise that all provider data is deleted. The app cannot guarantee external deletion. Do not submit faces, IDs, addresses, or sensitive photos.

Official references checked 2026-12-06:

- [Model ID and image input](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite)
- [Free-tier pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Unpaid-service data terms](https://ai.google.dev/gemini-api/terms)
- [Abuse monitoring and retention](https://ai.google.dev/gemini-api/docs/usage-policies)
- [Sharp default metadata removal](https://sharp.pixelplumbing.com/api-output/)

## Verification boundaries

Automated tests use generated synthetic images and mocked provider responses. They must never read `.env.local`, use personal photos, or call Google. Real-provider checks are separate, explicitly authorized, use isolated browser storage and approved non-sensitive photos, and must not be described as comprehensive accuracy validation. Current results and remaining limitations are in STATUS.md.

## Structured review and live evidence

The backend requests up to 4096 output tokens. Allowlisted, clearly separated whole foods can receive count or scallion stalk suggestions. AI amounts start as estimates. Overlap, uncertainty, repeated views and multiple photos force unknown amounts rather than sums. The app can offer a household unit separately. No inferred weights, volumes, expiry dates or freshness. Known names display in the selected language and unknown names retain their source text. Corrections trigger renewed review. Individual or batch review precedes a separate inventory save. Saved evidence excludes photos and keys.

- [Stage 3 contract and mocks](STAGE3.md) and [MAN-S3-01–14](MANUAL_TESTING.md) describe local checks.
- [LIVE-S3-01–02](MANUAL_TESTING.md) and the [closed test plan](STAGE3_LIVE_TEST_PLAN.md) record the two real trials. Both reached confirmation without saving stock. The second prefilled two eggs and one tomato, but a visible potato flagged as overlapping stayed unknown. The cause of the flag is unverified. No broad accuracy or specialized household-unit claim follows.
- These are historical results. A configured startup message does not prove current provider availability, quota or free-tier status. Use [STATUS](STATUS.md) for remaining work.

## Stage 8 recognition changes

The existing single request asks for multiple visible cues including shape, color, skin, markings and texture. If identity is ambiguous, flag uncertainty and use an unknown quantity. Omit unidentifiable objects. The schema, model, consent, quotas and validation are unchanged. A model can still confidently misclassify a food.

Changing the canonical ingredient in an AI draft shows a bilingual reminder to recheck quantity and unit. Review is required before saving. The old count may still be displayed for correction. Original evidence stays attached. Aliases and language display alone do not trigger an identity warning. Edited estimates remain estimates unless explicitly changed. Mock tests exercise this flow. No live accuracy improvement has been verified.
