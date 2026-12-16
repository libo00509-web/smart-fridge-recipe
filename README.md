# Smart Fridge Recipe

**웹 앱 열기 · 打开正式应用**　<https://smart-fridge-recipe.vercel.app>

**냉장고에 있는 식재료로 오늘 만들 수 있는 요리를 찾아보세요.**

**用冰箱里现有的食材，看看今天能做什么菜。**

**Final course submission · 16 December 2026.** Smart Fridge Recipe helps one person track ingredients, find meals that fit their time and dietary needs, and confirm what they used. Open the Korean or Simplified Chinese web app on a phone or computer. The live classroom demonstration and a real Gemini ingredient recognition test on a phone were completed on 16 December 2026.

[课堂演示操作卡](docs/CLASS_DEMO.md) · [Verification and open work](docs/STATUS.md) · [Original PRD](PRD.md) · [Recognition and privacy](docs/RECOGNITION.md)

## Try the browser demo

On the [live site](https://smart-fridge-recipe.vercel.app), choose **이 기기의 재고 사용 / 使用本机库存** for a quick walkthrough without an account, API key or photo upload. Choose **샘플 식재료로 체험하기 / 使用样本食材体验**. Review the three rows, choose **전체 확인 완료 / 全部确认完成**, then **재고에 추가 / 添加到库存**. Request recommendations with the default metric portions and open **대파 두부볶음 / 大葱炒豆腐**. Review usage before saving a deduction. To explore without adding anything, choose **전체 레시피 보기 / 浏览全部菜谱** from Home.

| Home                                                                                 | Sample review                                                                     | Inventory                                                                       |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Korean home with camera, manual entry and library](docs/screenshots/01-upload.png) | ![Sample quantities awaiting confirmation](docs/screenshots/06-sample-review.png) | ![Three ingredients and a use-soon reminder](docs/screenshots/02-inventory.png) |

| Recommendations                                                                        | Recipe and portions                                                  | Confirm actual usage                                                       |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![Ranked suggestions with dish illustrations](docs/screenshots/03-recommendations.png) | ![Scallion tofu with matching stock](docs/screenshots/04-recipe.png) | ![Editable deduction before saving](docs/screenshots/05-confirm-usage.png) |

| 한국어                                                       | 简体中文                                                                  | 中文菜谱详情                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Korean recipe library](docs/screenshots/07-library-ko.png) | ![Same library in Simplified Chinese](docs/screenshots/08-library-zh.png) | ![Tomato and eggs with missing stock and cooking disabled](docs/screenshots/09-detail-zh.png) |

| Photo preview                                                                     | Cooking steps                                           | 简体中文首页                                     |
| --------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------ |
| ![Local illustration as a preview fixture](docs/screenshots/10-photo-preview.png) | ![Numbered instructions](docs/screenshots/11-steps.png) | ![Chinese home](docs/screenshots/12-home-zh.png) |

These 12 screenshots were regenerated for the Stage 9 release at 390 × 844 CSS pixels with Feather Icons. They document the Stage 9 browser interface before the cloud storage selector was added. The preview uses the bundled tomato and egg illustration. Captured from the local web export in an isolated Chrome session using empty or built-in sample inventory. No live recognition, personal photos or saved user inventory appear here.

## What works

