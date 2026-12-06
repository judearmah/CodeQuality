# Team Directory API (`team-directory-api`)

## What It Is

An Express 5 and MongoDB REST API for managing a company's Team Directory—people, their roles, availability, and departments—with JWT authentication and role-based access control (`member` vs `admin`).

---

## Setup Steps

1. Navigate to the `team-directory-api` directory:
   ```bash
   cd team-directory-api
   ```
2. Install dependencies (requires Node.js `>=20`):
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. Make sure MongoDB is running (or update `MONGO_URI` in `.env`) and ensure `JWT_SECRET` is set in `.env`.
5. Seed initial departments, sample people, and the default admin account (`admin@team.local` / `admin123`):
   ```bash
   npm run seed
   ```
6. Start the server:
   ```bash
   npm run dev
   ```
   The API listens on `http://localhost:4001` (or `PORT` from `.env`).
7. Verify the `/health` endpoint:
   ```bash
   curl http://localhost:4001/health
   ```
   Expected response (`200 OK`):
   ```json
   { "status": "ok", "db": "connected", "readyState": 1 }
   ```

---

## Environment Variables (`.env.example`)

| Variable | Description | Example (fake) |
| --- | --- | --- |
| `PORT` | HTTP port for the server | `4001` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign and verify JWTs | `change-this-secret` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/team_directory_api` |

---

## Endpoints

| Method | Path | Who | Result |
| --- | --- | --- | --- |
| `GET` | `/health` | Anyone | `200` with `{ status: "ok", db: "connected", readyState: 1 }` (or `503` if DB is disconnected) |
| `POST` | `/auth/register` | Anyone | `201` creates a user (`member` or `admin`) and returns `{ id, email, role }` |
| `POST` | `/auth/login` | Anyone | `200` verifies credentials and returns `{ token }` (JWT, 1h expiry) |
| `GET` | `/auth/me` | Authenticated user | `200` returns `{ id, email, role }` for the signed-in user |
| `GET` | `/people` | Authenticated user | `200` returns paginated people (`?available=`, `?role=`, `?search=`, `?page=`) |
| `GET` | `/people/:id` | Authenticated user | `200` returns one person by ID (`404` if not found) |
| `POST` | `/people` | Admin only | `201` creates a new person |
| `PATCH` | `/people/:id` | Admin only | `200` updates a person's fields |
| `DELETE` | `/people/:id` | Admin only | `204` deletes a person |
| `GET` | `/departments` | Authenticated user | `200` lists all departments sorted by name |
| `POST` | `/departments` | Admin only | `201` creates a new department (`name`, `location`) |
| `GET` | `/departments/:id/people` | Authenticated user | `200` lists all people belonging to the department |
