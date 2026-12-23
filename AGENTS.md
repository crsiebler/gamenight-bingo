# GameNight Bingo Agent Guide

This file applies to the entire repository. Read it with `README.md` and
`tasks/prd-private-realtime-bingo.md`; the PRD is the product source of truth,
and its user stories are dependency ordered. Keep each change focused on one
story and preserve user work outside that scope.

## Project Overview

GameNight Bingo is a private, accountless, Internet-hosted 75-ball Bingo game.
The server is authoritative for participant identity, presence, cards, draw
order, calls, daubs, progress, winners, timers, and round progression.

The target is a TypeScript modular monolith with two runtime processes:

- `apps/web`: Next.js App Router UI and versioned HTTP API.
- `apps/game-server`: long-lived Node.js Socket.IO game authority.
- PostgreSQL: durable application truth, accessed through repositories.
- Docker Compose: local PostgreSQL and an optional future-only Redis profile.

The workspace now provides strict TypeScript, domain-boundary, lint, formatting,
Vitest, React Testing Library, and Playwright checks. Application runtimes land
in later stories. Do not create placeholder behavior, scripts, or configuration
ahead of their story.

## Commands

Run commands from the repository root. The currently available workspace and
local service commands are:

```sh
bun install --frozen-lockfile
bun run test:workspace-boundaries
bun run lint
bun run format:check
bun run typecheck
bun run test
bun run test:e2e
docker compose up -d
docker compose ps
docker compose down
docker compose --profile redis up -d
```

The default Compose stack starts only PostgreSQL. Web and game-server processes
run through Bun outside Docker as their runtime implementation stories land.

The web command is available; the game-server command remains a contract until
its runtime story lands:

```sh
bun run dev:web
bun run dev:game-server
```

Until a command exists, run the safest relevant validation for the files being
changed and document why unavailable checks were not run. Do not add tooling
early solely to make a later command executable.

## Domain Boundaries

The planned workspace responsibilities are:

- `packages/contracts`: versioned Zod schemas and shared boundary types.
- `packages/domain`: framework-independent Bingo rules and transitions.
- `packages/database`: Prisma and PostgreSQL repository implementations.
- `packages/patterns`: canonical masks, matching, source references, and previews.
- `packages/themes`: semantic theme tokens and asset metadata.
- `packages/ui`: shared accessible presentation components.
- `packages/test-support`: reusable fixtures, builders, and integration helpers.

Versioned wire schemas live under `packages/contracts/src/v1` and use strict
objects at every nested boundary. Put `schemaVersion` on top-level messages,
parse opaque IDs through branded schemas, keep client commands intent-only, and
shape snapshots so other cards, credentials, future draws, and event history
cannot be represented.

`packages/domain` must not import React, Next.js, Prisma, or Socket.IO. Keep
database details behind repository interfaces. HTTP and realtime adapters must
validate boundary contracts, authorize the actor, invoke application/domain
behavior, and return committed results rather than duplicate domain rules.
Domain randomization accepts injected `CryptographicRandomBytes`; runtime
adapters provide the secure byte source, tests provide deterministic sources,
and bounded integer selection must avoid modulo bias.
Run `bun run test:workspace-boundaries` after changing workspace manifests or
domain imports; its AST-based guard covers static, type-only, dynamic, CommonJS,
JSDoc, and triple-slash module references with normalized path separators rather
than relying on text matching. The guard also requires each workspace's real
`tsc` command over all `src` files without local strictness downgrades or
`noCheck`, including inherited or implicit source exclusions verified against
TypeScript's parsed file set. Parsed configuration diagnostics are blocking,
parsed effective options must retain `noEmit`, and output paths must stay
outside workspace `src`; the guard also rejects unchecked JavaScript or
`@ts-nocheck` in domain source. It fails closed on parse
errors and rejects escaping filesystem references or symlink traversal from
domain source.
Relative domain source references must remain under `packages/domain/src`, and
shared/domain TypeScript configuration plus the domain manifest may not define
inherited, implicit, or explicit module aliases and resolution redirects such as
`rootDirs` or `moduleSuffixes`; root and nested domain package targets must also
resolve inside `packages/domain/src`. Bare imports and package-valued type/AMD
directives must use declared dependencies (except Node built-ins and the domain
self-reference), may not traverse package paths, and remain subject to forbidden
framework type-package checks. Direct-loader checks unwrap TypeScript-transparent
and comma expressions, follow composed `bind`/`call`/`apply` CommonJS loaders,
and reject unmodeled direct loader values; symlink checks cover TypeScript's
declaration and JavaScript-extension resolution candidates. The workspace guard
permits exactly the `apps/*` and `packages/*` root workspace globs and rejects
unexpected package directories matched by them.

