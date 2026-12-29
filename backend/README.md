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
| `DATABASE_URL` | PostgreSQL connection string used by Prisma | Not configured |

The Prisma schema is in `prisma/schema.prisma`. It currently contains the PostgreSQL and client configuration; application models will be added as their data requirements are implemented. Generated client code is written to `src/generated/prisma/` and is ignored by Git. Both `npm run dev` and `npm run build` generate it automatically.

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

## Health check

`GET /api/v1/health` reports API status and database connectivity separately. It returns HTTP 200 when the database is connected. If `DATABASE_URL` is missing or the database cannot be reached, it returns HTTP 503 and reports the API as healthy with the database status as `not_configured` or `unavailable`.

## Production build

- `npm run build` compiles TypeScript into `dist/`.
- `npm start` runs the compiled server.
