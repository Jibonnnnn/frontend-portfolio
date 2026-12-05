# Jibon — portfolio frontend

React 19 + Vite frontend for my portfolio. Projects, messages, the profile and admin sign-in are all served by a separate ASP.NET Core + SQL Server API.

## Development

Node 20.19+ is required.

```bash
npm install
npm run dev
```

Vite proxies `/api` and `/uploads` to `http://localhost:5104`, so the app runs against a local backend without CORS setup. Point it elsewhere with `API_PROXY_TARGET` in `.env.local`:

```bash
API_PROXY_TARGET=http://localhost:5200
```

## Configuration

Copy `.env.example` to `.env.local` when you need overrides.

| Variable | Where | Purpose |
| --- | --- | --- |
| `API_PROXY_TARGET` | dev only | Backend origin used by the Vite proxy (never shipped to the browser). |
| `VITE_API_BASE_URL` | production | Public origin of the deployed API, e.g. `https://api.example.com`. Leave unset if the API is on the same origin as the site. |
| `VITE_SITE_URL` | production | Public origin of the site, e.g. `https://jibon.dev`. Used for canonical and social preview URLs. |

`.env` / `.env.*` files are git-ignored; only `.env.example` is committed.

## Scripts

```bash
npm run dev       # start the dev server
npm run lint      # oxlint
npm test          # unit/component tests (Vitest + React Testing Library)
npm run test:e2e  # browser smoke tests (Playwright)
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

GitHub Actions runs lint, tests and the build for changes under `frontend-portfolio/` (see `.github/workflows/frontend.yml`).

## Testing

Unit and component tests live next to the code as `*.test.js` / `*.test.jsx` and run in jsdom. They cover the API normalizers, project filtering, date formatting, the contact form, project cards and the route error boundary.

`npm run test:e2e` starts a mock API (`e2e/mock-api.mjs`) plus the Vite dev server and drives Chromium through the main paths: home, project detail, contact, canonical/OG metadata and the admin editor. Install the browser once with:

```bash
npx playwright install chromium
```

Playwright artifacts (`test-results/`, `playwright-report/`) are git-ignored.

## Features

- **Public site** — hero/profile, about, experience timeline, skills, featured projects, project search and contact form.
- **Project detail pages** — `/projects/:slug` with description, thumbnail, image gallery and live/source links.
- **Admin dashboard** — sign in, read messages, create/edit/delete projects (slug, featured flag, thumbnail, gallery, sort order, skills) and experience entries, and update the profile/photo.
- **Launch details** — per-route title, description, canonical and Open Graph/Twitter tags, `robots.txt`, a social preview image and a retry boundary for stale lazy chunks.

## Deployment

The app uses client-side routing, so the host must serve `index.html` for unknown paths.

- **Vercel** — `vercel.json` already rewrites every path to `index.html`.
- **Other static hosts** — add an equivalent SPA fallback (an IIS `web.config` rewrite for MonsterASP.net, `_redirects` on Netlify, etc.).
- Set `VITE_API_BASE_URL` at build time when the API is hosted on a different origin than the site.