The server remains authoritative. Never move validation of calls, marks,
winners, presence, timers, permissions, or progression into a browser-only
path. Never expose another participant's card or any future draw position.
Calculate pattern progress from canonical masks and authoritative called/marked
cell projections. Treat the center as satisfied, use canonical mask order for
deterministic flexible-rule ties, define near-win as one required called but
unmarked cell, and keep optional feedback gating separate from
completion/winner validation.
Domain transitions return discriminated result errors for expected state
rejections; reserve thrown `RangeError`s for malformed internal values such as
invalid counts, timestamps, or durations.

## State And Realtime Invariants

- Give every state-changing command a client-generated command ID.
- Process mutations in PostgreSQL Serializable transactions with bounded,
  observable retries when the database layer is available.
- Persist state, the command result, and the corresponding active-lobby event
  before broadcasting. Broadcast only after the transaction commits.
- A repeated command ID returns its original committed result without repeating
  effects.
- Persist the host's selected first-round pattern and call configuration on the
  lobby before a round exists. Create-lobby replay compares immutable setup
  intent, no-round configure commits under the lobby fence, and actor-scoped
  no-round snapshots project pending setup plus the roster without card, mark,
  call, winner, draw-order, event-history, or credential data. First start
  expires due sessions, freezes every eligible participant visible under that
  fence, consumes pending setup, deals private state, and creates the active
  round in one commit. A concurrent join is therefore either playing with a
  card or waiting without one; its initial pre-realtime absence does not block
  the first roster freeze.
- Persist canonical command intent with idempotent results so reusing a command
  ID with changed configuration, pattern, ball, or action is rejected. Resolve
  the active session, actor role, current round, and own card inside the same
  lobby-fenced transaction that applies the command. Before replacing the
  current round, detach its active-event and command-result round scopes so
  command replay tombstones survive without retaining prior-round gameplay
  state. Run due participant-session expiry before selecting a new-round roster
  or deciding whether an absence generation can still be overridden.
- Serializable command callbacks are scoped to one lobby and may run more than
  once after rolled-back conflicts, so they must not perform external effects.
  Only a freshly committed active-lobby command returns an event to broadcast;
  replays and participant-private commits return no broadcastable event.
- Treat automatic-call timers as bounded process-local wakeups for an exact
  persisted lobby, round, and deadline lease. Revalidate that lease under the
  same lobby fence used by manual calls, reconcile the next lease after every
  committed lobby event, and fail the authority if timer persistence fails.
  Generation-fence overlapping lease reads, permit at most one persistence
  execution per lobby, and retain only that lobby's latest queued replacement
  so stale reads cannot replace current work or monopolize bounded workers.
  Latch scheduler failures as terminal before draining or reconciling more work,
  and recheck terminal/closed state after asynchronous recovery before binding.
- Continue One Line to Two Lines to Blackout by updating the current round in
  place: preserve cards, marks, calls, and private draw order, clear only the
  settled stage winner fields, carry forward prior winners whose frozen winning
  projection attributes the next pattern to the triggering call, and schedule
  no automatic lease when every draw position has already been called.
- Treat co-winner settlement as a separate exact persisted lobby, round,
  triggering-call, and deadline lease with the same bounded, generation-fenced,
  fail-closed scheduler discipline. A new mark must transition a winner from
  incomplete to complete, and at least one newly completed canonical variation
  must be complete with the current latest call available and incomplete without
  it; the new mark need not target that call. Admit additional completions only
  for that triggering call before the exclusive close deadline. A subsequent
  unrelated call prevents attribution to an earlier pattern-enabling call, and
  deployment must not reconstruct winners for already active, ended, or retained
  rounds. Persist the winning mark's sequenced window event and
  participant-private batch atomically in one integrity-bound mixed result, then
  settle and broadcast the complete participant-ID-ordered winner set under the
  lobby fence.
