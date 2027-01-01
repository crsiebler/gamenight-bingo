# Implementation plan — Private multiplayer lobby

## Objective and context

Hosts and players need consistent rounds through connection loss and recovery. [Local PRD](tasks/prd-lobby-frontend-refactor.md) · [master PRD](../design-system/tasks/prd-frontend-architecture-modernization.md) · revision 6, scope APP-008. Local comparison base — gamenight-bingo on codex/frontend-refactor at 2bbdcc6b1dec90fb86af58b2225dd408e643e895.

Preserve brand, routes, public contracts, existing supported data and security boundaries. Exclude unrelated upgrades, backend rewrites, new auth behavior, production checks, publication, deployments and changes to game or optimization rules. Keep existing work and evidence intact. No universal framework, store, form library or visual theme.

## Execution readiness

Unattended readiness: ready

**Revision 6 evidence** — Two offline runs failed different lobby tests. The presence and automatic-call tests now wait for handler registration before dispatch. Focused lint passed. Two subsequent bun run test runs each passed typecheck and 759 tests with 156 skipped. Database and multi-client checks remain separate.

**Runtime selection** — On Galena use `export PATH="$HOME/Repositories/design-system/.tools/bin:$HOME/.nvm/versions/node/v26.15.1/bin:$HOME/.bun/bin:$PATH"` for the verified npm 12.2.3 launcher, Node 26.15.1 and Bun 1.5.0. Keep retired runtimes removed.

## Galena browser verification

Only Brave and native Safari count for this refactor. Run the same safe scenarios in both at narrow and wide sizes. Record the browser version, viewport, inputs, state and result independently. Earlier browser evidence is historical and does not qualify this pair. Disable automatic fallback in the harness. Keep keyboard, focus, status, interruption, recovery, accessibility and responsive checks. Use touch, forced colors and motion settings where supported and report missing coverage explicitly. Keep secure cookies and use trusted local HTTPS for private journeys when required.

- Brave — configure Playwright with executablePath `/Applications/Brave Browser.app/Contents/MacOS/Brave Browser` and an isolated profile. Four design-system smoke cases passed on Galena with Brave 159.1.101.66. Other applications still require their own runs.
- Safari — use /usr/bin/safaridriver on loopback. Close the owned W3C session after each run. Following the approved setup Safari 27.2 passed the same four scenarios. Both browsers activated Check with Enter, exposed a visible Ready button, avoided horizontal overflow and reported zero axe violations in main on Vite and Next at 480 and 1280 CSS pixels. These results qualify the harness only.

Before running browser scripts, the first affected story must adapt existing browser-specific launchers or supply equivalent automation for these two targets. US-004 owns the complete paired result. A single passing target cannot close the gate.

Revision 6 · Local preparation complete. Recheck group E at launch. [Portfolio authority and scope](../design-system/tasks/plan-frontend-architecture-modernization.md)

Baseline typecheck passed. Ordinary suite passed 759 tests and skipped 156. Previous browser qualification predates the revised scope. Preserve release checks.

**Authority** — The user approved groups A–F in revision 3 for preparation and the bounded changes specified for later implementation. The revised Brave and Safari scope supersedes prior browser selection. No repeated approval for unchanged scope. Implementation awaits an explicit launch, which covers scoped local commits. No publication, push, release, deployment or production changes.

**Runtime** — Codex on macOS arm64. The active dotfiles workspace required per-command escalation outside its write roots. Group E was verified for preparation through noninteractive automated review. Branch and HEAD matched, Git author identity resolved, the index was unstaged and unlocked, worktree and Git metadata were writable, and git add --dry-run succeeded. Browser and test processes ran without further prompts after Safari setup. Readiness depends on continued noninteractive access. Stop if manual intervention becomes mandatory. At launch confirm the target and its Git metadata are writable under the active policy, local test processes and tools can run without human prompts, and independent reviewer and follow-up support remain available. Never disable controls. Recheck branch, HEAD, staged state and ownership of prepared files before starting. Keep unrelated work outside the candidate.

**Delivery verification** — The user requested a trusted Galena localhost certificate. A seven-day localhost SSL leaf enabled independent Brave and Safari sessions with secure cookies. Both assignments passed over HTTPS. The webkit database hosted the Brave-led run and ios_webkit the Safari-led run. The ten provisioned fixtures have now been used. Future runs need fresh isolated databases. The test container is stopped and its volume retained.

**Bingo integration at launch** — Retain the stopped frontend-bingo PostgreSQL 16 service and its volume on loopback port 55436. Ten isolated databases received nine migrations each. For reuse verify project identity, ownership, health and migration history. Use separate never-used databases for database, restart, performance and each of the Brave and Safari runs. Map two distinct verified empty browser fixtures from the provisioned pool by inventory and record the mapping before use. Never reset or reuse populated data. Set TEST_DATABASE_URL and E2E_DATABASE_CONFIRMED_NONPRODUCTION only after verifying the target. Keep credentials out of logs.

