# Smart Fridge Recipe

A Korean-language ingredient inventory and recipe app based on the existing Figma prototype. The first release focuses on one person's inventory and a complete add → review → recommend → cook → update journey.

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

Working paths include manual entry, review of explicitly labeled sample data, inventory editing/use/disposal, 15 curated Korean recipes, dietary settings, recipe details, and confirmed post-cooking deductions.

Camera/gallery selection is implemented, but **real AI recognition is not connected**. Photos are not sent to an external provider. The UI explains this and keeps manual entry available. Physical phones have not been tested. This is a runnable first increment, not the completed photo-recognition MVP.

## Setup and validation

Use Node.js 24 and npm 11 (the versions used for validation):

```sh
npm ci
npm run web
```

Expo prints the browser address. For a phone, run `npm run dev` and open the project in a compatible Expo Go installation on the same network. `npm run ios` and `npm run android` require local platform tools and simulators/emulators. These native paths are configured but not device-tested.

| Command                | Purpose                                     |
| ---------------------- | ------------------------------------------- |
| `npm run typecheck`    | Check TypeScript                            |
| `npm run lint`         | Check code conventions                      |
| `npm run format`       | Format source and documentation             |
| `npm run format:check` | Check formatting without rewriting          |
| `npm test`             | Run deterministic domain/storage tests      |
| `npm run build`        | Export browser app into `dist/`             |
| `npm run test:e2e`     | Run mobile browser journeys against `dist/` |

Run `npm run check` for type, lint, formatting, and unit checks together. Build before browser tests. Playwright uses locally installed Google Chrome and starts a Python 3 server on `127.0.0.1:8081` when needed. If Chrome is unavailable, install Playwright Chromium with `npx playwright install chromium` and remove `channel: 'chrome'` from `playwright.config.ts`. Build artifacts and test reports are ignored by Git. Early review screenshots are omitted from this release history.

No environment variables, paid services, or API keys are required for the current demo. Future provider secrets must stay on a server, outside the mobile/web bundle.

## Quick demonstration

The user has confirmed ten manual browser scenarios passed, including inventory, recommendations, dietary filters, quantity handling, cooking deductions, and refresh persistence. See the [manual testing report](docs/MANUAL_TESTING.md), recorded 2026-12-04. Real AI recognition, actual recipe images, UI/UX improvements, investigation of intermittent missing icons, and physical-device testing remain outstanding; see [the task board](docs/TASKS.md).

1. Open the app and choose **샘플 식재료로 체험하기**.
2. Press **확인 완료** for each sample ingredient, then **재고에 추가**.
3. Choose **레시피 추천받기**, set preferences, and request recommendations.
4. Open a recipe, follow the steps, and press **조리 완료**.
5. Review quantities and press **재고 업데이트**. Refreshing retains the updated inventory.

Manual entry is available from **식재료 직접 입력**. Dates use `YYYY-MM-DD` and are optional. Clearing app/browser data removes inventory; each device/browser has its own inventory.

## Picking up work

Read `AGENTS.md`, then the current status, requirements, tasks, and decisions. Claim the next task before editing. At handoff, update the status and task evidence so the next person or agent can continue without the original conversation.

Local agent/editor tooling, private configuration, credentials, caches, and generated output are excluded from Git. Shared source, tests, root `AGENTS.md`, and project configurations remain eligible and checked. Local agent directories are also excluded from Prettier/ESLint; do not vendor those directories into the MVP commit. Environment/credential examples must contain placeholders only, and secrets must never be embedded in source files.

The public asset manifest retains attribution and local asset hashes/dimensions without private Figma links or temporary download URLs. Staging, committing, pushing to GitHub, and connecting paid services require the user's approval.