- Assign active-lobby events a monotonic sequence. Clients apply sequences
  idempotently and request resynchronization when continuity is uncertain.
- Put active-lobby sequences only on messages delivered to every authorized
  lobby stream consumer. Participant-private messages use no lobby sequence,
  and acknowledgements explicitly distinguish lobby-event from private-only
  results so sequence requirements cannot be ambiguous.
- Sequences order live activity; they are not a public event-history feature and
  are deleted with the lobby.
- On reconnect, send a complete authorized snapshot unless transport-level
  recovery proves continuity across a very brief interruption.
- Establish a new socket's actor-scoped snapshot before releasing live room
  events: join first, buffer bounded deliveries during the query, emit the
  snapshot, discard buffered lobby sequences at or below its baseline, then
  release newer lobby and participant-private events. Apply the same delivery
  boundary to explicit resync snapshots; if a transient resync query fails,
  restore the prior safe baseline and release events buffered during the attempt.
  Disconnect if the initial baseline cannot be established safely.
- After process restart, ticket renewal, uncertain sequence state, or failed
  recovery, require a full snapshot rather than reconstructing state from the
  client.
- A snapshot may include the participant's own card and marks plus current
  calls, stage, participants, call mode/timer, pause reason, and result. It must
  not include other cards, credentials, or uncalled draw positions.
- Validate snapshot references as one authorized projection: lobby, round,
  session, roster roles and presence, timers, own card/marks, calls, and winners
  must agree with each other.
- Project stage-specific snapshot fields only when that durable stage requires
  them; an open co-winner window may have confirmed winners but no settled result.
- Build authorized snapshots from an allowlisted actor-scoped repository query;
  never adapt `findById`, which contains session hashes, every card, private draw
  order, active events, and command results.
- Reconnect never automatically resumes paused calling.

## HTTP Conventions

- Put application endpoints under `/api/v1` and validate inputs and outputs with
  shared versioned contracts.
- Return stable machine-readable error codes with safe, actionable messages.
- Route unsupported methods and unknown private API resources through the same
  versioned dispatcher so framework-generated 404/405 responses cannot bypass
  stable error schemas or private `no-store` headers.
- Authenticate and authorize every private read and mutation; a lobby code is a
  locator, not proof of identity or host authority.
- Compare mutations against the configured canonical web origin rather than a
  request URL derived from proxy-controlled host data, require the first-party
  JSON mutation header, and apply payload limits plus independent rate limits.
- Derive requester rate-limit keys only at a trusted proxy boundary that
  overwrites or appends the observed address and prevents direct origin access.
  Require an authenticated proxy marker that clients cannot supply, hash
  requester addresses, bound active in-memory buckets, and use one bounded
  unidentified bucket when no valid trusted address is available. Rate-limit
  session-status, snapshot reads, and state-changing commands before they can
  acquire lobby fences.
- Set `Cache-Control: no-store` on private responses.
- Require command IDs on mutation endpoints and return committed sequence and
  idempotent result data.
- A replayed entry command may return its original immutable metadata but must
  never mint a new participant credential from a command ID. Commit rejoin
  idempotency and session activation in one lobby-scoped transaction.
- Do not add APIs for chat, event-history retrieval, prior-round browsing, or
  expired-lobby restoration.

## Realtime Conventions

- Authenticate each Socket.IO connection with a short-lived, single-use ticket
  obtained using the scoped HttpOnly participant cookie.
- Require a new ticket for each reconnect; consume a ticket atomically and never
  log its plaintext.
- Generate tickets from 32 cryptographically secure bytes encoded as canonical
  unpadded base64url, persist only their SHA-256 hashes, and issue them under the
  lobby fence only for an active scoped participant session. Realtime adapters
  must atomically consume the hash and trust only the lobby, participant, and
  session identity returned from persistence, never client identity claims.
  Burn every presented ticket even when expired or invalid, purge expired
  abandoned tickets during issuance, and invalidate outstanding tickets whenever
  their participant session leaves active status so rejoin cannot revive them.
