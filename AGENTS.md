# Repository Guidelines

## Start Here: Agent Handoff

Before changing code, read these files in order:

1. `README.md` — project entry point and verified setup commands.
2. `docs/STATUS.md` — current state, validation, blockers, and the next action.
3. `PRD.md` — product requirements and acceptance criteria.
4. `docs/TASKS.md` — task IDs, dependencies, and acceptance checks.
5. `docs/DECISIONS.md` — accepted architecture choices and their reasons.

Treat repository files and actual code as shared context; do not depend on previous chat history. If documentation and code disagree, inspect the code and record the discrepancy. Current user instructions take precedence over repository guidance.

### During Work

- Claim a task by changing it to `in progress` in `docs/TASKS.md`; identify the agent/session and date. Do not assume a stale claim is still active without checking.
- Keep changes focused on the claimed task. Check `git status` before editing and preserve existing work.
- Record material product or architecture choices in `docs/DECISIONS.md`, including alternatives and consequences. Mark proposals separately from accepted decisions.
- Never describe a stub, sample result, or unconfigured integration as working functionality.
- Use concise imperative commit subjects. Do not create commits or publish changes unless authorized by the user.

### Before Handoff or End of Turn

- Update task statuses and add evidence for completed acceptance checks.
- Update `docs/STATUS.md` with completed changes, actual commands/results, unverified behavior, blockers, and a concrete next action. If interrupted, mark unfinished work explicitly.
- Keep the status file a short current snapshot; keep durable reasoning in the decision log and detailed requirements in the PRD.
- Record uncommitted changes and any running development server's command and port. Never put credentials, photo contents, or private environment values in handoff files.
- If no checks ran, say so. Do not mark a task done solely because its code was written.
- Update `README.md` when setup or commands change. Keep this guide aligned with the actual repository layout.

## Project Structure & Module Organization

The application uses React Native, Expo, and TypeScript. `src/App.tsx` is the app shell; `src/screens/` contains screens, `src/ui/` contains shared controls and design tokens, `src/state/` coordinates navigation and edits, `src/domain/` contains pure inventory/recipe rules, and `src/storage/` owns persistence. MIT Feather icons live in `assets/figma/`. Tests live in `tests/`, with browser journeys in `tests/e2e/`. See `docs/ARCHITECTURE.md` for boundaries. Avoid empty placeholder directories.

## Build, Test, and Development Commands

Use npm and preserve `package-lock.json`. Commands are defined in `package.json` and documented in `README.md`: `npm ci`, `npm run dev`, `npm run web`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm run test:e2e`. Browser tests exercise exported `dist/`, so rebuild after application changes. Add the lockfile alongside manifest changes when a commit is authorized.

## Coding Style & Naming Conventions

Use strict TypeScript, Prettier, and the Expo flat ESLint configuration. Prefer small modules and domain names such as `ingredients`, `recipes`, and `inventory`. Keep domain functions independent of React and native APIs. Reuse shared controls and colors before introducing screen-specific variants.

## Testing Guidelines

Vitest covers domain and storage behavior; Playwright covers mobile browser journeys. No coverage percentage is mandated. Add meaningful tests for new behavior and regression tests for fixes. Pass a fixed date to time-sensitive rule tests. Browser tests use isolated storage and synthetic/sample ingredients; never use personal photos or credentials as fixtures. Native devices and live provider calls require separate verification.

## Commit & Pull Request Guidelines

There is no commit history from which to infer conventions. Use concise, imperative commit subjects, such as `Add ingredient inventory model`. Keep changes focused. Pull requests should explain the problem, summarize the solution, link relevant issues, and report validation performed. Include screenshots for visible interface changes and explicitly identify checks that could not be run.

## Security & Configuration

Never commit credentials or local secrets. If configuration is introduced, provide sanitized examples and document required environment variables.
