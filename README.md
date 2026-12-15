# Smart Fridge Recipe

A Korean and Simplified Chinese ingredient inventory and recipe app based on the existing Figma prototype. The first release focuses on one person's inventory and a complete add → review → recommend → cook → update journey.

Use 한국어 or 简体中文 on any screen or sheet. The app defaults to Korean and remembers the language separately from stock. Known ingredient names support either language. Custom and unrecognized names retain their original text. No backend is needed to try the sample flow.

## Project map

| File                                   | Purpose                                                 |
| -------------------------------------- | ------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                 | Instructions for every agent working in this repository |
| [docs/STATUS.md](docs/STATUS.md)       | Current progress, blockers, validation, and next action |
| [PRD.md](PRD.md)                       | Product requirements, rules, and acceptance criteria    |
| [docs/TASKS.md](docs/TASKS.md)         | Work items and completion criteria                      |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Architecture and product decisions                      |

## Design

Source prototype: **AI Smart Fridge Web Service**, designed in Figma. Feather SVG attribution is recorded in `assets/figma/manifest.json`. Private design links, file/node identifiers, and temporary download URLs are intentionally omitted from this public repository.

The design contains photo selection, ingredient review/manual entry, inventory/editing, recipe recommendations/diet settings, recipe details, and post-cooking confirmation, including failure and empty states. Preserve the Korean copy, mint accents, and form/card structure when implementing responsive layouts.

See [Code structure](docs/ARCHITECTURE.md) for module responsibilities and data flow.

## Implementation

React Native, Expo, and TypeScript, with browser support for the class demonstration and native configuration for iOS/Android. Inventory uses local device storage without login. Cloud synchronization and Supabase are deferred.

Working paths include manual entry, review of explicitly labeled sample data, inventory editing/use/disposal, 15 bilingual home recipes, dietary settings, recipe details, and confirmed post-cooking deductions.

Real Google Gemini ingredient recognition is integrated for the Mac browser through a loopback-only backend. Each submission requires explicit consent; results contain Korean names and reviewed count suggestions for allowlisted visible ingredients. Counts default to estimated; uncertain/overlapping/multi-photo amounts remain unknown, with dates blank. Explicit batch or individual review precedes a separate save. Manual input and labeled samples remain available. Physical phones and native recognition are not verified or enabled for this local-only stage. See [recognition setup and boundaries](docs/RECOGNITION.md).

## Setup and validation

Use Node.js 24 and npm 11 (the versions used for validation):

```sh
npm ci
npm run server
```

Keep that terminal open. In a second terminal in the same project:

```sh
npm run web -- --port 8081
```

Open `http://localhost:8081` in the Mac browser. If port 8081 already serves an exported `dist/`, stop that server yourself before starting Expo, or use the static-build procedure in the recognition guide. Do not accept a different Expo port: the backend allows only localhost/127.0.0.1 on port 8081. Expo prints the browser address. For a phone, run `npm run dev` and open the project in a compatible Expo Go installation on the same network. `npm run ios` and `npm run android` require local platform tools and simulators/emulators. These native paths are configured but not device-tested.

| Command                | Purpose                                           |
| ---------------------- | ------------------------------------------------- |
| `npm run server`       | Start local recognition service on 127.0.0.1:8787 |
| `npm run typecheck`    | Check TypeScript                                  |
| `npm run lint`         | Check code conventions                            |
| `npm run format`       | Format source and documentation                   |
| `npm run format:check` | Check formatting without rewriting                |
| `npm test`             | Run deterministic domain/storage tests            |
| `npm run build`        | Export browser app into `dist/`                   |
| `npm run test:e2e`     | Run mobile browser journeys against `dist/`       |

Run `npm run check` for type, lint, formatting, and unit checks together. Build before browser tests. Playwright uses locally installed Google Chrome and starts a Python 3 server on `127.0.0.1:8081` when needed. If Chrome is unavailable, install Playwright Chromium with `npx playwright install chromium` and remove `channel: 'chrome'` from `playwright.config.ts`. Build artifacts and test reports are ignored by Git. Early review screenshots are omitted from this release history.

Manual and sample modes need no key or backend. Real recognition requires a free-tier Google AI Studio key in root `.env.local` as `GEMINI_API_KEY` (see sanitized `.env.example`). Never put it in an `EXPO_PUBLIC_` variable. Do not enable billing. Only the server reads this file; web/dev/build scripts disable Expo dotenv loading. Restart the backend after changing the key. This service cannot inspect or change your Google billing tier: keep the project unbilled/free. No paid fallback or automatic retry exists.

## Quick demonstration

For a no-stock classroom tour, choose **전체 레시피 보기 / 浏览全部菜谱** on the home screen. Select all, Chinese or Korean dishes and open a card. The 15 bundled [AI-generated dish illustrations](assets/recipes/manifest.json) need no external image host or recognition API. Diet and allergy exclusions still apply. Category selection survives the return from details. Browsing does not write inventory.

The user has confirmed ten manual browser scenarios passed, including inventory, recommendations, dietary filters, quantity handling, cooking deductions, and refresh persistence. See the [manual testing report](docs/MANUAL_TESTING.md), recorded 2026-12-04. The local-browser AI integration is now implemented; wider real-photo accuracy testing, UI/UX improvements, investigation of intermittent missing icons, and physical-device testing remain outstanding; see [the task board](docs/TASKS.md).

1. Open the app and choose **샘플 식재료로 체험하기**.
2. Press **확인 완료** for each sample ingredient, then **재고에 추가**.
3. Choose **레시피 추천받기**, set preferences, and request recommendations.
4. Open a recipe, follow the steps, and press **조리 완료**.
5. Review quantities and press **재고 업데이트**. Refreshing retains the updated inventory.

Stage 2 now uses inventory v2 directly: all twelve household/metric units, approximate/unknown quantities, conservative matching, independent household serving expressions and state-preserving usage/disposal. The original v1 snapshot is retained. Current recipe count remains fifteen; Stage 3 adds editable AI count/unit suggestions, uncertainty/provenance and batch review while preserving individual confirmation. The user accepted core/safety behavior as passed and real counting as partially passed for this MVP; the conservative potato missed-prefill remains a tracked limitation. See [Stage 3 evidence and limits](docs/STAGE3.md). See [Stage 2 behavior and manual checks](docs/STAGE2.md) and [migration/rollback boundaries](docs/INVENTORY_V2.md). Household expressions are not gram conversions; changing recipe mode does not change inventory quantities.

Manual entry is available from **식재료 직접 입력**. Dates use `YYYY-MM-DD` and are optional. Clearing app/browser data removes inventory; each device/browser has its own inventory.

## Picking up work

Read `AGENTS.md`, then the current status, requirements, tasks, and decisions. Claim the next task before editing. At handoff, update the status and task evidence so the next person or agent can continue without the original conversation.

Local agent/editor tooling, private configuration, credentials, caches, and generated output are excluded from Git. Shared source, tests, root `AGENTS.md`, and project configurations remain eligible and checked. Local agent directories are also excluded from Prettier/ESLint; do not vendor those directories into the MVP commit. Environment/credential examples must contain placeholders only, and secrets must never be embedded in source files.

The public asset manifest retains attribution and local asset hashes/dimensions without private Figma links or temporary download URLs. Staging, committing, pushing to GitHub, and connecting paid services require the user's approval.