- Version realtime command and event contracts in `packages/contracts`.
- Accept Socket.IO authentication only as strict `{ schemaVersion, ticket }`
  handshake auth from the exact configured browser origin. Consume the ticket
  before connection, discard it, and put only persistence-returned lobby,
  participant, and session identity in `socket.data`; never trust client identity
  claims or accept tickets from URLs.
- Bound Engine.IO admission and Socket.IO namespace authentication separately by
  the direct peer address, close the underlying transport after rejected
  authentication, and mark the transport terminal as soon as rejection is known
  before awaiting any required bounded ticket burn. Bound active limiter buckets
  without scanning every active bucket on overflow, rate-limit every
  authenticated command/resync attempt before database work, cap authenticated
  sockets globally and per participant session, track transport closure across
  asynchronous ticket consumption so closed transports never reserve socket
  capacity, recheck transport-wide rejection state after ticket consumption so
  an older in-flight namespace attempt cannot authenticate a terminal transport,
  and permit only one in-flight command per socket.
- Acknowledge commands with their committed result/sequence or a stable error.
- Keep broadcasts derived from committed events. Do not emit optimistic domain
  state before persistence succeeds. Emit the active-event PostgreSQL
  notification inside the committing transaction so HTTP fallback mutations can
  reach the separate game-server process only after commit; the game server
  reloads and validates the committed event before publishing it. Treat listener,
  malformed dedicated-channel notification, reload, or publication failure as
  fatal so a supervisor restarts an authority that can no longer prove
  continuity; stop Socket.IO from accepting work before awaiting subscription or
  database drain. Serialize asynchronous room authorization and delivery per
  lobby so committed sequences cannot arrive out of order; accept only bounded,
  canonical exact-sequence echoes as idempotent and reject same-sequence conflicts
  or unknown stale deliveries. Record event delivery diagnostics only when the
  queue publishes a fresh sequence, not when an exact direct or subscription echo
  resolves idempotently.
- Realtime command adapters revalidate the consumed-ticket identity inside the
  lobby-fenced transaction. Fresh lobby commits broadcast their validated event
  before the caller acknowledgement, replays acknowledge without rebroadcasting,
  and participant-private results use participant rooms without lobby sequences.
  Validate every successful acknowledgement's command ID against the incoming
  mutation before emitting any result. Return durable command results to the
  Socket.IO boundary before adapting acknowledgements to wire contracts so a
  post-commit adaptation failure remains classified as committed. Eventless
  idempotent replay tombstones may return their original acknowledgement for
  either delivery scope.
- Persist bounded participant-private event batches in delivery order before
  returning them to realtime adapters. Validate a complete batch before emitting
  it; fresh commits may reach the participant room, while replays return only to
  the requesting socket. Persist the immutable canonical pattern, called/marked
  canonical pattern definition, called/marked projection, and feedback decision
  used to derive each current-round batch; replay validation must not depend on
  later round state, deployed catalog revisions, or runtime policy. Distinguish
  legacy and current durable result formats outside mutable result JSON, bind
  verified current batches and their row metadata with an integrity digest,
  constrain them to private delivery, and strip private payload/context plus the
  digest from detached intent-only tombstones.
- Disconnect immediately when transactional revalidation rejects an identity,
  and revalidate room members before later lobby/private delivery so deactivated
  sessions cannot remain subscribed. Authorize one persisted identity once per
  delivery rather than once per sibling socket. A replayed private result may
  return only to its requesting socket, never rebroadcast to sibling tabs.