- **Photos and review.** Take or select up to four ingredient photos. With your consent, the hosted app sends them through a Vercel server function to Google Gemini. Check the names, edit amounts and units, add missed ingredients or remove mistakes. Confirm individually or in a batch before saving.
- **Classroom access.** Live recognition requires a temporary grant for the current anonymous cloud session and is subject to per-user, shared and provider limits. Without a grant, use **식재료 직접 입력 / 手动输入食材**, try the sample or browse all 17 dishes. Use only non-sensitive photos. See [privacy and access](docs/CLOUD_RECOGNITION.md).
- **Quantities.** Confirmed, estimated and unknown amounts support 개, 모, 대, 봉, 팩, 줌, 조각, 컵, 큰술, 작은술, g and ml. Gemini can misidentify foods, miscount them or leave amounts unknown when items overlap. Review each suggestion, correct the count or keep it unknown. No inferred weights, dates or freshness. Household recipe portions are independently authored.
- **Inventory.** Choose device storage or an anonymous Supabase cloud inventory. Cloud mode restores saved entries after refresh in the same browser session. It does not import local entries. Edit batches, record partial use or disposal and track optional dates. Today through three days ahead gets priority. Past-date stock stays visible but is excluded from matching. Dates cannot guarantee food safety.
- **Recommendations.** Allergies, avoided foods, diet and time filter candidates before ranking. Choose servings and metric or household portions. Only dishes sharing at least one usable main ingredient appear. Ready dishes rank first. Missing and unverified quantities are shown separately. Strict mode requires both counts to be zero. For count-based inventory try household portions. Browse the library for inspiration without stock. Water, salt and cooking oil are the only assumed staples. Verify uncertain amounts before cooking. Review deductions before stock changes.
- **한국어 / 简体中文.** Korean is the default. Switch languages on screens and sheets. Labels, privacy and errors, catalog ingredients, units, recipes and instructions follow the preference. Known bilingual inputs share IDs. Custom names and unknown names retain their text. Language and inventory persist separately in the same browser profile and origin. Diet settings last for the session. Choose [anonymous cloud inventory](docs/SUPABASE.md) explicitly. No cross-device sync. Clearing browser data can remove local inventory or access to the anonymous session.

## The 17 illustrated recipes

Browse all dishes even with an empty fridge. Allergy, avoidance and diet filters still apply. The categories are for navigation. Milk scrambled eggs appear only under All. The [17 local WebP illustrations and source record](assets/recipes/manifest.json) use AI-generated examples, each 800 × 600. The cards and details use the same assets without a remote image host.

| 中餐 · 중식                       | 韩餐 · 한식                    |
| --------------------------------- | ------------------------------ |
| 大葱炒豆腐 · 대파 두부볶음        | 豆腐鸡蛋汤 · 두부 달걀국       |
| 大葱炒鸡蛋 · 대파 달걀볶음        | 土豆炒洋葱 · 감자 양파볶음     |
| 番茄炒鸡蛋 · 토마토 달걀볶음      | 蘑菇炒豆腐 · 두부 버섯볶음     |
| 鸡蛋炒饭 · 달걀 볶음밥            | 西葫芦炒洋葱 · 애호박 양파볶음 |
| 胡萝卜洋葱炒饭 · 당근 양파 볶음밥 | 圆白菜鸡蛋饼 · 양배추 달걀전   |
| 蒜香西兰花 · 브로콜리 마늘볶음    | 土豆大葱汤 · 감자 대파국       |
| 鸡肉炒圆白菜 · 닭고기 양배추볶음  | 黄瓜拌豆腐 · 오이 두부무침     |
| 番茄炒土豆 · 토마토 감자볶음      | 韩式煎土豆片 · 감자부침        |

**家常菜 · 가정식** — 牛奶炒蛋 · 우유 스크램블에그

## Web app build

The live app uses Expo Web and Vercel Node Functions. Vercel installs with `npm ci`, runs `npm run build` and serves the exported `dist/` alongside the configuration and [recognition endpoints](docs/CLOUD_RECOGNITION.md). The build includes the manifest, safe-area metadata and [original fridge icon](public/icons/fridge-512.png). On iPhone, use Safari → Share → Add to Home Screen. Browser and standalone sessions may have different anonymous identities.

Supabase provides anonymous sign-in and per-user inventory storage with row-level security. Cloudflare Turnstile protects new anonymous signups. The public site does not grant AI access automatically. A local static server runs the device-only walkthrough without these cloud services.

## Run locally

The classroom setup uses macOS, Node.js 24 (verified with 24.11.1), npm 11 (11.6.2), Python 3 and Google Chrome. The app uses Expo, React Native and TypeScript. Run commands from the repository root. Install and build in advance while online for a fresh checkout. The ignored `dist/` directory is generated locally.

