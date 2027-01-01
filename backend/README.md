# FlowGuard backend

This folder contains the independent Express and TypeScript API project. Prisma ORM 7 connects to PostgreSQL through its `pg` driver adapter.

## Local setup

1. Run `npm install` from this directory.
2. Copy `.env.example` to `.env` and replace the `DATABASE_URL` placeholders with the connection details for your PostgreSQL database.
   - In PowerShell, run `Copy-Item .env.example .env`.
   - Do not commit `.env`; local environment files are ignored by Git.
3. Run `npm run db:generate` to generate the Prisma Client.
4. Run `npm run dev` to start the development server.

The API uses these environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Local HTTP port | `4000` |
| `NODE_ENV` | Runtime environment label | Not currently used by app behavior |
| `FRONTEND_ORIGIN` | Browser origin allowed to call this API | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma | Not configured |

The Prisma schema is in `prisma/schema.prisma`. Generated client code is written to `src/generated/prisma/` and is ignored by Git. Both `npm run dev` and `npm run build` generate it automatically.

## Database migrations

After adding or changing models in `prisma/schema.prisma`, create and apply a local development migration:

```powershell
npm run db:migrate -- --name init
```

Use a descriptive migration name for later schema changes. This command requires a reachable database specified by `DATABASE_URL`.

Other database commands:

- `npm run db:generate` regenerates the Prisma Client without connecting to the database.
- `npm run db:migrate:status` shows whether local migrations have been applied.
- `npm run db:migrate:deploy` applies existing migrations in a deployment environment; it does not create migrations.

The Prisma CLI reads environment variables through `prisma.config.ts`. If `DATABASE_URL` is not set, client generation and the TypeScript build still work, but migration commands cannot connect to a database.

## Development seed data

Configure `.env` for a local development database. The seed refuses to run unless `NODE_ENV=development`, the PostgreSQL host is local (`localhost`, `127.0.0.1`, or `::1`), and the database name ends in `_dev` or `_development`. Never point a development seed at production.

Run the seed explicitly from this directory:

```powershell
npm run db:seed
```

Prisma 7 does not run seed scripts automatically. This seed creates or reuses the `flowguard-development` workspace, its four existing workflows, default workspace preferences, and the frontend's sample executions, steps, and exceptions. It does not create review decisions.

The sample records use stable timestamps based on a fixed UTC reference time. Upserts use existing unique keys and do not update records that are already present. Before adding execution and exception data, the script checks that existing records have the expected workflow and execution relationships; conflicting records stop the transaction rather than being overwritten.

Verify the records in PostgreSQL with Prisma Studio:

```powershell
npx prisma studio
```

Check `Workspace` for the `flowguard-development` slug and its related `Workflow` and `WorkspacePreferences` records. The seed creates the sample `Execution`, ordered `ExecutionStep`, and `Exception` records while preserving public IDs such as `RUN-84520` and `EX-2048`. Re-running the command does not create duplicates or overwrite existing records.

## Health check

`GET /api/v1/health` reports API status and database connectivity separately. It returns HTTP 200 when the database is connected. If `DATABASE_URL` is missing or the database cannot be reached, it returns HTTP 503 and reports the API as healthy with the database status as `not_configured` or `unavailable`.

## API

All endpoints use the seeded `flowguard-development` workspace. Route IDs are public IDs such as `RUN-84520` and `EX-2048`; internal database UUIDs are not used as API identifiers.

### Endpoints

- `GET /api/v1/workflows`
- `GET /api/v1/workflows/:id`
- `GET /api/v1/executions`
- `GET /api/v1/executions/:id`
- `GET /api/v1/exceptions`
- `GET /api/v1/exceptions/:id`
- `PUT /api/v1/exceptions/:id/review`
- `GET /api/v1/audit-events`

List responses use `{ "data": [...], "pagination": { "total", "page", "pageSize", "totalPages" } }`. Defaults are `page=1` and `pageSize=10`; page size must be between 1 and 100. Detail responses use `{ "data": {...} }`.