- Aggregate multiple connections for one session as one participant. Persist
  count-only tab opens/closes without broadcasting; only the first connection
  and final disconnection commit sequenced presence events. The final connection
  also disconnects the participant session, invalidates outstanding tickets,
  fixes its configured rejoin deadline, and starts the persisted disconnect-grace
  generation in the same lobby-fenced transaction. Recover a bounded grace set
  after restart, limit concurrent expiry work, and expire each generation through
  a fenced transaction that commits absence before any required pause event.
  Retry only a persistence-authoritative `too-early` result; reconnect or
  participant departure makes the old timer stale and never resumes a paused
  round. Host absence takes pause-reason precedence, and resume remains blocked
  while a current non-overridden host or playing-participant absence exists.
  Keep waiting-participant presence visible and durable, but do not let it pause
  or block the current round until the participant is promoted into a new round.
  Bind disconnect cleanup to the registered presence generation, consolidate
  sibling sessions, and disconnect the participant's canonical active session
  when the final connection belongs to an older departed sibling. Treat cleanup
  persistence failure as fatal and latch it on the original persistence promise
  before sibling authority continuations can run: stop accepting work, settle
  runtime completion, and drain the event subscription and database for
  supervisor restart.

## Test-Driven Development

Write a failing test before implementing behavior changes, bug fixes, or
refactors. Keep the smallest useful cycle: failing test, minimal implementation,
then refactor while green.

- Use Vitest, not Bun's built-in test framework.
- Keep `**/node_modules/**` in each custom Vitest project exclusion; Bun workspace
  links can otherwise place dependency source tests under matching `apps` or
  `packages` paths.
- Keep intentional quality-tool violations under `tests/fixtures/quality`; normal
  checks exclude them, and `bun run test:quality-tooling` verifies each tool
  rejects its fixture for the expected reason.
- Put pure rules under unit and property-based tests.
- Test HTTP and realtime boundaries for contract parsing, authorization,
  idempotency, privacy, and stable errors.
- Verify framework-routing guarantees such as unsupported methods, catch-all
  resources, stable errors, and private cache headers with live Next requests;
  dispatcher unit tests or route-source assertions alone do not exercise that
  boundary. The live API route suite requires an approved migrated
  `TEST_DATABASE_URL` and otherwise skips only that database-backed test.
- Verify private App Router document `Cache-Control` headers against a production
  Next server. Development page responses use `no-cache, must-revalidate`; the
  production route proxy must emit `no-store`.
- Use isolated PostgreSQL integration tests for repository, transaction,
  migration, concurrency, and restart behavior.
- PostgreSQL lock-coordination tests must roll back and release checked-out
  clients in `finally` blocks and await blocked operations during cleanup so a
  failed synchronization assertion cannot hang the suite.
- Keep Node test files serialized when they can share `TEST_DATABASE_URL`;
  repository cleanup and Socket.IO recovery tests must never mutate one database
  concurrently. Full-runtime restart tests must use a fresh, empty, migrated
  database so process startup can recover the complete persisted lease set
  without treating fixtures from earlier tests as unrelated process-local work.
- Use multi-client Socket.IO tests for ordering, presence, reconnects, timers,
  and co-winner behavior.
- Use React Testing Library for component behavior and Playwright for browser
  journeys. For the local frontend refactor, automated browser and Axe
  checks replace manual story verification. For this local refactor only, run Brave via Playwright and native Safari
  via safaridriver instead of the general browser matrix below. Preserve
  secure-cookie protections and all separate release obligations.
  Other frontend work retains manual browser verification.
- Accessibility regressions pair state-focused component tests with browser Axe
  scans; derive the complete cross-theme semantic/visual matrix from canonical
  generated moodboards, keep Chromium screenshot baselines scoped to stable
  nontext artwork, and exercise real private-lobby states plus asset failures in
  every credential-capable browser project.
- Enable the complete Playwright project set with
  `PLAYWRIGHT_BROWSER_MATRIX=all`; keep native Safari/mobile and retained
  previous-stable coverage explicit in `docs/browser-test-matrix.md` rather than
  describing WebKit or device emulation as native execution.
- The production-mode Playwright harness serves HTTP, so WebKit cannot carry the
  required `Secure` participant cookie there. Keep its authenticated journey on
  the documented native HTTPS release check rather than weakening cookie
  security; WebKit projects still run the noncredential browser checks locally.
- Give each full-stack Playwright invocation a fresh, empty, migrated database
  that is not shared with Vitest or another browser run; the browser preflight
  requires `E2E_DATABASE_CONFIRMED_NONPRODUCTION=true` and rejects retained
  lobby state rather than deleting it. Run one matrix project per invocation.
