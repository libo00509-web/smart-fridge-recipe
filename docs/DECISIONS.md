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