List endpoints support `search`, `page`, `pageSize`, `sortBy`, and `sortOrder` (`asc` or `desc`). Executions additionally support `status` and `workflow`; exceptions support `status`, `workflow`, `severity`, `assignment` (`Assigned` or `Unassigned`), and `resolvedAfter` (an ISO date/time). Exception status accepts a comma-separated list, such as `status=Open,In%20Review`. Filter values match the frontend labels and workflow IDs; `All` is accepted as no filter.

- Execution `sortBy`: `startedAt` or `durationMs` (default `startedAt`, descending).
- Exception `sortBy`: `detectedAt`, `severity`, or `status` (default `detectedAt`, descending).
- Workflow `sortBy`: `name` or `createdAt` (default `name`, descending).
- Audit event `sortBy`: `createdAt`, `eventType`, or `exceptionId` (default `createdAt`, newest first).

Example requests:

```text
GET http://localhost:4000/api/v1/executions?status=Needs%20review&workflow=refund-handling&page=1&pageSize=10&sortBy=startedAt&sortOrder=desc
GET http://localhost:4000/api/v1/exceptions?severity=Critical&assignment=Assigned&search=refund
GET http://localhost:4000/api/v1/exceptions?status=Open,In%20Review&page=1&pageSize=10
GET http://localhost:4000/api/v1/executions/RUN-84520
GET http://localhost:4000/api/v1/exceptions/EX-2048
GET http://localhost:4000/api/v1/audit-events?eventType=ReviewApproved&workflow=invoice-processing&from=2027-01-01
```

Invalid query values return HTTP 400, unknown public IDs return HTTP 404, and unexpected errors return a generic HTTP 500 JSON response. List queries, counts, filters, and pagination are performed in PostgreSQL through Prisma.

Audit history supports `search`, `eventType` (`ReviewApproved` or `ReviewRejected`), `exception` (an exception public ID), `workflow` (a workflow public ID), `from` and `to` (inclusive UTC calendar dates in `YYYY-MM-DD` format), `sortBy`, `sortOrder`, `page`, and `pageSize`. Unknown exception or workflow filter IDs and invalid date ranges return HTTP 400. Events include the status change, reviewer, saved notes and corrected response, exception, workflow, execution, and event time. They are ordered newest first by default.

### Save a review decision

Send the decision using the exception's public ID:

```text
PUT http://localhost:4000/api/v1/exceptions/EX-2048/review
Content-Type: application/json

{
  "decision": "Approved",
  "correctedResponse": "I will check the refund status and get back to you.",
  "reviewerNotes": "Checked the order details.",
  "reviewerName": "Taylor Morgan"
}
```

The decision must be `Approved` or `Rejected`. An approval needs a non-empty corrected response; reviewer notes may be empty. In one database transaction, the route updates the current `ReviewDecision` row (one per exception), updates exception status and resolution information, and appends an `AuditEvent`. Re-reviewing an exception creates another event without changing earlier events. The event stores the status before and after the action and a copy of that action's notes and corrected response. The route does not change the original message, original AI response, severity, or execution relationship. Closed exceptions without a saved decision return HTTP 409; unknown exception IDs return HTTP 404; invalid input returns HTTP 400.

Audit events can only be created by the review route; there are no API routes to edit or delete them. The reviewer name comes from the frontend's current demo value. There is no authentication, so the API does not verify who submitted a decision. `ReviewDecision` stores the latest decision, while `AuditEvent` preserves each review action performed after the audit feature was added. Earlier review rows are not backfilled because their previous exception status was not recorded.

## Production build

- `npm run build` compiles TypeScript into `dist/`.
- `npm start` runs the compiled server.

## Run the frontend and backend together

1. Configure `backend/.env` for your local PostgreSQL database and run the backend from `backend/` with `npm run dev`.
2. In the repository root, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if the backend uses a different address.
3. Run `npm run dev` from the repository root and open the Vite URL, normally `http://localhost:5173`.

The backend allows the origin in `FRONTEND_ORIGIN` (default `http://localhost:5173`). The frontend environment file contains only the API URL; never put database credentials in it. Execution, exception, and Audit History pages read from the development database; review decisions are saved there as well. Settings and notifications remain local to the current browser session.
