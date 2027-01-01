# Development guide

## Prerequisites and setup

Use Node.js `^20.19.0` or `>=22.12.0` and npm. The Node range follows the Vite version installed in this repository. The backend also requires a local PostgreSQL development database.

```bash
git clone <your-repository-url>
cd flowGuard
npm install
npm run dev
```

Vite prints the local address. The frontend reads `VITE_API_BASE_URL` from the root `.env` file. Copy `.env.example` to `.env`; its default points to the local backend. Database credentials belong only in `backend/.env`.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite's local development server. |
| `npm run build` | Runs `tsc -b`, then creates a production bundle in `dist/`. |
| `npm run lint` | Runs Oxlint. |
| `npm run preview` | Serves the built `dist/` app locally. |

There is no test script or test framework configured at this time.

## Run with the backend

Configure `backend/.env` using `backend/.env.example`, then start the backend in one terminal:

```powershell
Set-Location backend
npm install
npm run dev
```

In a second terminal, from the repository root, configure the frontend API URL and start Vite:

```powershell
Copy-Item .env.example .env
npm run dev
```

The backend listens on port `4000` by default and allows the Vite origin `http://localhost:5173`. Change `FRONTEND_ORIGIN` in `backend/.env` if Vite uses another port. The backend must be connected to the seeded development database for workflow, execution, and exception pages to load.

## Where to look first

1. `src/main.tsx` and `src/app/App.tsx` show how the app starts and where the shared providers are placed.
2. `src/app/router.tsx` shows the route list.
3. `src/components/layout/AppLayout.tsx` and `Sidebar.tsx` show the shared application frame.
4. A route component in `src/pages/` shows how a page uses UI and feature components.
5. `src/types/` describes the shapes used by the records and state.
6. `src/data/` contains sample data and calculations.
7. `src/context/` contains review and settings state shared between pages.
8. `src/components/ui/` and `src/index.css` show shared controls, tokens, and responsive styling.

## Add a page or component

For a new screen, create a page component under `src/pages/`, give it a `PageHeader`, and use shared UI components where they fit. Add a route in `src/app/router.tsx`. Add feature-specific pieces under `src/components/<feature>/` rather than placing a large screen in one file.

For a new data shape, add a named interface or type under `src/types/`. Keep sample records or pure calculations under `src/data/`, separate from the page markup. Use Context only when multiple routes need to read or update the same state; local component state is enough for a page-only control.

Use existing design tokens and Tailwind utilities. Add shared CSS in `src/index.css` only when a reusable layout or visual rule is clearer there. Keep user-facing copy explicit about whether an action changes only this prototype or an external system.

## Vercel deployment settings

`vercel.json` configures the client-side route fallback. Vercel's Vite guidance calls for a rewrite to `index.html` so a direct visit or refresh on a React Router route can load the SPA ([Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)).

When importing the repository into Vercel, use:

- Framework preset: **Vite** (automatic detection is expected)
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: the folder containing this `package.json`
- Set `VITE_API_BASE_URL` to the deployed API URL ending in `/api/v1`; keep database credentials out of frontend variables.

After deploying, open `/`, `/exceptions/EX-2048`, `/executions/RUN-90005`, `/analytics`, and `/settings` directly, then refresh each page. The route fallback is configured in the repository, but no deployment has been created or verified from here.

The app's not-found screen is client-side. With this SPA fallback, an unknown path can still receive the app shell with an HTTP 200 response; serving a true HTTP 404 would need server-side or prerendered route handling.

## Repository audit notes

- No `.env` file or credential was found in tracked project files during the Phase 11 audit.
- No `console.log`, `debugger`, or TODO/FIXME marker was found in the application source.
- `src/pages/SectionPage.tsx` is not currently referenced by the router. It is retained because it is a small legacy placeholder and removing it does not help demo readiness.
- `dist/` and `node_modules/` are ignored by Git.
