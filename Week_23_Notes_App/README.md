# Notes App & Notes API

## Overview

1. **What it is:** A full-stack Notes web application built with React (Vite) on the frontend and an Express + MongoDB REST API (`notes-api`) on the backend, with JWT authentication, pinning, categories, tags, and search.
2. **Who it's for:** Learners, collaborators, and any developer cloning this repository to run or test the Notes App locally or in production.
3. **Tech stack:**
   - **Client:** React 19, Vite, React Router, Tailwind CSS, Axios
   - **Server (`notes-api`):** Node.js (`>=20`), Express 5, Mongoose (MongoDB), JWT, `bcrypt`, `cors`, `dotenv`
   - **Testing & Linting:** Vitest, Supertest, `mongodb-memory-server`, ESLint, `oxlint`, Prettier
4. **Prerequisites:**
   - [Node.js](https://nodejs.org/) `>=20.0.0` and `npm`
   - [MongoDB](https://www.mongodb.com/) running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string
   - Git
5. **Live links:**
   - **Frontend (Client):** `https://your-notes-app.vercel.app` *(replace with your deployed Vercel URL)*
   - **Notes API (Server):** `https://your-notes-api.onrender.com` *(replace with your deployed Render URL)*
   - **Team Directory API (Server):** `https://your-team-directory-api.onrender.com` *(replace with your deployed Render URL)*

---

## Setup Steps

### 1. Server (`notes-api`)

1. Clone the repository and move into `notes-api`:
   ```bash
   git clone https://github.com/judearmah/CodeQuality.git
   cd CodeQuality/Week_23_Notes_App/notes-api
   ```
2. Install server dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET` if needed:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. Ensure MongoDB is running, then optionally seed the default tags (`Work`, `Personal`, `Urgent`):
   ```bash
   npm run seed
   ```
5. Start the API server:
   ```bash
   npm run dev
   ```
6. Verify the server is healthy at `http://localhost:4000/health`:
   ```bash
   curl http://localhost:4000/health
   ```

### 2. Client (`Week_23_Notes_App` root)

1. Open a second terminal in the `Week_23_Notes_App` root directory:
   ```bash
   cd Week_23_Notes_App
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. Confirm `VITE_API_URL=http://localhost:4000` is set in `.env`.
5. Start the Vite dev server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.

---

## Environment Variables

Both folders include `.env.example` files with fake/local values:

- **Server (`notes-api/.env.example`):** `PORT`, `CLIENT_URL`, `JWT_SECRET`, `MONGO_URI`
- **Client (`.env.example`):** `VITE_API_URL`, `VITE_TEAM_API_URL`

---

## Notes API Endpoints

| Method | Path | Who | Result |
| --- | --- | --- | --- |
| `GET` | `/health` | Anyone | `200` with `{ status: "ok", db: "connected", readyState: 1 }` (or `503` if disconnected) |
| `GET` | `/stats` | Anyone | `200` with total request count and breakdown by HTTP method |
| `POST` | `/auth/register` | Anyone | `201` registers a user and returns `{ id, email }` |
| `POST` | `/auth/login` | Anyone | `200` logs in a user and returns `{ token }` |
| `GET` | `/auth/me` | Authenticated user | `200` returns `{ id, email }` for the current token |
| `GET` | `/notes` | Anyone | `200` returns notes (supports `?pinned=`, `?search=`, `?q=`, `?tag=`, `?page=`) |
| `GET` | `/notes/mine` | Authenticated user | `200` returns notes owned by the signed-in user |
| `GET` | `/notes/:id` | Anyone | `200` returns one note by ID (`404` if not found) |
| `POST` | `/notes` | Authenticated user | `201` creates a new note owned by the signed-in user |
| `PATCH` | `/notes/:id/pin` | Note owner | `200` toggles `pinned` on the note |
| `PATCH` | `/notes/:id` | Note owner | `200` updates note fields (`title`, `body`, `pinned`, `category`, `tags`) |
| `DELETE` | `/notes/:id` | Note owner | `204` deletes the note |
| `GET` | `/tags` | Anyone | `200` returns all tags sorted by name |

---

## Request and Reply Example: `POST /notes`

### Request

```http
POST /notes HTTP/1.1
Host: localhost:4000
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Read Week 23 Docs",
  "body": "Test the README on a fresh clone with no help.",
  "pinned": true,
  "category": "Study",
  "tags": []
}
```

### Reply (`201 Created`)

```json
{
  "_id": "67a1b2c3d4e5f67890123456",
  "title": "Read Week 23 Docs",
  "body": "Test the README on a fresh clone with no help.",
  "pinned": true,
  "category": "Study",
  "ownerId": "67a1b2c3d4e5f67890123400",
  "tags": [],
  "createdAt": "2026-12-06T15:30:00.000Z",
  "updatedAt": "2026-12-06T15:30:00.000Z",
  "__v": 0,
  "owner": {
    "_id": "67a1b2c3d4e5f67890123400",
    "email": "ada@example.com"
  },
  "id": "67a1b2c3d4e5f67890123456"
}
```

---

## Related Documentation

- [notes-api/README.md](notes-api/README.md) — Server-specific documentation
- [team-directory-api/README.md](team-directory-api/README.md) — Team Directory API documentation
- [RUNBOOK.md](RUNBOOK.md) — Production operations & troubleshooting runbook