The local PostgreSQL fixtures use the frontend_bingo_ prefix. The chromium suffix is reserved for installed Brave and webkit for native Safari. The suffix identifies the pre-provisioned database only. Neither name selects a browser. Each invocation requires a fresh checksum and empty-table check. The first database, restart and performance runs used their matching suffixes. Database and performance repairs use the unused edge and firefox fixtures respectively. The chrome suffix captured all 11 Brave-only reference images from ba85d20 after four pixels differed in the generic animals image. The android_chromium fixture checks the candidate against those references. Run Brave with bun run test:e2e --config playwright.brave.config.ts.

**Full gate supplement** — US-004 runs bun run test:quality-tooling, test:database, test:restart and test:performance in their isolated environments. Replace the legacy browser launcher for this refactor with paired Brave and Safari verification. Cover two independent host/player sessions, theme and asset failures, reconnects, ordering, focus and accessibility. Use separate sessions across the two browsers and exchange host and player roles on a fresh fixture. Preserve native HTTPS and public release boundaries.

## Approach and dependencies

Consume the verified local DLS builds before shared control integration. No registry publishing. Dependency edges below follow data or component ownership. Independent stories can proceed separately once qualified. US-004 owns all combined behavior and recovery. Keep tests with features and protect the original business rules throughout.

### US-000 — Dependency baseline

- [x] Story complete
- Priority: 0
- Depends on: none
- Requirements: FR-014 and consolidated proposal F. Tooling evidence above describes the original baseline. Approved A–F scope applies. Recheck the version matrix at launch.
- Relevant paths: apps/web/package.json, package.json, packages/contracts/package.json, packages/database/package.json, packages/domain/package.json, packages/patterns/package.json, packages/test-support/package.json, packages/themes/package.json, packages/ui/package.json. Preserve local workspace references.
- Recommended agent: @reviewer for early independent review of compatibility and lock changes.
- Review risk: High. Common runtime changes can invalidate every downstream check.

#### Acceptance criteria

- [x] Target Node 26.15.1 with Bun 1.5.0. Requalify the Brave and Safari pair after Playwright changes. Verify game-server wire compatibility and replay through reconnect.
- [x] Compare the existing full gate against the pinned candidate in isolation before mixing in UI changes. Use the same safe fixtures, preserve strict checks and report pre-existing failures. For new packages use the scaffold smoke checks until the product gate exists.
- [x] Where applicable, regenerate only the native lock and verify a clean bun install --frozen-lockfile or npm ci in an isolated checkout. Check declared versus resolved versions, peer compatibility and the project checks listed below. Keep the upgrade independently reversible. No implicit engine, service or production changes.

| Public package              | Committed declaration or proposal | Proposed exact target |
| --------------------------- | --------------------------------- | --------------------- |
| @axe-core/playwright        | 4.12.1                            | 4.14.1                |
| @eslint/js                  | 10.0.1                            | 10.0.1                |
| @playwright/test            | 1.61.1                            | 1.66.1                |
| @prisma/adapter-pg          | 7.10.1                            | 7.10.1                |
| @prisma/client              | 7.10.1                            | 7.10.1                |
| @testing-library/jest-dom   | 6.9.1                             | 8.0.0                 |
| @testing-library/react      | 16.3.2                            | 16.3.3                |
| @types/node                 | 26.1.1                            | 26.6.12               |
| @types/pg                   | 8.15.5                            | 8.23.1                |
| @types/react                | 19.2.17                           | 19.3.4                |
| @types/react-dom            | 19.2.3                            | 19.3.0                |
| eslint                      | 10.7.0                            | 10.17.0               |
| eslint-config-prettier      | 10.1.8                            | 10.2.0                |
| fast-check                  | 4.9.0                             | 5.0.1                 |
| globals                     | 17.7.0                            | 17.15.0               |
| husky                       | 9.1.7                             | 9.1.7                 |
| jsdom                       | 29.1.1                            | 31.3.0                |
| lint-staged                 | 17.0.8                            | 17.7.0                |
| next                        | 16.4.1                            | 16.5.3                |
| pg                          | 8.16.3                            | 8.23.1                |
| prettier                    | 3.9.5                             | 3.10.3                |
| prettier-plugin-tailwindcss | 0.8.1                             | 0.8.1                 |
| prisma                      | 7.10.1                            | 7.10.1                |
| react                       | 19.2.7                            | 19.3.1                |
| react-dom                   | 19.2.7                            | 19.3.1                |
| socket.io-client            | 4.8.3                             | 4.8.4                 |
| typescript                  | 5.9.3                             | 6.0.3                 |
| typescript-eslint           | 8.64.0                            | 8.76.0                |
| vitest                      | 4.1.12                            | 5.1.2                 |
| zod                         | 4.0.1                             | 4.6.7                 |

### US-001 — Session reconciliation

- [x] Story complete
- Priority: 1
- Depends on: US-000
- Requirements: APP-008.1
- Relevant paths: apps/web/src/components/templates/private-lobby-page.tsx, apps/web/src/lib/private-lobby-*, packages/ui/src/organisms/bingo-card.tsx
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: High due to shared contracts, state integrity or integration. Require independent staged review.

