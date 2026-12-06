# Log 03 — Clean Express Structure (`susu-circle-api`)

**Feature:** Restructured `susu-circle-api` around `routes/`, `controllers/`, `middleware/`, `data/`, and a lean `server.js` entrypoint while keeping every endpoint, payload, and status code identical for the React app.

**ASK:** "Restructure `susu-circle-api` around `routes`, `controllers`, `middleware`, `data`, and `server.js` (only sets up) with `logger`, `validateGroup`, `findGroup`, `validateContribution`, `notFound`, and `errorHandler`, plus an updated README with the folder tree, endpoint list, and middleware explanations."

**READ & EXPLAIN:** Reviewed `src/app.js`, `src/routes/*`, `src/data/store.js`, `src/utils/validators.js`, and `test/api.test.js` in `susu-circle-api`. Extracted all route handlers into `controllers/` (`groupsController.js`, `membersController.js`, `contributionsController.js`), kept `routes/` (`groups.js`, `members.js`, `contributions.js`) purely for wiring paths to middleware and controllers, moved starter data into `data/store.js` with `resetStore()` for tests, and added `utils/httpError.js` so validation and lookup errors flow into one central `errorHandler`. In `server.js`, mounted `cors()`, `express.json()`, `logger`, the three routers, `notFound`, and `errorHandler` in order.

**TEST:** Ran `npm --prefix susu-circle-api test` (`node --test`): all 3 API test suites passed (including `GET /` and `404` unknown route handling via `notFound` + `errorHandler`). Also ran `npm test` (6/6 passing), `npm run lint` (0 warnings, 0 errors), and `npm run build` in the React app.

**CHANGED & LEARNED:** Separating `findGroup`, `validateGroup`, and `validateContribution` from controllers keeps handlers short and focused on business state, while forwarding `HttpError` via `next(err)` lets `errorHandler` format all `400`/`404`/`500` responses in a single place without changing any behaviour seen by the React frontend.