```sh
npm ci
npm run build
```

**Frontend.** With the current export ready, start only the static server.

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8081](http://127.0.0.1:8081). Keep the same address for stored data. For development instead, run `npm run web -- --port 8081` and open [http://localhost:8081](http://localhost:8081). Use one frontend at a time. Stop an owned process with Ctrl+C. Rebuild after application changes.

Use the documented npm commands on macOS. They route Expo through `npm run client --` to remove inherited Gemini credentials, disable automatic dotenv loading and disable public client variable inlining. Direct Expo commands and outside build services bypass this wrapper.

**Optional local recognition on Mac.** In the project root, provide `GEMINI_API_KEY` privately in `.env.local` using the variable name in [.env.example](.env.example). Use a verified unbilled project. Never publish the file, print the value, embed it in the browser or use an `EXPO_PUBLIC_` variable. In a separate terminal at the same root run:

```sh
npm run server
```

The local backend binds to `127.0.0.1:8787` and reads the key on startup. Restart it after changing the file. A configured message does not verify credentials or billing. The web client requires port 8081 on localhost or 127.0.0.1. Use only non-sensitive images with consent and a separate authorization for live requests. Network or quota failure leaves manual entry and samples available. See [privacy, limits and fallback](docs/RECOGNITION.md).

## Verification and remaining work

The owner confirmed the [live classroom demonstration and phone test](docs/MANUAL_TESTING.md#stage-105-course-demonstration) on 16 December 2026. Earlier evidence includes [visual acceptance](docs/MANUAL_TESTING.md#stage-6-visual-review), [Stage 7 Mac security acceptance](docs/MANUAL_TESTING.md#stage-7-local-security-acceptance) with 267 checks and [Stage 8 recommendation acceptance](docs/MANUAL_TESTING.md#stage-8-real-use-follow-up).

The table records the **Stage 8 regression suite**. Later [cloud and deployment checks](docs/STATUS.md) were targeted and may overlap with this suite.

| Command                                                     | Recorded result                                  |
| ----------------------------------------------------------- | ------------------------------------------------ |
| `npm run typecheck`, `npm run lint`, `npm run format:check` | Passed                                           |
| `npm test`                                                  | 237 unit, storage and backend checks in 11 files |
| `npm run build`                                             | Web export passed                                |
| `npm run test:e2e`                                          | 39 Playwright Chrome journeys against the export |
| **Total automated cases**                                   | **276 / 276**                                    |

`npm run check` combines type checking, lint, formatting and unit tests. Build before browser tests. Playwright uses local Chrome, synthetic or sample data and mocked AI. [User acceptance](docs/MANUAL_TESTING.md) includes five Stage 4 and six Stage 5 checks. Two separately authorized Stage 3 photo trials showed working review and safety controls with partial count accuracy. A visible potato flagged as overlapping was left unknown.

The three-minute first-use target has no recorded timing. Standalone iPhone installation, wider device coverage and the cause of intermittent missing icons remain unverified. Stage 7 cleared the critical dependency finding. The last recorded audit still had three moderate findings on the Expo fingerprint path. See [security notes](docs/SECURITY.md) and [post-class maintenance](docs/POST_CLASS.md).

## Project records

- [Original requirements](PRD.md), [subsequent scope](docs/NEXT_PHASE_REQUIREMENTS.md), [task board](docs/TASKS.md) and [decisions](docs/DECISIONS.md)
- [Architecture](docs/ARCHITECTURE.md), [inventory migration](docs/INVENTORY_V2.md), [matching and deductions](docs/STAGE2.md) and [AI review](docs/STAGE3.md)
- [Agent handoff](AGENTS.md) and [Feather Icons](assets/figma/manifest.json) ([MIT license](assets/figma/LICENSE.txt)). The release retains legacy filenames for compatibility.

Keep personal photos, local tooling, keys, inventory exports, caches and build outputs out of Git. Staging, commits, publishing, paid services and further live tests require explicit approval.