#### Acceptance criteria

- [x] Separate transport, snapshot acceptance and command reconciliation. Preserve server authority, existing contracts, domain and game UI package boundaries.
- [x] Replay out-of-order snapshots, duplicate deliveries and lost mark acknowledgements. Verify monotonic accepted state, no duplicate commands and explicit unresolved feedback.
- [x] Add automated coverage for this fixture and run `bun run test`. Apply the rendered procedure for visible changes.

### US-002 — Round presentation

- [x] Story complete
- Priority: 2
- Depends on: US-001
- Requirements: APP-008.2
- Relevant paths: apps/web/src/components/templates/private-lobby-page.tsx, apps/web/src/lib/private-lobby-*, packages/ui/src/organisms/bingo-card.tsx
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: High due to shared contracts, state integrity or integration. Require independent staged review.

#### Acceptance criteria

- [x] Separate setup, host controls, live card, history and outcomes. Keep dirty setup and audio preferences stable through resync.
- [x] Run host and player fixtures through disconnect, recovery and round end. Compare accepted marks, outcome, mute and volume across transitions.
- [x] Add automated coverage for this fixture and run `bun run test`. Apply the rendered procedure for visible changes.

### US-003 — Card accessibility

- [x] Story complete
- Priority: 3
- Depends on: US-000
- Requirements: APP-008.3
- Relevant paths: apps/web/src/components/templates/private-lobby-page.tsx, apps/web/src/lib/private-lobby-*, packages/ui/src/organisms/bingo-card.tsx
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: Routine scoped interaction. Perform staged self-review.

#### Acceptance criteria

- [x] Keep keyboard cell navigation, focus restoration and coordinated announcements. Use readable labels and recognizable marks across themes and reduced motion.
- [x] Traverse the card at narrow width, dismiss End round and complete the round. Assert visible focus, one result announcement and distinct free, called and marked states.
- [x] Add automated coverage for this fixture and run `bun run test`. Apply the rendered procedure for visible changes.

### US-004 — Integrated acceptance

- [x] Story complete
- Priority: 4
- Depends on: US-000, US-001, US-002, US-003
- Requirements: APP-008.1–3, FR-014 and all listed FR and VR criteria
- Relevant paths: apps/web/src/components/templates/private-lobby-page.tsx, apps/web/src/lib/private-lobby-*, packages/ui/src/organisms/bingo-card.tsx
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: High due to shared contracts, state integrity or integration. Require independent staged review.

#### Acceptance criteria

- [x] Verify all three scenarios end to end with the same candidate and applicable shared requirements. Preserve previous successful flows while exercising the documented failures.
- [x] The lobby template owns reconciliation and focus refs. Card state labels start at 0.55rem. Check actual glyph bounds at zoom, horizontal scroll cues, and focus across themes when controls change state. Repeat the source audit in the running product and assert the specified recovery and interface outcomes.
- [x] Run the full gate and rendered procedure below. Require independent integrated review against the confirmed base before scoped local delivery.

## Verification and coverage

US-000 owns FR-014. US-001 through US-003 own their respective PRD scenarios, including fixture automation. US-004 owns the combined outcome, module boundaries, regression checks and every applicable master gate. Inspect imports and changed consumers for cycles, duplicated state and client exposure. Use synthetic inputs and fake external transports. Require the expected observable results above, green project checks and independent review. Preserve failures.

Full local gate

```sh
bun run format:check && bun run lint && bun run test && bun run --cwd apps/web build
```

Apply the paired Brave and Safari procedure to the listed two-client E2E harness. Replay the same fixture narrow and wide, with zoom, keyboard, touch, forced colors, reduced motion and supported themes. Check roles, focus, status counts, bounds, computed contrast and snapshots. Exercise press, drag-off, cancelled transitions and fallback fonts as applicable. Use verify-interface for rendered evidence.

Where corners share tight paired edges, derive the inner radius as max(0, outer radius − actual inset). Include the border, padding and intervening offsets once per axis. Measure the rendered curves at each density. Keep independent wide gaps, squares and pills intentional. Preserve readable solid surfaces without blur. Check gradients over busy imagery and keep optional texture clear of text.

Keep the hit box, focus ring and accessible name stable. Move a child face for press depth, reserve one icon slot and keep text sharp. Announce confirmed results once. Cancel old timers and ignore superseded responses. Handle drag-off, keyboard release and interrupted transitions without waiting for transitionend. Use immediate reduced-motion states. Show real progress or an indeterminate state. Avoid hiding essential controls behind hover.

Inspect grid track and child minimum widths, loaded and fallback fonts, aligned numeric baselines, sticky controls and mobile keyboard clearance. Use growing minimum heights where content expands. Compare equivalent data with and without decoration. Apply these checks only where relevant. Example animation timings and decorative effects are optional.

Shared scope — FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013. Verification references VR-001 through VR-015 as applicable in the local PRD. Each story maps to its same-numbered requirement or integrated verification. All prerequisites precede consumers, no dangling or cyclic edges. Execution readiness remains separate from coverage.
