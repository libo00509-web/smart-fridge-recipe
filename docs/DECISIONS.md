# Decision log

Record material decisions here with date, status, reason, and consequences. Add a new entry when superseding a decision rather than silently rewriting its history. Small implementation details belong in code.

## D-001 — Repository files carry project continuity

- Date: 2026-11-25.
- Status: accepted; explicitly requested by the user.
- Decision: use `README.md` as the entry point, `AGENTS.md` for agent workflow, `PRD.md` for requirements, `docs/TASKS.md` for task status, `docs/STATUS.md` for the current handoff, and this log for durable choices.
- Reason: another agent must continue without access to this conversation.
- Alternative: rely on chat history or a separate external tracker. Neither is required for this small project.
- Consequence: each handoff includes documentation maintenance; status is a snapshot, not an ever-growing transcript. Source code and actual validation take precedence over stale progress claims.

## D-002 — Expo, React Native and TypeScript for the initial client

- Date: 2026-11-25.
- Status: accepted for initial implementation following the recommended stack and the user's authorization to start.
- Decision: build one client with browser, iOS, and Android support. Validate the mobile browser demonstration first, then test native devices when available.
- Reason: the user wants a mobile app; the existing PRD asks for a mobile-friendly web class demonstration. Expo supports both targets while keeping a shared application/domain layer.
- Alternatives: Flutter requires Dart; separate native apps duplicate initial effort; a web-only framework narrows the mobile path.
- Consequence: translate Figma's web reference code into React Native components, shared styling tokens, and responsive layouts. Native availability is not proof of native-device validation.

## D-003 — Start with local inventory and no login

- Date: 2026-11-25.
- Status: accepted for MVP scope.
- Decision: store one person's inventory on the current device/browser. Defer Supabase, accounts, synchronization, and notifications.
- Reason: the checked-in PRD explicitly calls for same-browser persistence without login and excludes accounts/sync. The earlier cloud-stack recommendation was an option, not an implemented dependency.
- Alternatives: introduce Supabase Auth/database/storage immediately.
- Consequence: disclose local-only storage and possible loss if app/browser data is cleared. Browser and native inventories are separate. Hide storage behind a small module to permit future migration.

## D-004 — AI proposes ingredients; application rules control inventory and recipes

- Date: 2026-11-25.
- Status: accepted; required by the PRD.
- Decision: recognition produces editable proposals only. Users confirm names/quantities/dates before inventory changes. Use curated recipes and deterministic eligibility/ranking; confirm deductions after cooking.
- Reason: images cannot reliably establish weights, hidden items, or expiration dates. Recommendations must enforce user restrictions consistently.
- Alternatives: automatic inventory writes or AI-generated recipes.
- Consequence: manual entry is a first-class path. Use only compatible units, exclude past-date stock from matching, preserve separate batches, and test hard filters. AI provider selection and retention disclosure remain pending.

## D-005 — Keep the first workflow navigation in one controller

- Date: 2026-11-25.
- Status: accepted for this implementation increment.
- Decision: use a typed screen-state controller and separate screen modules instead of adding Expo Router immediately.
- Reason: the initial workflow has seven screens, no deep-link requirement, and no account routing. This reduces initial setup while keeping screen code separate from domain rules.
- Consequence: `src/App.tsx` selects screens; `src/state/useFridge.ts` owns navigation and temporary edits. Device back and in-app back actions are supported. Browser URL history/deep links are not implemented; revisit Router when those become requirements.

## D-006 — Make the first runnable increment usable without an AI account

- Date: 2026-11-25.
- Status: accepted implementation boundary; provider selection remains open.
- Decision: implement local camera/gallery selection, manual entry, and clearly labeled sample review now. Do not transmit images or fabricate recognition results.
- Reason: no provider credentials or retention configuration have been supplied, while the manual inventory/recipe journey can already be tested.
- Consequence: MVP-07 and final MVP acceptance remain unfinished. The next agent must implement a real server-side provider integration and its disclosure before claiming photo recognition works. Physical-phone verification remains separate from browser verification.

## D-007 — Public repository boundaries for local tooling and asset provenance

