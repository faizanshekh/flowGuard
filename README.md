# FlowGuard

**AI Automation Monitoring & Exception Review**<br>
*Monitor AI workflows. Review exceptions. Keep humans in control.*

FlowGuard is a frontend prototype for operations teams that use automated workflows. It gives a team a place to inspect workflow runs, find uncertain or incorrect results, and record a human review decision.

## Why FlowGuard

Automated workflows can finish with an output that looks complete but is not supported by the source information. For example, an AI response may tell a customer that a refund was processed even though there is no refund confirmation. FlowGuard presents that result as an exception so a reviewer can inspect the customer message, compare the original AI response, edit a separate response, and record a decision.

The prototype is useful for exploring how monitoring, exception review, execution history, and audit visibility can fit together in one operations workspace. It uses sample data and does not connect to real workflows or customers.

## Screenshots

These screenshots were captured from the implemented application. The Audit History and updated Exception Queue screenshots show an approval recorded during the capture session. Review state is normally reset by refreshing the app.

### Overview Dashboard

![FlowGuard Overview Dashboard](docs/screenshots/overview.png)

### Exception Queue

![FlowGuard Exception Queue with a reviewed exception](docs/screenshots/exceptions.png)

### Exception Review Workspace

![FlowGuard Exception Review Workspace](docs/screenshots/exception-review.png)

### Execution History and Details

![FlowGuard Execution History](docs/screenshots/executions.png)

![FlowGuard Execution Details](docs/screenshots/execution-details.png)

### Analytics and Audit History

![FlowGuard Analytics Dashboard](docs/screenshots/analytics.png)

![FlowGuard Audit History after an approval](docs/screenshots/audit-history.png)

### Settings, Search, and Notifications

![FlowGuard Settings](docs/screenshots/settings.png)

![FlowGuard global search results](docs/screenshots/global-search.png)

![FlowGuard sample notifications](docs/screenshots/notifications.png)

### Mobile layouts

![FlowGuard Overview at a mobile width](docs/screenshots/overview-mobile.png)

![FlowGuard Execution History at a mobile width](docs/screenshots/executions-mobile.png)

## Features

### Monitoring and visibility

- **Overview:** period-based sample totals, execution outcomes, workflow summaries, recent activity, and exceptions needing attention.
- **Execution History:** search, status and workflow filters, sorting, pagination, and responsive execution cards.
- **Execution Details:** sample execution steps, outcome, duration, and a link to a related exception when one exists.
- **Analytics:** date-range metrics and charts calculated from the available execution and exception records.

### Exception management

- **Exception Queue:** search, severity, status, workflow, and reviewer filters; sorting and pagination.
- **Exception Review Workspace:** compare the original customer message with the original AI response, edit a separate response, add reviewer notes, and approve or reject.
- **Review history:** see decisions in the Exception Queue and Audit History during the current app session.

### Workspace experience

- Workspace and review preferences, workflow monitoring preferences, and notification preferences.
- Local sample notifications for exceptions, failed executions, and completed reviews.
- Global search across sample exceptions, executions, workflows, and session review history.
- Responsive sidebar navigation, top navigation, and mobile menu.

## Technology

- React 19 and TypeScript
- Vite 8
- Tailwind CSS 4 with the `@tailwindcss/vite` integration
- React Router 8
- Lucide React icons
- Oxlint for lint checks

The charts are built with accessible HTML/SVG and CSS; the project does not use a charting package.

## Architecture

`src/main.tsx` mounts the app. `src/app/App.tsx` provides the shared review and settings state, then starts the router. `src/app/router.tsx` maps URLs to page components inside the shared `AppLayout`.

Pages use reusable controls and surfaces from `src/components/ui/`. Feature-specific pieces live under `src/components/overview`, `src/components/exceptions`, and `src/components/analytics`. Sample records and calculations live under `src/data/`; TypeScript contracts live under `src/types/`.

Review and settings state are held in React Context. A review decision updates the exception queue, global search, notifications, audit history, and analytics for the current session. Execution records connect to exceptions through `relatedExceptionId` and `executionId`.

```mermaid
flowchart TD
  Entry[src/main.tsx] --> App[src/app/App.tsx]
  App --> Review[ReviewProvider]
  App --> Settings[SettingsProvider]
  Review --> Router[React Router]
  Settings --> Router
  Router --> Layout[AppLayout: sidebar, top bar, outlet]
  Layout --> Pages[Page components]
  Pages --> UI[Reusable UI components]
  Pages --> Data[Sample data and calculations]
  Review --> Queue[Exception Queue]
  Review --> Audit[Audit History]
  Review --> Analytics[Analytics]
  Review --> Search[Global search and notifications]
```

See [Architecture](docs/ARCHITECTURE.md) for the data flow and component responsibilities.

## Important user journeys

### Review an AI-generated exception

1. Open **Exceptions** and choose `EX-2048`, “Refund amount differs from source record.”
2. Read the customer message and compare it with the original AI response, which incorrectly says the refund was processed.
3. Edit the separate response so it does not claim that an unconfirmed refund occurred.
4. Add a short reviewer note and approve or reject the edited response.
5. Return to the queue and open **Audit History** to see the decision.

The decision is recorded only in the current browser session. It does not contact a customer or process a refund.

### Investigate an execution

1. Open **Executions** and search for `RUN-84520` (the sample execution linked to `EX-2048`).
2. Open its details to inspect the sample workflow steps and outcome.
3. Follow the related exception link to return to the review record.

### Explore analytics

1. Open **Analytics**.
2. Change the date range to see the metrics and charts recalculate from records available in that period.
3. Compare workflow performance, exception status, severity, and the plain-English observations.

Wider periods do not invent missing history. Overview totals are separate sample aggregates; the detail pages show the sample records available in their lists.

## Run locally

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (the version range required by the installed Vite version)
- npm

### Install and start

```bash
git clone <your-repository-url>
cd flowGuard
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### Build and check

```bash
npm run build
npm run lint
npm run preview
```

`npm run build` runs `tsc -b` and then creates the production files in `dist/`. `npm run preview` serves that build locally. There is no test script configured in `package.json`.

## Prototype limitations

- Pages use local sample records, not data from a business.
- Review decisions, settings, notification read states, and related interactions live in browser memory and reset after refresh.
- No backend, database, or authentication is connected.
- No AI model or external workflow runs.
- Approval does not send a customer message or perform a refund or other transaction.
- Notifications are shown in the app only; no email, push, or external alert is sent.
- Analytics describe the records in the prototype, not live service reliability or business outcomes.

FlowGuard demonstrates a frontend architecture and interaction flow. It is not a production monitoring service.

## Possible future work

Future work could add a backend API and PostgreSQL persistence, authentication and roles, incoming workflow events, a real AI integration, durable audit records, external notifications, automated tests, and production monitoring. Those capabilities are not implemented here.

## Deployment

The repository includes a Vercel rewrite so direct visits and refreshes on React Router URLs can load the SPA. Vercel settings are listed in [Development](docs/DEVELOPMENT.md). No deployment has been performed from this repository.

## Documentation

- [Product overview](docs/PRODUCT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Development guide](docs/DEVELOPMENT.md)
- [Demo guide](docs/DEMO_GUIDE.md)
