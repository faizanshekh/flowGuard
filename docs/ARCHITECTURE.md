# FlowGuard architecture

This document describes the current frontend prototype. It does not describe a backend or production deployment.

## Application structure

```text
src/
  app/          App composition and browser routes
  components/   Shared layout, reusable UI, and feature components
  context/      Session-only review and settings state
  data/         Sample records and calculations
  pages/        Route-level screens
  types/        TypeScript contracts shared by the app
  index.css     Tailwind import, design tokens, and shared layout styles
  main.tsx      Browser entry point
```

### Starting the app and routing

`src/main.tsx` imports the global stylesheet, finds the `root` element in `index.html`, and mounts `src/app/App.tsx` inside React Strict Mode.

`App.tsx` wraps the router in `ReviewProvider` and `SettingsProvider`, so each route can read the same current-session review and settings values. `src/app/router.tsx` uses `createBrowserRouter` and places all screens under `AppLayout`. The layout renders the sidebar and top bar once, then renders the selected page through React Router's `Outlet`.

The route list includes Overview, Exceptions, Exception Details, Executions, Execution Details, Analytics, Audit History, Settings, and the UI preview. A final wildcard route renders the in-app not-found screen.

### Components

- `components/ui/` holds shared controls and display pieces such as `Button`, `Input`, `Select`, `Textarea`, `Badge`, `Card`, `EmptyState`, and `PageHeader`.
- `components/layout/` holds the shared sidebar and top-level application layout.
- `components/overview/`, `components/exceptions/`, and `components/analytics/` hold pieces used by their respective feature pages.
- `pages/` composes feature pieces into route-level screens.

Tailwind utilities handle many local layout and control styles. `src/index.css` also defines design tokens and longer shared feature layouts. There is no second component library or chart package.

## State and data flow

### Review decisions

`ExceptionDetailsPage` sends review actions to `PUT /api/v1/exceptions/:id/review`. In one database transaction, the backend updates the latest `ReviewDecision`, updates the exception status, and appends an `AuditEvent`. The page updates session consumers only after the save succeeds. Audit History loads its records from `GET /api/v1/audit-events`.

```mermaid
flowchart LR
  Detail[Exception Review Workspace] -->|PUT review| API[Express API]
  API -->|transaction: current decision, exception, new event| DB[(PostgreSQL)]
  DB --> Queue[Exceptions reads saved status]
  DB -->|GET audit events| Audit[Audit History]
  Detail --> Context[ReviewProvider in memory]
  Context --> Queue
  Context --> Analytics[Analytics recalculates review totals]
  Context --> Header[Search and notifications update]
```

The original AI response remains unchanged. Each audit event keeps a copy of that action's corrected response and reviewer notes so a later review cannot overwrite the earlier record. The current `ReviewDecision` represents the latest decision; earlier review rows were not backfilled because their prior exception status was not recorded. Approve/reject records a review outcome only. It does not send a message or perform a business transaction.

Review decisions and audit events persist in the development database. The reviewer name is not authenticated. Session-based analytics, search, and notifications may still use the current React context.

### Settings

`SettingsProvider` holds workspace values, workflow monitoring preferences, review preferences, and notification preferences in React state. `SettingsPage` updates those values through context functions. They affect the prototype's visible settings and matching UI behavior, but do not configure external workflows or send alerts. The state resets on refresh.

### Exceptions and executions

`src/data/exceptions.ts` defines sample exception records, each with an exception ID and an `executionId`. `src/data/executions.ts` creates a corresponding sample execution record with `relatedExceptionId`, plus a handful of standalone sample executions. The IDs connect the execution history/detail views to the exception review route.

For the demo record, exception `EX-2048` links to execution `RUN-84520`. Execution status describes the recorded workflow run. A later human decision is shown as a separate review status; approving an exception does not rewrite the historical execution outcome.

### Analytics

`src/data/analytics.ts` filters execution records by start time and exception records by detection time. It then derives totals, completion success rate, failures, pending exceptions, review completion, duration averages, trend buckets, workflow summaries, severity/status counts, and plain-English observations.

- Success rate is successful runs divided by completed runs; currently running executions are excluded from the denominator.
- Pending exceptions are open or in-review exceptions without a saved review decision.
- Average duration includes records with a recorded duration.
- Review totals combine the sample's already-closed records and decisions saved in this session where the metric definition calls for them.
- Wider ranges include only sample records that exist. No missing history is estimated.

The Overview uses a separate set of sample aggregate datasets in `src/data/overview.ts`. Its totals are not intended to equal counts on the detail pages; the Overview labels this difference in the UI.

## Responsive behavior and accessibility

The shared layout uses a fixed desktop sidebar and a slide-in mobile navigation. Feature screens use responsive grids; execution and exception records switch from tables to stacked cards at narrower widths. Shared controls expose labels and validation messages, navigation uses real links, and the charts include text descriptions and legends.

## Current boundaries

The development API and database cover workflows, executions, exceptions, review decisions, and review audit events. There is no authentication, server-side rendering, live workflow ingestion, AI connection, audit coverage for unrelated business/system activity, or automated test runner. The demo reviewer identity is not verified, and the development sample data is not a production feed.
