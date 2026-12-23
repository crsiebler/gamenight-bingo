# Private multiplayer lobby

APP-008 · approved requirements revision 2 · [portfolio requirements](../../design-system/tasks/prd-frontend-architecture-modernization.md)

## Problem and scope

Hosts and players need consistent rounds through connection loss and recovery. Design system adoption — Selective. Consume shared controls where compatible. The library owns the inventory while this project owns its workflows.

## Source audit

Inspected apps/web/src/components/templates/private-lobby-page.tsx, apps/web/src/lib/private-lobby-*, packages/ui/src/organisms/bingo-card.tsx. The lobby template owns reconciliation and focus refs. Card state labels start at 0.55rem. Check actual glyph bounds at zoom, horizontal scroll cues, and focus across themes when controls change state. These are source observations and risks. Visual effects and runtime behavior require rendered evidence.

## Required outcomes

### APP-008.1 — Session reconciliation

Separate transport, snapshot acceptance and command reconciliation. Preserve server authority, existing contracts, domain and game UI package boundaries.

**Acceptance** — Replay out-of-order snapshots, duplicate deliveries and lost mark acknowledgements. Verify monotonic accepted state, no duplicate commands and explicit unresolved feedback.

### APP-008.2 — Round presentation

Separate setup, host controls, live card, history and outcomes. Keep dirty setup and audio preferences stable through resync.

**Acceptance** — Run host and player fixtures through disconnect, recovery and round end. Compare accepted marks, outcome, mute and volume across transitions.

### APP-008.3 — Card accessibility

Keep keyboard cell navigation, focus restoration and coordinated announcements. Use readable labels and recognizable marks across themes and reduced motion.

**Acceptance** — Traverse the card at narrow width, dismiss End round and complete the round. Assert visible focus, one result announcement and distinct free, called and marked states.

## Shared constraints

Apply the following within the affected features and supported platforms.

**FR-002** Expose semantic backgrounds, text, surfaces, borders, actions, status and focus, typography roles, weights, sizes, line height, spacing, radii, elevation, durations, easing and reduced motion. Keep branding and assets local. Check essential color pairs under each supported theme.

**FR-003** Cover Button, ButtonLink, IconButton, CopyButton, Field, Input, TextArea, Select, Checkbox, Switch, Combobox, Alert, Toast, LoadingState, EmptyState, ErrorState, Dialog, Drawer, Tooltip, Tabs, Breadcrumbs, Badge, Progress, Skeleton, Container and Stack. Verify native semantics, labelled errors, keyboard and pointer operation, pending and disabled states, successful copy only after confirmation, and dialog focus entry, dismissal and return.

**FR-004** Organize by user capability. Colocate components, state, hooks, validation and tests. Keep routes focused on composition, navigation, metadata and loading. Share only proven reuse through deliberate public boundaries. Preserve routes, aliases and interfaces and prevent cycles.

**FR-005** Keep complex or shared rules pure and testable without rendering. Isolate network, database and storage adapters. One owner per compatible contract. Keep small features simple.

**FR-006** Use composition and purpose-based controls. Retain useful atomic principles. Reconcile local layer requirements before migrating. Extract by responsibility, remove redundant nesting in scope, colocate tests and styles and preserve consumer behavior.

**FR-007** Give each value one owner. Use local state for interactions, reducers for coupled transitions, Context for scoped dependencies, URL for shareable filters, refs for imperative handles and pure selectors for derived data. Keep server records authoritative. Bind results to inputs, clean up subscriptions and timers, reject stale responses and reset at identity boundaries.

**FR-008** Keep Zustand selective and feature scoped. Expose coherent actions and narrow subscriptions. Preserve working draft lifetimes and isolate users. Keep ordinary menus and forms local. Validate persisted data and exclude secrets.

**FR-009** Retain TypeScript checks. Prefer Zod for compatible new trust boundaries. Reuse valid contracts. Parse incoming API, form, URL, import and stored data before use. Distinguish input and transformed output. Recover safely from malformed values without disclosing sensitive data.

**FR-010** Use native forms or actions for simple workflows. Prefer React Hook Form for repeatable or complex fields. Preserve row identity through reorder, errors, safe edits and retry. Keep one submission path, show pending work and prevent duplicate effects. Avoid mirroring fields in stores.

**FR-011** Respect the existing Next.js router and versions. Scope client providers and isolate server data per request. Validate and authorize every mutation on the server. Check direct denial, hydration, cache isolation, refresh after mutation, empty, missing, unavailable and permission states.

**FR-012** Use WCAG 2.2 AA for affected web interfaces. Check normal text 4.5:1, large text and essential non-text UI 3:1, 24 CSS pixel minimum targets and 320 CSS pixel reflow with applicable exceptions. Verify names, roles, announcements, unobscured focus, keyboard access, touch alternatives and reduced motion. Use native equivalents in Godot.

**FR-013** Give each decision a primary action. Separate destructive controls. Preserve reading order, long text, zoom, table relationships, discoverable overflow and responsive reachability. Use spacing, borders and elevation consistently. Keep essential feedback clear with effects disabled.

## Interface checks

Where corners share tight paired edges, derive the inner radius as max(0, outer radius − actual inset). Include the border, padding and intervening offsets once per axis. Measure the rendered curves at each density. Keep independent wide gaps, squares and pills intentional. Preserve readable solid surfaces without blur. Check gradients over busy imagery and keep optional texture clear of text.

Keep the hit box, focus ring and accessible name stable. Move a child face for press depth, reserve one icon slot and keep text sharp. Announce confirmed results once. Cancel old timers and ignore superseded responses. Handle drag-off, keyboard release and interrupted transitions without waiting for transitionend. Use immediate reduced-motion states. Show real progress or an indeterminate state. Avoid hiding essential controls behind hover.

Inspect grid track and child minimum widths, loaded and fallback fonts, aligned numeric baselines, sticky controls and mobile keyboard clearance. Use growing minimum heights where content expands. Compare equivalent data with and without decoration. Apply these checks only where relevant. Example animation timings and decorative effects are optional.

## Success and exclusions

All three scenarios must pass together with applicable shared checks. Preserve brand, routes, public contracts, existing supported data and security boundaries. Exclude unrelated upgrades, backend rewrites, new auth behavior, production checks, publication, deployments and changes to game or optimization rules. Keep existing work and evidence intact. No universal framework, store, form library or visual theme.

- Typecheck
- Lint and formatting
- Build packages or application
- Preserve regressions and assertions
- Test rules and boundary data
- Exercise pending, failure, interruption and recovery
- Verify shared controls and accessibility
- Compare narrow and wide browser flows
- Check focus, keyboard and dismissal
- Compare themes and reduced motion
- Exercise denied and malformed storage and restoration
- Simulate delays, rejections and reversed responses
- Compare authorized and denied identities in isolation
- Independent integrated review against the recorded base

## FR-014 — Dependency alignment

Align each shared technology at an exact stable version across approved consumers. Use the reviewed registry snapshot in the portfolio plan. Keep library peer compatibility ranges, local workspace links and platform-specific packages distinct from application pins. Preserve independent lockfiles and enforce clean frozen installation. Resolve compatibility conflicts explicitly, document any exception with a condition for removal, and preserve lint, accessibility, security, runtime and data contracts. No blanket transitive overrides. A dependency upgrade needs isolated before/after evidence and rollback independent of feature changes.
