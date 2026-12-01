# Job Tracker

Sign up, log in and track every job application (company, role, status, applied date, notes).

**Stack:** React 18 + React Router + Context API (Vite) · Node.js + Express REST API · SQLite (SQL) · JWT + bcrypt

## Features
- Sign up / log in, passwords hashed with bcrypt, stateless JWT auth (7 day expiry)
- Each user only ever sees and edits their own applications
- CRUD for applications, validation on both client and server, one central error handler
- Dashboard: filter by status, search by company, count per status (click a count to filter)
- Loading and error states on every API call; responsive from phone to laptop

## Setup
Requires Node.js 18+.

```bash
git clone https://github.com/tajinder2610/jobtrackify.git job-tracker && cd job-tracker
npm run install:all                      # installs root, server and client deps
cp server/.env.example server/.env       # then set JWT_SECRET to a long random string
npm run seed                             # creates the demo user + sample data
npm run dev                              # API on :4000, web app on :5173
```
Open http://localhost:5173.

**Demo login:** `demo@example.com` / `Demo1234!`

## Deploy for review

- **Frontend:** [https://jobtrackify-psi.vercel.app](https://jobtrackify-psi.vercel.app)
- **API:** [https://jobtrackify.onrender.com/api](https://jobtrackify.onrender.com/api)
- **Demo login:** `demo@example.com` / `Demo1234!`

Deploy the backend and frontend separately:

1. In Render, deploy the `render.yaml` Blueprint. It creates the API, generates `JWT_SECRET`, and seeds the demo account when the service starts.
2. In Vercel, import this repository and set the project root directory to `client`.
3. Set Vercel's `VITE_API_URL` environment variable to `https://jobtrackify.onrender.com/api`.
4. Set Render's `CLIENT_ORIGIN` environment variable to the Vercel production URL, then redeploy the API.
5. Open the Vercel URL and sign in with the demo login above.

The Render free API may sleep when idle, so its first request can take a little while. Its SQLite file is ephemeral and demo data is reseeded after a restart; don't use this setup for production data.

## Environment (`server/.env`)
| Variable | Purpose | Default |
|---|---|---|
| `JWT_SECRET` | Signing key for tokens (required) | – |
| `PORT` | API port | 4000 |
| `CLIENT_ORIGIN` | Allowed CORS origin | http://localhost:5173 |

## Database schema
```
users(id PK, name, email UNIQUE, password_hash, created_at)
applications(id PK, user_id FK -> users.id ON DELETE CASCADE, company, role,
             status CHECK IN (wishlist, applied, interview, offer, rejected),
             applied_date, notes, created_at, updated_at)
```
Stored in `server/data.sqlite` (created automatically, git-ignored) using `sql.js`, a pure JavaScript SQLite, so there is nothing to compile or install.

## API
Base URL `/api`. Send `Authorization: Bearer <token>` on everything except signup/login. Errors look like `{ "error": "message", "details": { "field": "reason" } }`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/signup` | `{name, email, password}` → `201 {token, user}` |
| POST | `/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/auth/me` | Current user |
| GET | `/applications?status=&search=` | List my applications (filter by status, search company) |
| GET | `/applications/stats` | `{counts: {status: n}, total}` |
| GET | `/applications/:id` | One application |
| POST | `/applications` | `{company, role, status, applied_date, notes}` → `201` |
| PUT | `/applications/:id` | Replace an application |
| DELETE | `/applications/:id` | → `204` |

Status codes: 400 validation, 401 unauthenticated, 404 not found (including other users' records), 409 duplicate email.

## Project structure
```
server/src  app.js · index.js · db.js · seed.js · validate.js
            routes/{auth,applications}.js · middleware/{auth,error}.js
client/src  App.jsx · AuthContext.jsx · api.js · pages/{AuthPage,Dashboard,ApplicationForm}.jsx
```