- Date: 2026-12-04.
- Status: accepted; explicitly authorized by the user for pre-commit cleanup.
- Decision: keep local agent/editor directories, private configuration, credentials, caches, and generated output outside Git and relevant code/format scans. Preserve root `AGENTS.md`, application code, tests, shared configurations, local SVG assets, and project documentation.
- Reason: local agent tools added 198 unrelated files and caused whole-repository checks to scan third-party tooling. A public repository also does not need private Figma source identifiers or temporary asset download URLs.
- Consequence: `.gitignore`, `.prettierignore`, and ESLint have explicit exclusions without disabling application/test rules. The asset manifest retains the prototype name, Figma attribution, local filenames, dimensions, and SHA-256 hashes. README and STATUS omit private design access references. No agent directory is deleted or edited, and no SVG or application behavior is changed. This cleanup does not authorize paid services, staging, commits, or publishing.

## D-008 — Local, consented Gemini ingredient proposals

- Date: 2026-12-06.
- Status: accepted; user authorized this integration after successful real API feasibility tests. Supersedes D-006's unconnected-provider boundary for the Mac browser only.
- Decision: Node 24/TypeScript HTTP backend bound to 127.0.0.1:8787, fixed `gemini-3.5-flash-lite`, key read only from root `.env.local`. Expo dotenv loading is disabled for web/dev/build. Use built-in fetch and Sharp, not an AI SDK or hosted service.
- Reason: protects the key while keeping setup small and using the user's existing free project. Sharp decodes, bounds pixels, reencodes and strips metadata server-side; browser canvas also strips metadata before local transmission.
- Alternatives: direct frontend calls expose the key; cloud hosting is outside current scope; Ollama would add model downloads and pressure the 8GB Mac. Native/LAN access requires a separately designed secure transport and physical-device verification.
- Consequences: exact loopback origins/Host checks, explicit consent header/body, bounded body/images, one active request, five attempts/minute and forty/day per process (UTC day; restart resets local counters), provider timeout and no automatic retry/paid fallback. Google remains authoritative for project quotas and billing tier; the server cannot independently verify billing state.
- Results contain Korean names/uncertainty only. AI drafts have explicit origin and require manual quantity/unit review; dates remain blank. Samples retain separate labels. Uncertain results remain visibly marked. Model uncertainty is not a calibrated probability or proof of accuracy.
- Privacy: disclose Google's unpaid-service product-improvement/human-review policy and 55-day abuse-monitoring retention, without promising provider deletion. App/backend do not persist images; blob references are released after processing or cancellation. Cancellation cannot retract a photo already received by Google. See RECOGNITION.md for official references.

## D-009 — Preserve baseline PRD and record next-phase requirements separately

- Date: 2026-12-07.
- Status: accepted documentation/scope decision, explicitly requested by the user; future implementation choices remain proposals.
- Decision: preserve original PRD.md and checkpoint f627a2b. Record the six user-confirmed AI browser passes separately from prior agent tests, and document the nine future outcomes in NEXT_PHASE_REQUIREMENTS.md with task dependencies and acceptance checks.
- Scope evolution: future user-reviewed AI quantity/everyday-unit proposals extend D-008's current name-only boundary and the PRD's initial 개/g/ml unit scope. They do not change the current implementation or authorize fabricated exact measurements, hidden inventory, dates, freshness, or automatic inventory writes. Conversion policy, approved unit vocabulary and migrations remain undecided.
- Localization requirement: Korean and Simplified Chinese must cover UI, ingredient/unit display, recipes/instructions, notifications/status and errors, with persisted language preference and invariant inventory/matching outcomes. Stable language-independent identities are a proposed approach; no storage/schema architecture is accepted or implemented here.
- Sequence: define units/identity and their domain semantics before integrating quantity suggestions and recipe expansion. Simplified/batch review, licensed suitable Figma templates and actual physical-device camera/recognition tests remain planned. Home-screen installation and final deployment are explicitly reserved for the last separately authorized phase.
- Alternatives: rewrite the baseline PRD, treat plans as completed features, or begin installation/deployment now. Rejected to preserve history, test evidence boundaries and the user's documentation-only scope.
- Consequences: only project documentation changes in this task. Manual fallback, server-only credentials, consent, free-tier use, review before save, data integrity and existing Git history remain protected. No new feature implementation, UI/Figma editing, API call, paid connection, staging, commit or push is authorized.

## D-010 — Stage 1 v2 model with a fail-closed legacy adapter

