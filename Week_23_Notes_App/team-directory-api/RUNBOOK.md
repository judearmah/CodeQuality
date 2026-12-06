# Team Directory API (People App) Runbook

## 1. Service Overview

- **Frontend:** Team Directory pages (`src/pages/TeamPage.jsx`, `TeamLoginPage.jsx`, `TeamPersonFormPage.jsx`) using `src/teamApi.js` (15-second Axios timeout) and `src/utils/getErrorMessage.js` with a **Try again** button.
- **Backend (`team-directory-api`):** Express + Mongoose API (`team-directory-api/server.js`), deployed on Render (`Root Directory: team-directory-api`).
- **Database:** MongoDB Atlas (separate database from `notes-api`).
- **Key Middleware:**
  - `logger` (`team-directory-api/middleware/logger.js`): logs `METHOD /path STATUS - DURATIONms`.
  - `requireDb` (`team-directory-api/middleware/requireDb.js`): returns `503` if `mongoose.connection.readyState !== 1`.
  - `requireNonEmptyBody`, `requireAuth`, `requireAdmin`, `errorHandler` (`team-directory-api/middleware/errorHandlers.js`).

## 2. Environment Variables (Names Only)

Do not put secret values in this file. Configure all values in the hosting dashboard.

**Backend (`team-directory-api` on Render):**

- `PORT` — HTTP port (provided by Render; defaults to `4001` locally)
- `MONGO_URI` — MongoDB connection string (required; server exits on startup if missing or unreachable)
- `JWT_SECRET` — secret used to sign and verify JWTs (required; server exits on startup if missing)
- `CLIENT_URL` — allowed frontend origin for CORS (no trailing slash)
- `NODE_ENV` — set to `production` in production

**Frontend (Vercel):**

- `VITE_TEAM_API_URL` — base URL of the deployed `team-directory-api` service

## 3. Health Checks & Monitoring

- **Health endpoint:** `GET /health`
  - **Healthy (`200`):** `{ "status": "ok", "db": "connected", "readyState": 1 }`
  - **Degraded (`503`):** `{ "status": "error", "db": "disconnected", "readyState": <0|2|3> }`
- **Logs (Render Dashboard -> Logs):**
  - Startup success: `MongoDB connected: <host>` and `team-directory-api running on http://localhost:<PORT>`
  - Startup failure: `Startup failed: MONGO_URI is not set...`, `Startup failed: Could not connect to MongoDB...`, or `Startup failed: JWT_SECRET is not set...`
  - Request timing: `<METHOD> <URL> <STATUS> - <DURATION>ms`
  - Errors: `[error] <METHOD> <URL>: ...`

## 4. Common Failures & Fixes

1. **Service fails to start on Render**
   - _Symptom:_ Deploy fails immediately; logs show `Startup failed: MONGO_URI is not set` or `JWT_SECRET is not set` or `Could not connect to MongoDB`.
   - _Fix:_ Open Render -> Service -> **Environment**, add/fix `MONGO_URI` and `JWT_SECRET`, and verify MongoDB Atlas Network Access allows connections. Save and redeploy.
2. **Requests return `503 Database unavailable`**
   - _Symptom:_ `/health` returns `503` (`db: "disconnected"`); `/people`, `/departments`, and `/auth` return `503`.
   - _Fix:_ Check `MONGO_URI` and MongoDB Atlas cluster health. Restart the service once DB connectivity is restored.
3. **CORS error in browser**
   - _Symptom:_ Frontend cannot load `/people` or `/departments`; browser reports CORS blocked.
   - _Fix:_ Set `CLIENT_URL` in Render to the exact frontend origin (e.g., `https://your-app.vercel.app`, no trailing slash) and redeploy.
4. **Admin actions return `403` or login fails with `401`**
   - _Symptom:_ User cannot add/edit/delete people, or token is rejected.
   - _Fix:_ Ensure `JWT_SECRET` is set consistently and the user is signed in with an `admin` account (seeded via `npm run seed` in `team-directory-api`).
5. **Empty list or missing departments after fresh deploy**
   - _Symptom:_ `/departments` returns `[]`.
   - _Fix:_ Run `npm run seed` inside `team-directory-api` with `MONGO_URI` pointing to the production database.

## 5. Deployment & Rollback

- **Deploy:**
  1. Push changes to GitHub; Render runs `npm install` and `npm start` in `team-directory-api`.
  2. For a fresh database, run `npm run seed` in `team-directory-api` to seed departments, sample people, and the admin user.
  3. Verify `GET /health` returns `200` with `"db": "connected"`.
- **Rollback:**
  1. In Render -> **Events / Deploys**, roll back to the previous healthy deploy, or revert the offending commit in GitHub and push.
  2. Re-verify `GET /health` returns `200`.