- Run `bun run test:performance` separately against its own fresh, empty,
  migrated nonproduction database. The fixed default-capacity profile derives
  100 lobbies and 25 participants from runtime defaults, staggers calls at the
  fastest supported automatic cadence, writes ignored percentile evidence under
  `test-results`, and must not share its retained database with other suites.
- Use fake timers for reconnect, pause grace, automatic calling, co-winner, and
  inactivity behavior; avoid wall-clock-dependent tests. Bound deferred
  coordination with timer functions captured before fake timers are installed,
  and release plus await every in-flight blocker in `finally` cleanup.
- Run the narrow affected suite while developing and all available root checks
  before committing.
- Pattern catalog changes must pass the complete audit that joins every source
  diagram and review disposition to runtime IDs, aliases, masks, and committed
  preview goldens; keep mutation coverage for each fail-closed audit category.

## UI Guidance

- Build mobile-first while keeping host workflows clear on larger screens.
- Use the planned atoms/molecules/organisms/templates/pages organization and
  shared semantic components instead of duplicating controls.
- Keep framework-neutral controls in `packages/ui`; keep Next-specific adapters
  under `apps/web/src/components` and consume both through the app-local `@`
  aliases mirrored in the root TypeScript config for repository-wide checks.
- Keep the web workspace on the `react-jsx` transform so Vitest can import app
  TSX directly; verify any TypeScript/alias change with both focused component
  tests and a production Next build.
- Treat server snapshots and sequenced committed events as UI state inputs; do
  not infer authoritative game state from animation or local timers.
- Browser live projections apply only the exact next lobby sequence, ignore
  stale duplicates, and request one full resync for gaps or inconsistent event
  references. A call event can update the visible call immediately, but an
  automatic call requires resync to restore its next authoritative deadline;
  snapshots replace the baseline without replaying call-history announcements.
- Reject realtime snapshots below the current lobby sequence, validate every
  locally projected snapshot, and treat own marks as append-only within one card
  when merging equal-sequence snapshots and participant-private mark events.
- Show loading, offline, reconnecting, snapshot-syncing, grace, paused, waiting,
  co-winner-window, result, and expired states explicitly where applicable.
- Keep current call, card, call mode/timer, pause reason, and valid controls
  prominent. Prevent duplicate pending commands.
- Multi-step browser mutations keep one command ID per committed step, prevent
  duplicate submission, and resume only the unfinished step after a partial
  success; never restart a completed entry mutation merely to retry setup.
- Treat a mutation error response as definitive only when its strict contract
  correlates to the outgoing command ID; malformed, missing-ID, or mismatched-ID
  responses are ambiguous and must retain the original command session for replay.
- After an acknowledgement, queue any required authoritative refresh behind an
  in-flight refresh, verify its snapshot sequence and expected state include the
  commit, and keep stale mutation controls latched if reconciliation fails.
- Treat definitive session or lobby errors as a terminal delivery latch: close
  realtime delivery, invalidate in-flight snapshots, and recheck the latch before
  and after waiting on another refresh. Preserve the distinction between an
  inactive session and an unavailable lobby in the recovery presentation.
- Retained command sessions must keep any pre-command reconciliation baseline
  captured on the first attempt; an ambiguous replay may run after live state
  already reflects the original commit and must not recapture that newer state.
- Scope retained round commands to their original round and absence overrides to
  the exact participant presence generation. Recheck the latest authoritative
  snapshot both when it arrives and after an ambiguous response; a later lobby
  sequence proves an acknowledged command was included even if state advanced.
- Card mark clients must accept both strict participant-private acknowledgements
  and active-lobby acknowledgements because a winning mark can open the
  co-winner window; reconcile the own mark against the same card, and require
  the lobby sequence only for the active-lobby scope.
- Generate pattern previews from canonical catalog data. Never hand-maintain a
  second mask source or transform a source mask implicitly.
- Themes may change presentation, not game semantics or readability. Lazy-load
  nonselected assets and preserve functional fallbacks when decoration fails.
