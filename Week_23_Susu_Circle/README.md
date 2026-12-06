# Susu Circle

A susu is a savings group where members contribute regularly and take turns receiving the pot. The React frontend connects to `susu-circle-api` backed by MongoDB Atlas and Mongoose, so users, groups, members, and contributions persist across restarts and devices.

## Live Links & Test Login

- **Live Frontend (Vercel):** `https://<your-vercel-app>.vercel.app` *(update after deploying on Vercel)*
- **Live API (Render):** `https://<your-render-service>.onrender.com` *(update after deploying on Render)*
- **API Health Check:** `https://<your-render-service>.onrender.com/health`

### Test Login

Seeded by `susu-circle-api/seed.js`:

- **Email:** `demo@susucircle.app`
- **Password:** `SusuDemo123!`

### Screenshot

![Susu Circle Live App](docs/screenshot.png)

> *(Capture a screenshot of the live Vercel app on mobile or desktop and save it as `docs/screenshot.png`.)*

## Built with

- [React](https://react.dev) (via [Vite](https://vite.dev)) and [React Router](https://reactrouter.com)
- [Tailwind CSS](https://tailwindcss.com) v4
- [axios](https://axios-http.com) for API requests
- [Express](https://expressjs.com/) + [Mongoose](https://mongoosejs.com/) + MongoDB Atlas (`susu-circle-api/`)

## Deployment Settings

### Frontend (Vercel)

- **Root Directory:** `Week_19_Susu_Circle` *(or `client` / `.` depending on your repository layout)*
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com` (no trailing slash)
- **SPA Routing:** `vercel.json` rewrites all routes to `/index.html` so refreshing any page works.

### Backend (Render)

- **Root Directory:** `Week_19_Susu_Circle/susu-circle-api` *(or `susu-circle-api`)*
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `PORT` (set automatically by Render)
  - `MONGO_URI` (MongoDB Atlas connection string pointing to `susu-prod`)
  - `JWT_SECRET` (production random secret)
  - `CLIENT_URL` (comma-separated allowed origins, e.g. `https://<your-vercel-app>.vercel.app,https://<your-preview-branch>.vercel.app`)

## Deployment Checklists

### Week 18 Checklist (Backend on Render)

- [x] `PORT` read from `process.env`, `start` script (`node server.js`), and `engines` field in `susu-circle-api/package.json`
- [x] `npm start` works locally
- [x] Project on GitHub with no `.env` file committed and `.env.example` listing every variable name
- [x] `GET /health` route reporting database connection status
- [ ] Production database `susu-prod` configured with a new production `JWT_SECRET`
- [ ] Render Web Service created and all env vars (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`) set
- [ ] Production data seeded (`npm run seed`: one test user and one sample group)
- [ ] Live API URL verified (register, login, create group, add contribution)

### Week 19 Checklist (Frontend on Vercel & End-to-End)

- [x] Clean production build (`npm run build`) with zero `localhost` references in client code
- [x] `vercel.json` rewrite rule in place so refreshing any route works
- [x] `CLIENT_URL` CORS allowlist implemented in `susu-circle-api/server.js` (supports comma-separated production + preview URLs)
- [ ] Vercel project created with `VITE_API_URL` set to the live Render URL
- [ ] `CLIENT_URL` on Render set to the live Vercel URL
- [ ] At least one branch preview deployment created on Vercel and its preview URL added to `CLIENT_URL` on Render
- [ ] Six-step Week 17 demo passing on the live link from a phone on mobile data
- [ ] README updated with live URLs, screenshot, and Vibe Coding Log entry

### Week 20 Checklist (Hardening & Runbook)

- [x] `errorHandler`: plain sentence for 500s in production, plus `ValidationError`, `CastError`, and duplicate-key (`11000`) responses
- [x] `connectDB` exits with a clear, secret-free message on failure; `requireDb` returns `503` when MongoDB is disconnected
- [x] Request `logger` with status & timing and `sanitizeLog` redacting secrets/tokens/MongoDB URIs
- [x] React: `getErrorMessage`, **Try again** buttons, `8000ms` timeout, `getWithRetry` for read (`GET`) requests only, and loading/error/empty states on every page
- [x] [RUNBOOK.md](RUNBOOK.md) (5 sections, environment variable names only)
- [x] [Failure Drill Log](docs/drill-log.md) (3 executed drills) and [Vibe Coding Log 06](docs/log-06.md)
- [ ] Redeploy live API (Render) & frontend (Vercel) with Week 20 changes and verify Week 17 demo passing

## Rollback & Troubleshooting

### How to Roll Back

- **Frontend (Vercel):** Open the Vercel project **Deployments** tab, find the last known working production deployment, click the **`...`** menu, and select **Promote to Production** (instant rollback without rebuilding).
- **Backend (Render):** Open the Render service **Events** / **Deploys** tab and click **Rollback to this deploy** on the last healthy deploy, or run `git revert <bad-commit>` and push to `main` to trigger a clean redeploy.
- **Environment Variable Change:** If a bad env var (`VITE_API_URL` or `CLIENT_URL`) caused the outage, fix the variable and trigger a redeploy (Vercel bakes `VITE_API_URL` at build time, so changing it requires a redeploy).

### Which Side to Check First When It Breaks

Always isolate **API vs. Frontend** before editing code:

1. **Check the API directly first:** Open `https://<your-render-service>.onrender.com/health` in a browser or `curl`.
   - If `/health` times out or returns `503` (`database: "disconnected"`), the issue is on **Render / MongoDB Atlas** (cold start, bad `MONGO_URI`, or Atlas IP allowlist). Check Render **Logs**.
   - If `/health` returns `200 { status: "ok", database: "connected" }`, the backend is healthy — move to step 2.
2. **Check Browser DevTools (Network & Console tabs):**
   - **CORS error (`Access-Control-Allow-Origin` missing or 403):** The API is rejecting the frontend origin. Verify `CLIENT_URL` on Render matches the exact Vercel URL (including `https://` and no trailing slash, plus any preview URL).
   - **Requests going to `undefined` or wrong host:** `VITE_API_URL` was missing or wrong when Vercel built the app. Fix `VITE_API_URL` in Vercel **Environment Variables** and **Redeploy**.
   - **404 on page refresh:** Check `vercel.json` rewrite rules and Vercel **Root Directory**.
   - **401 Unauthorized on writes:** Token expired or missing — log out and log back in, and confirm `JWT_SECRET` on Render hasn't changed unexpectedly.

## Run Locally

You need two terminals because the API server and the React app run separately.

**Terminal 1: the API server**

```bash
cd susu-circle-api
npm install
cp .env.example .env
# Add your MongoDB Atlas connection string to MONGO_URI in susu-circle-api/.env
npm run dev
```

**Terminal 2: the React app**

```bash
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:4000 is set in .env
npm run dev
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Home with an at-a-glance summary |
| `/login` | Sign in or register |
| `/groups` | All groups (search, sort, paginate) |
| `/groups/mine` | Groups owned by the signed-in user |
| `/groups/new` | Create group |
| `/groups/:id` | One group: members, record a contribution, contribution history, delete group |
| `*` | Not Found |

## Project structure

```text
.env.example
vercel.json
src/
  api.js
  components/
    Header  Navbar  DataGate  RequestStatus  Field
    GroupList  GroupSummaryCard  GroupCard  MemberRow
    PaginatedGroupsView  PayoutOrder
    RecordContributionForm  ContributionList
  hooks/
    useFetch.js  useForm.js
  pages/
    Home  LoginPage  GroupsPage  MyGroupsPage  CreateGroupPage  GroupPage  NotFound
  utils/
    totals.js  validation.js  dates.js  payoutOrder.js
  App.jsx
  main.jsx
susu-circle-api/
  config/  controllers/  middleware/  models/  routes/  test/  utils/
  seed.js  server.js  .env.example
```