- Date: 2026-12-07.
- Status: accepted implementation of the user's approved Stage 1 only.
- Decision: separate canonical v2 quantity/unit/ingredient modules from the existing screen-facing model. Persist v2 under a new key, retain v1 bytes, serialize operations in this app instance and verify writes. No implicit unit conversions. Stable IDs and original custom names are separate from translated labels.
- Alternatives: extend the existing unit dropdown now (premature UI/domain change), turn unknown into zero (false stock and deletion risk), filter unsupported rows (data loss), or overwrite v1 in place (no preserved original). Rejected.
- Consequences: confirmed/estimated/unknown and all twelve units are supported by the v2 model/API, while current UI and recipe rules still operate through the legacy confirmed-count/g/ml adapter. Rich records fail closed on the old screen path, including whole-list saves, until Stage 2 supports them. Estimated values are never upgraded by serialization; legacy confirmed values are prior user records, not physical measurements.
- Migration keeps batch IDs, amounts, dates and exact custom spelling. Empty v2 is authoritative; corrupt v2 is not a reason to auto-import stale v1. Unknown fields/ID inconsistencies are errors rather than silently stripped. The separate existing explicit reset action intentionally writes empty v2 and preserves v1.
- Limits: no cross-tab compare-and-swap or reverse migration; old clients' later v1 edits are not synchronized. Household compatibility requires an agreed shared basis, without deriving physical conversions. These helpers are not yet used by matching/deductions. Korean label metadata prepares for i18n but does not implement language switching. See INVENTORY_V2.md.

## D-011 — Stage 2 canonical inventory with qualitative recipe verification

- Date: 2026-12-08.
- Status: accepted implementation of user-authorized Stage 2; supersedes D-010's legacy-screen runtime boundary while preserving that adapter API.
- Decision: use canonical v2 throughout active screens, preserve precision/source/unit/ingredient IDs, add natural quantity choices and all twelve units, and introduce conservative stable-ID matching plus snapshot-validated usage. Preserve v1 backup/schema, original PRD, existing visual style and fifteen recipe IDs.
- Recipe policy: retain metric catalog; add separately authored household serving variants rather than invented conversions. Household sizes/vessels have no automatic common basis; show verification and let the user confirm this recipe's sufficiency only. Confirmation is ephemeral and bound to inventory/servings/mode; it never creates exact stock or bypasses allergies, diet, time or expiry.
- Recommendation policy: distinguish sufficient/insufficient/verify/unavailable. Normal candidates permit at most two definite missing names and separately label pending amounts; available-only requires no shortage/pending. No exact shopping deficit is displayed when unknown/estimate/incompatible stock might contribute. Confirmed usable partial stock can retain expiry priority; unchecked estimates cannot.
- Deduction policy: auto-propose only compatible confirmed quantities by dated batch; otherwise require manual actual usage in the stored unit. Estimates remain estimates after arithmetic; unknown is never zero. Explicit actions allow keeping stock, recording an unknown remainder or marking all used/discarded. Validate stale/duplicate/overdraw cases atomically and guard full-list storage writes with an expected snapshot (not a cross-tab transaction).
- Alternatives: project richer data through the numeric adapter, assume grams per package, use estimated values as exact coverage, or leave a known original number after unknown partial use. Rejected for data loss/false sufficiency. Do not generate recipes or add Stage 3 quantity/batch behavior.
- Consequences: core legacy modules/canonical schema, provider prompt, dependencies, Figma assets and style tokens stay unchanged. Custom original case now displays as entered. Full bilingual labels, household cooking validation, physical devices and stronger multi-client storage synchronization remain unverified/deferred. See STAGE2.md.

## D-012 — Conservative count proposals, separate batch review and persistent evidence

