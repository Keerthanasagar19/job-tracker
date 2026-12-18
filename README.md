# Job Application Tracker (MERN)

A full-stack app that helps job seekers track applications through a pipeline (Wishlist → Applied → Interview → Offer / Rejected), with notes, search, filtering and a status summary dashboard.

**Problem it solves:** job hunters juggle dozens of applications across emails and spreadsheets. This keeps them in one searchable place with a clear status for each.

## Features
- Register / login with JWT authentication (passwords hashed with bcrypt)
- Create, view, edit, delete applications (each user sees only their own data)
- Quick status change from the list, search by company/role, filter by status, sort
- Dashboard counts per status (MongoDB aggregation)
- Server-side validation (Zod) with per-field errors shown in the UI
- Central error handling with consistent JSON errors; loading and error states in the UI
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite, React Router) · Node.js · JWT · Zod · Jest/Supertest

## Architecture
```
client (React, Vite)  --/api proxy-->  server (Express)  -->  MongoDB
  pages/ components/                    routes -> middleware (auth, validate)
  context/AuthContext                          -> controllers -> models
  services/api.js (all fetch calls)            -> errorHandler
```
```
server/src/{config,models,controllers,routes,middleware}   server/tests
client/src/{pages,components,context,services}
```

### API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Current user |
| GET | /api/applications?status=&q=&sort= | List (filter/search/sort) |
| POST | /api/applications | Create |
| GET/PUT/DELETE | /api/applications/:id | Read / update / delete |
| GET | /api/applications/stats | Counts by status |

## Setup
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> && cd job-tracker

# Backend
cd server
cp .env.example .env     # edit MONGO_URI / JWT_SECRET
npm install
npm run dev              # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```
Covers: register/login, duplicate email, validation errors, auth protection, CRUD, filtering/search, stats, ownership isolation, invalid ID handling.

## Screenshots
_Add screenshots / demo link here (login, dashboard, add form, validation error)._

## Known limitations
- No password reset or email verification
- JWT stored in localStorage (an httpOnly cookie would be safer in production)
- No pagination on the applications list
- No frontend automated tests (backend is covered)
- No rate limiting on auth routes

## AI development experience (Code0)
> **TODO – write this yourself from real usage.** Describe overall how you used the Code0 VS Code extension, then list 3–5 specific tasks. For each: what you asked, how it helped, what you verified independently, and the outcome.

### 1. <task>
- **Prompt / what I asked:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

### 2. <task>
### 3. <task>