- Keep approved theme IDs, moodboards, semantic tokens, and accessibility policy
  canonical in `packages/themes`; derive selectors and generated review documents
  from that catalog, and verify every authored text pair at 4.5:1 plus focus,
  indicators, and component boundaries at 3:1 before adding theme assets.
- Keep original visual metadata on the canonical theme definition and regenerate
  one external sprite per theme with `bun scripts/generate-theme-assets.ts`.
  Private UI must preload only the selected sprite, keep artwork decorative and
  unfocusable, and preserve semantic HTML plus a static fallback on load failure.
- Keep tracked media registered in the canonical asset inventory and regenerate
  `docs/assets.md` with the visual asset script. Aggregate selected-theme budgets
  cover every delivered file; nongenerated records require source, author,
  license, modifications, approval, and a digest rather than inferred rights.
- Keep project-original audio roles, cue boundaries, and provenance on the
  canonical theme definition and regenerate one WAV sprite per theme with
  `bun scripts/generate-theme-audio.ts`. Audio must remain inert until explicit
  opt-in, load only the selected theme, persist only mute/volume preferences,
  and play only for fresh authoritative events rather than snapshots.

## Accessibility

- All core host and player journeys must work with keyboard and screen reader.
- Prefer native semantic elements; give controls accessible names and associate
  errors/instructions programmatically.
- Provide visible focus, logical focus order, generous touch targets, and text
  equivalents for card and status states.
- When an authoritative update or native dialog close removes the focused
  control or makes it unavailable, move focus after that conditional UI update
  to the surviving action or section heading. Compare meaningful control and
  outcome state rather than only stage discriminators, and let the native dialog
  cancel event own Escape handling.
- Never communicate called/marked, connection, pause, winner, or error state by
  color, sound, or motion alone.
- Use controlled live regions for new calls and important state changes; avoid
  replaying call history or flooding announcements after snapshots. Keep live
  region nodes mounted when conditionally reordering visible status and outcome
  panels so assistive technology does not miss or replay updates.
- Respect reduced motion, high contrast, zoom/reflow, and mute/volume settings.
- Test accessibility in components and affected browser journeys. Do not accept
  critical accessibility violations.

## Security And Privacy

- Store opaque participant session tokens only as cryptographic hashes. Cookies
  must be Secure, HttpOnly, SameSite, and scoped to the active lobby flow.
- Generate participant session credentials from 32 cryptographically secure
  bytes, encode them as unpadded base64url, and persist only the SHA-256 digest
  of the encoded token. Authenticate through a narrow lobby-and-hash lookup,
  never by loading a full lobby aggregate or trusting a client participant ID.
- Serialize disconnect, rejoin-status, expiry, and rejoin transitions within the
  active lobby and sample lifecycle time after acquiring that fence on every
  retry. Treat `now >= rejoinUntil` as departed, invalidate the prior participant
  slot atomically when no valid sibling session remains, invalidate siblings on
  successful rejoin, and derive new-join round eligibility in persistence rather
  than accepting it from clients. Rejoin-status resolution must run the
  lobby-scoped expiry transition before cookie validation so a missing, cleared,
  or malformed credential cannot defer departure.
- Authorized snapshot rosters prioritize every referenced actor. The bounded
  projection may contain 26 entries only when preserving the 25-player current
  round plus one waiting replacement actor; otherwise exclude unrelated departed
  history and retain the normal current-roster bound. This does not increase
  lobby admission capacity.
- Do not fingerprint devices or collect unnecessary device attributes.
- Never log cookies, realtime tickets, secrets, future draw positions, private
  cards, or full private snapshots.
- Keep errors, metrics, health output, and structured logs secret-free and
  privacy-safe.
- Keep `/healthz` dependency-free and use bounded, coalesced PostgreSQL probes
  for `/readyz`. Derive database-dependent request handlers lazily so readiness
  can observe an initial connection rejection without creating a second
  unobserved rejected promise. Cache the web operational logger with the global
  database/readiness state so transaction retry observers and request command
  contexts cannot diverge across module reevaluation. Operational logs use typed
  allowlisted scalar records only, hash all client-controlled identifiers plus
  lobby/participant correlations, propagate hashed command context to
  command-driven transaction retries, and emit after authoritative outcomes;
  record terminal disconnect-pause persistence failures, and permanently drop
  diagnostics after an output-stream error so logging cannot terminate the
  authority. Never serialize requests, commands, events, errors, snapshots, or
  repository objects.