- Date: 2026-12-08.
- Status: accepted implementation of explicitly authorized Stage 3; supersedes D-008's names-only output and D-011's no-batch boundary for this scope only.
- Decision: structured Korean count proposals for allowlisted separated whole ingredients, validated on backend and frontend. Visible/approximate count suggestions prefill estimated; uncertain identity, overlap, repeated names or multi-photo inputs produce unknown amounts. Registry recommendations supply editable household units for other foods without assigning a number. No exact weight/volume/date/freshness inference or automatic unit conversion.
- Alternatives: summing counts across photos, guessing package contents, promoting AI counts to confirmed on review, or relying solely on prompt instructions. Rejected because structural validation cannot prove visual identity/count accuracy. Multi-photo totals are intentionally unavailable until manually supplied.
- Review: batch validation does not skip invalid rows; explicit acknowledgment covers uncertainty/overlap/duplicate risks, including existing same-name stock. Review and save are separate actions; edits invalidate review. Individual review/manual/sample paths remain. No auto-merge into inventory; one snapshot-guarded save and lock retain prior safety.
- Evidence: optional quantity.ai retains original sanitized name/count/type/unit/flags/photo indices; no photos/URLs or secrets. ai source applies to unchanged accepted suggestions; manual correction/usage retains history without upgrading precision. Existing data remains readable; prior clients fail closed on new metadata, so no safe reverse migration is promised.
- Consequences: Stage 2 matching/servings/deductions stay unchanged and require sufficiency checks for estimates. Stable IDs prepare for future Korean/Simplified Chinese display and persisted language preference, still not implemented. All tests use mocks; live structured-output/count accuracy and real devices remain unverified. No real API, paid service, dependency upgrade, original PRD edit, commit, push, deploy or Stage 4 authorized. See STAGE3.md.

## D-013 — Accept Stage 3 MVP with explicit live-count limitations

- Date: 2026-12-14.
- Status: accepted; user explicitly accepted current Stage 3 as an MVP milestone after reviewing both live results.
- Decision: core functionality and safety workflow pass; real quantity recognition is partially passed. Accept the current version for checkpoint preparation without changing the failed potato expectation, recognition logic, safety rules or original PRD.
- Evidence: MAN-S3-01–14 user-confirmed mock passes, automated regressions and LIVE-S3-01–02. The second real photo correctly prefilled eggs/tomato but left potato unknown under an overlap flag. Two real requests exhausted; no additional live calls or inventory writes authorized.
- Follow-up: retain potato missed-prefill, potentially over-conservative overlap classification, broader automatic-count ingredient coverage and real verification of ingredient-specific household units as future quality work under MVP-32. Causes remain hypotheses. Full Korean/Simplified Chinese switching and persisted preference remain MVP-23; no Stage 4 begins.
- Consequence: user accepts a useful estimate assistant with mandatory review/manual fallback, not guaranteed complete counting or broad live accuracy. Do not weaken safety to force a number or hide partial test outcomes. This authorizes review/tests/documentation only; wait for separate Git commit authorization and never push implicitly.

## D-014 — Separate language from inventory identity (accepted 2026-12-14)

Use Korean source strings and parameterized Simplified Chinese resources in `src/i18n/messages.ts`. Keep display formatting in `format.ts` and normalize known bilingual inputs in `input.ts` before existing domain validation. Preserve existing custom identities. Persist only the locale in `smart-fridge.language.v1`. Rewriting stored names on switch would risk changing matching and AI evidence. Source copy edits require corresponding resource and placeholder checks. Expose the same allergy selection through both web aria-checked and native accessibilityState.

## D-015 — Classroom recipe library (accepted 2026-12-15)

The user reduced Stage 5 to the existing 15 dishes. Keep recipe and portion definitions untouched. Separate browsing labels and local image references use stable IDs. Seven Chinese-style and seven Korean-style dishes are editorial groups. Milk scrambled eggs appear only under All as general home cooking.

Reuse the diet, allergy and avoidance predicate from recommendations. Browsing ignores ranking, available-only, time and top-three restrictions. The library opens the existing detail view, omits recommendation claims, and blocks cooking with missing items or outstanding quantity checks. Recommendation behavior and the final explicit deduction step are unchanged.

Original AI illustrations replace external image hosting. See the [asset record](../assets/recipes/manifest.json) for generation, processing and rights basis. The shared renderer uses a local icon if loading fails. Images illustrate appearance only. Use the ingredient list for restrictions and portions.

## D-016 — Recipe-led visual refresh (accepted 2026-12-15)

The selected Figma reference is Recipe Food App (Community), cover credit @designdri.id. Reviewed Home 1:147, category 1:826 and detail 1:571. Reference only. No template artwork, icons or font binaries imported. Use system Korean and Chinese fonts, existing attributed SVGs and the 15 locally illustrated dishes.

A spacing-only pass would leave the reference's image hierarchy absent. Use paprika titles (#AA3623), sage cards, gold ranks and numbered steps, peach image backgrounds and mint actions. Home highlights a dish and two shortcuts. Photo review emphasizes the preview. Ingredient review keeps a compact pending badge, explicit risk checks and separate saving. Inventory and usage review group quantities around their actions. Recommendations scroll to results. Library rows place images on the left. Details use a large photo, curved white panel and responsive ingredient layout.

