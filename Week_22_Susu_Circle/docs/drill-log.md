# Failure Drill Log (Week 20)

This log records three controlled failure drills executed against the Susu Circle backend (`susu-circle-api/`) and React frontend (`src/`) to verify graceful failure messages, safe logs, and recovery steps.

---

## Drill 1: Missing `MONGO_URI` on API Startup (`connectDB` Failure)

- **What we broke:** Unset `MONGO_URI` in the API process environment and invoked `connectDB()` (`susu-circle-api/config/db.js`).
- **What users saw:** The API process refused to start rather than booting in a broken state. If the frontend was open, `getWithRetry` attempted the read and `DataGate` displayed `"Could not reach the server. Please check your connection and try again."` with a **Try again** button.
- **What the logs said:**
  ```text
  Startup failed: MONGO_URI environment variable is not set.
  Command exited with code 1.
  ```
- **Resolution & verification:** Restored `MONGO_URI` in the environment and restarted the server; `connectDB` connected with `serverSelectionTimeoutMS: 5000` and logged `MongoDB connected: <host>`.

---

## Drill 2: Database Disconnected While API Is Running (`requireDb` 503 Guard + Frontend Retry)

- **What we broke:** Started the Express app (`createApp()`) without an active MongoDB connection (`mongoose.connection.readyState === 0`), simulating a dropped Atlas connection or paused cluster, and sent `GET /health`, `GET /groups`, `GET /members`, `GET /contributions`, and `POST /auth/login`.
- **What users saw:**
  - `/health` returned HTTP `503` with `{"status":"degraded","database":"disconnected"}`.
  - All database-backed routes returned HTTP `503` with `{"error":"The database is temporarily unavailable. Please try again in a moment."}`.
  - On the React frontend, `getWithRetry` automatically retried the `GET` request twice (3 total attempts) before `DataGate` displayed `"We couldn't load your groups."` along with `"The database is temporarily unavailable. Please try again in a moment."` and a **Try again** button.
  - Write requests (`POST /auth/login`) were **not** retried by `getWithRetry` and failed cleanly once.
- **What the logs said:**
  ```text
  [2026-12-05T17:32:35.238Z] GET /health 503 (1ms)
  [2026-12-05T17:32:35.249Z] GET /groups 503 (0ms)
  [2026-12-05T17:32:35.253Z] GET /members 503 (1ms)
  [2026-12-05T17:32:35.256Z] GET /contributions 503 (1ms)
  [2026-12-05T17:32:35.299Z] POST /auth/login 503 (1ms)
  ```
- **Resolution & verification:** Verified by automated test `health check (503 when disconnected), unknown route (404), and requireDb (503) guard` in `susu-circle-api/test/api.test.js` and `getWithRetry` test in `src/api.test.js`.

---

## Drill 3: Unhandled 500 Error in Production (`NODE_ENV=production`) with Secret Redaction

- **What we broke:** Triggered `errorHandler` with `NODE_ENV=production` using a simulated internal error whose message contained a MongoDB connection string with credentials (`mongodb+srv://admin:secretpass@cluster.mongodb.net failed`) and a request URL containing a `?token=supersecret` query parameter.
- **What users saw:** HTTP `500` with a plain, polite sentence and zero internal details or stack traces:
  ```json
  { "error": "Something went wrong on our end. Please try again in a moment." }
  ```
- **What the logs said:**
  ```text
  [2026-12-05T17:32:35.303Z] ERROR GET /groups?token=%5BREDACTED%5D -> 500: mongodb+srv://***:***@cluster.mongodb.net failed
  ```
  Both the `token` query parameter and the MongoDB username/password were redacted before reaching stdout/stderr.
- **Resolution & verification:** Verified by automated tests `errorHandler handles CastError, ValidationError, duplicate-key 11000, and production 500s` and `sanitizeText and sanitizeUrl redact secrets, Bearer tokens, and MongoDB URIs` in `susu-circle-api/test/api.test.js`.