- Mark private pages `noindex`, `nofollow`, and `noarchive`; keep third-party
  analytics and public structured data off private routes.
- Generate a per-request CSP nonce in the Next proxy and pass the nonce-bearing
  policy through request headers so framework scripts receive it; production
  `script-src` must never fall back to `unsafe-inline`.
- Validate environment configuration before serving traffic without echoing
  secret values.
- Parse process environment only at runtime entry points through
  `parseRuntimeConfig` from `packages/contracts`; pass the immutable typed result
  inward and keep `packages/domain` independent of `process.env`.
- Delete inactive lobby data according to configured retention, but never delete
  an active lobby with active calls or connections. Treat bounded cleanup
  candidate scans as hints: revalidate activity and protections after acquiring
  the lobby fence, then delete only the lobby parent and rely on owned-state
  cascades. Run one sweep before recovering process-local leases, keep periodic
  sweeps nonoverlapping, and treat cleanup failure as fatal to the authority.
- Do not commit secrets, credentials, tokens, local environment files, database
  contents, or captured user data.

## Database And Migrations

- Keep Prisma confined to `packages/database`; expose repositories to the rest
  of the application.
- Prisma 7 generates its ignored client under `packages/database/generated` via
  `bun run db:generate`; the root install-time prepare script regenerates it, and
  application packages import only database repository interfaces.
- Design constraints for scoped uniqueness, command idempotency, monotonic event
  sequences, and cascade deletion rather than relying only on application checks.
- Create lobbies through `LobbyStateRepository.createActive`; it serializes
  admission, enforces the configured waiting/active lobby limit, and retries
  generated-code collisions before exposing the code as a locator.
- PostgreSQL-only partial indexes, checks, and composite foreign keys live in
  append-only migration SQL because Prisma schema syntax cannot represent them;
  inspect generated migrations so later schema changes do not drop those guards.
- `rounds.lobby_id` is unique: the durable model retains one current round and
  cascades its cards, marks, private draw order, calls, winners, round events, and
  command results rather than storing prior-round history.
- Run database integration tests only with an explicit approved
  `TEST_DATABASE_URL` after `DATABASE_URL=... bun run db:migrate:deploy`; the
  generic test command skips that suite when no test database is supplied.
- Migration files are append-only once shared. Do not edit applied migrations to
  change history.
- Obtain explicit confirmation before creating or running a migration unless the
  active automation invocation grants scoped approval.
- Run migrations only against approved local/test databases during development.
  Never point local checks at production or destructive targets.
- Destructive schema or data operations require explicit confirmation and a
  documented recovery plan.

## Local Operations And Confirmation

- Obtain confirmation before installing/changing dependencies, changing project
  configuration, changing Docker configuration, running migrations, or deleting
  data, unless the active task explicitly provides scoped auto approval.
- Scoped approval never permits production/secret access, work outside the
  repository, disabling safeguards, destructive unrelated operations, history
  rewriting, or protected-branch pushes.
- Bind local data services to `127.0.0.1`. Redis remains optional and no MVP code
  or default command may depend on it.
- Wait for PostgreSQL to report healthy in `docker compose ps` before starting
  application processes or integration tests.
- `docker compose down` preserves the named PostgreSQL volume. Do not add
  `--volumes` or otherwise delete local data without explicit confirmation.
- Do not expose the development database password or reuse it in hosted
  environments.

## Git And Commits

- Inspect status and diffs before staging. Stage only files required by the
  current story and never revert unrelated user changes.
- Do not commit unless applicable typecheck, lint, formatting, and tests pass.
- Use Conventional Commits in the form `<type>(<scope>): <description>`, for
  example `feat(realtime): restore snapshot after reconnect`.
- If an authorized task specifies an exact commit message, follow that task's
  message instead of rewriting it.
- Do not amend, rebase shared history, force-push, or push directly to a
  protected branch.