Preserve the existing navigation, dietary checks, quantity verification and deduction rules. No template-only features. On SVG load errors use localized text with accessible button labels retained. Silent rendering faults may still need device-specific investigation.

## D-017 — Cream and apricot styling (2026-12-15)

The user retained D-016's layout and photos and replaced its palette and heavy weights. Use cream pages, warm neutral cards, apricot controls and dark brown text. Keep warning and expiry colors distinct. Use local PingFang SC or Apple SD Gothic Neo by locale, with installed Noto and platform fallbacks. No font files or network fonts. Body 400, buttons 500, headings 500–600. The user approved the final look in the running browser app on 2026-12-15.

## D-018 — Targeted local hardening (2026-12-15)

Keep Expo 58 and its supported fingerprint range. Apply two compatible lock updates and defer the remaining matcher chain rather than force an incompatible override. Share image signatures and size limits across the local client and server. Validate actual decoded format on the server, preserve explicit consent and require manual inventory review. Use a single macOS client launcher with dotenv and client-variable inlining disabled. Keep server configuration separate. See [evidence and deployment gates](SECURITY.md).

## D-019 — Main ingredient relevance and safe quantity review (2026-12-15)

Keep time, diet, allergy, exclusion and expiry checks. A recipe must share a non-expired main ingredient with stock. The ingredient list excludes assumed staples by construction. Empty inventory can still browse the catalog. Ordinary recommendations permit at most two confirmed shortages including insufficient amounts. Strict mode permits neither shortage nor pending amount.

Rank ready matches first. Within each group use 60 × mean confirmed coverage + 40 × share of main ingredient names present + 15 × eligible use-soon names − 10 × missing names − 3 × pending names. Resolve ties by fewer shortages, shorter time and stable ID. These are design weights, not confidence estimates. Unconfirmed names earn relevance only. Partial confirmed quantities contribute proportionally. Previously unrelated dishes could tie with all-pending dishes. Do not count estimates as sufficient to improve ranking.

Show both pending and missing counts. Empty results can describe a nearby eligible dish without listing it as a strict match. Suggest another portion mode for that example only when it independently passes. Keep confirmation tied to the original mode, recipe, servings and stock. Add only tomato-potato and potato-pan with separate one-serving portions. No implicit unit conversions or automatic deductions.

## D-020 — Web delivery from the public release (2026-12-15)

Accepted. Develop from the sanitized release a5a2f43. Never merge private local main. Retain Expo Web and generate the home-screen metadata after export. Use Vercel Hobby and a future Supabase Free anonymous session with RLS instead of native packaging, registered accounts or shared inventory. This stage keeps storage local and disables recognition outside the approved loopback origins. A later authenticated, rate-limited cloud service must support real phone recognition for eligible classroom users. Public environment metadata cannot grant this permission. No service worker or offline guarantees.

## D-021 — Separate opt-in inventory stores (Stage 10.3)

Use the official Supabase JS client on configured HTTPS and anonymous Auth with owner-only RLS. Keep the existing local adapter independent. An owner-bound V2 snapshot with revision checks makes a full cooking deduction atomic without duplicating matching rules in SQL. Reject blind upserts, background imports, privileged client keys and automatic replay. The tradeoffs are a bounded row size, manual review after conflicts and no recovery after losing anonymous credentials. See [setup and evidence](SUPABASE.md).

## D-022 — Require CAPTCHA before public deployment (2026-12-16)

Accepted. Keep the existing signup limit and require a working CAPTCHA before public deployment. Prefer Cloudflare Turnstile Free. An IP limit alone cannot distinguish automated account creation from students on a shared network. Enabling enforcement before the client supplies a token would block new users. Implementation and activation remain pending under MVP-47.

## D-023 — Separate classroom grants from anonymous inventory

Accepted for Stage 10.4. Use the caller's verified JWT and a dedicated server proof with a private transaction lock. Avoid a general service-role credential or per-instance counters that reset on cold starts. Reject recognition on gate failures and keep inventory independent. The operator must approve each eligible session and verify real CAPTCHA enforcement. [Limits and tradeoffs](CLOUD_RECOGNITION.md).
