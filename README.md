# PayMentor

PayMentor is a full-stack web platform that connects freelancers and companies around mission-based work, inspired by Malt. It focuses on clear mission listings, transparent budgets, and a simple end-to-end flow from publication to application, selection, and payment status.

The project is intentionally scoped to demonstrate a production-like product: authentication, role-based access, mission lifecycle, reviews, support messaging, and a minimal real-time notification mechanism. It is both a functional app and a showcase of architecture, API design, and deployment concerns.

## Product overview

PayMentor has two primary user roles:
- COMPANY: posts missions, reviews applications, selects a freelancer, and closes/completes missions.
- FREELANCE: browses missions, applies, tracks application status, and receives reviews.

Core flows:
- Mission discovery with filtering and public company profile access.
- Application management for companies with accept/reject decisions.
- Status-driven mission lifecycle (OPEN, IN_PROGRESS, DONE, CLOSED).
- Mocked payment status tied to mission closure/completion.
- Reviews for accepted freelancers once a mission is done.
- Support contact form for incoming messages.

The UI emphasizes clarity and workflow visibility (status badges, dashboard, and profile pages), while the backend enforces business rules and permissions.

## Repository structure

```
/
  backend/         Express API, MongoDB models, auth, socket server
  frontend/        React + Vite client
  .gitlab-ci.yml   CI pipeline for install/build/lint
  Dockerfile       Multi-stage build for production image
  API.md           API reference (routes and payloads)
```

## Technology stack and rationale

Backend:
- Node.js + Express for a minimal, flexible API surface.
- MongoDB + Mongoose for document modeling and flexible domain entities.
- Passport Local + JWT for authentication (stateless API, easy token-based auth).
- Helmet + CORS + rate limiting to model basic production hardening.
- Socket.io for lightweight real-time notifications (new application events).

Frontend:
- React + Vite for fast dev experience and modern build output.
- React Router for role-based routing and route guards.
- Axios for API calls with auth interceptors.
- Lightweight UI and styling in CSS for direct control and fast iteration.

CI/CD and containerization:
- GitLab CI for consistent install/build/lint in a Dockerized runner.
- Multi-stage Docker build to keep production image small and reproducible.

## Data model (backend)

Primary collections:
- User: shared model for COMPANY and FREELANCE with role-specific fields.
- Mission: title/description/budget/status/work mode; belongs to a company.
- Application: join between mission and freelance; unique by (mission, freelance).
- Review: one per (mission, company, freelance); used for profile stats.
- Payment: per mission, with mock status and amount.
- SupportMessage: contact form messages, optionally linked to a user.

Key business rules enforced in the API:
- Only COMPANY can create/close/complete missions.
- Only FREELANCE can apply to missions.
- A mission can only accept one freelancer.
- Accepting an application moves mission to IN_PROGRESS and rejects remaining pending applications.
- Closing or completing a mission marks payment as PAID for accepted freelancers and increments their balance.
- Reviews can only be created by the company on accepted missions.

## Backend architecture (how it works)

Entry points:
- `backend/src/server.js` sets up Express, connects to MongoDB, and starts Socket.io.
- `backend/src/app.js` wires middleware, routes, CORS, and static frontend serving in production.

Auth:
- Passport Local handles username/password validation.
- JWT tokens are created on login and required for protected routes.
- `requireAuth` validates token and attaches user; `requireRole` gates roles.

Routes are grouped by domain:
- Auth: register/login
- Users: profile (private) and public company/freelance profiles
- Missions: CRUD + lifecycle
- Applications: list and decisioning
- Reviews: write by company, read for freelance profiles
- Support: contact form
- External: demo integration to external APIs
- Account: email/password update and account deletion cascade

Production static hosting:
- When `NODE_ENV=production`, the backend serves the built frontend from `frontend/dist`.
- This allows a single deployment artifact in Docker with one port.

## Frontend architecture (how it works)

Routing:
- Private routes require auth and validate session using `/me`.
- Public pages exist for login/register and public profiles.

Auth handling:
- Token is stored in localStorage.
- Axios interceptor injects `Authorization: Bearer <token>` on requests.
- An auth store broadcasts token changes to update navigation and state.

Pages:
- Missions: listing with filters, status badges, and currency conversion snippet.
- Mission detail: apply, accept/reject, payment status, and review flow.
- Dashboard: company mission creation and management, freelance application tracking.
- Profile + Settings: role-specific data editing.
- Public profiles: company and freelance read-only views.
- Contact: support message form.

Real-time updates:
- Socket.io emits `application:new` to company rooms.
- Frontend simulates notification entries and keeps a small in-memory list.

## External integrations (demo)

The backend includes an example external integration for currency rates:
- Primary: exchangerate.host
- Fallback: frankfurter.app
- In-memory cache to reduce API calls and keep UI responsive

There is also a dummy product fetcher using DummyJSON to show external API access.

## Local setup

Prerequisites:
- Node.js 18+
- MongoDB (local or remote)

Backend environment (`backend/.env`):
```
MONGO_URI=mongodb://127.0.0.1:27017/paymentor
JWT_SECRET=dev_secret_change_later
PORT=3000
```

Install dependencies:
```
npm install
cd backend && npm install
cd ../frontend && npm install
```

Run both frontend and backend from the root:
```
npm run dev
```

Run separately:
```
cd backend && npm run dev
cd frontend && npm run dev
```

Vite dev server proxies `/api` to the backend (`frontend/vite.config.js`).

## Seed data (demo)

`backend/src/seed.js` populates:
- Demo companies and freelancers
- A set of missions
- A few applications and reviews
- Sample support messages

Run:
```
cd backend
npm run seed
```

Demo accounts (password: `demo123`):
- company1, company2
- freelance1, freelance2, freelance3

## Mission lifecycle and payments

Mission statuses:
- OPEN: visible and accepts applications
- IN_PROGRESS: a freelance has been accepted
- DONE: completed and paid
- CLOSED: closed (paid if accepted, otherwise no payment)

Payment handling:
- Payments are mocked (no real Stripe integration).
- On close/complete, payment is marked PAID if a freelancer was accepted.
- Freelancer balance is incremented once per paid mission.

## Security and quality choices 

- CORS: strict allowed origins (local dev hosts).
- Helmet: basic security headers.
- Rate limiting: avoids excessive request spikes.
- JWT-based auth: stateless API and clear separation of frontend and backend.
- Unique indexes: prevent duplicate applications or duplicate reviews.

## CI/CD with GitLab (.gitlab-ci.yml)

The pipeline is intentionally simple and fast:
- Uses Node 18 Docker image
- Two stages: install and build
- Caches `node_modules` for backend and frontend
- Builds and lints the frontend only (backend does not have a build step)

Runner tagging:
- `RUNNER_TAG` variable allows using tagged or untagged runners.
- Two jobs per stage: tagged and untagged, selected by `RUNNER_TAG` value.

This design keeps the pipeline portable across shared and custom runners while avoiding unnecessary backend steps.

## Docker (production image)

The Dockerfile uses multi-stage builds:
- Stage 1 (backend_deps): installs backend dependencies with `--omit=dev`.
- Stage 2 (frontend_build): installs frontend deps and builds static assets.
- Final stage: copies backend code, production deps, and `frontend/dist`.

Why this structure:
- Smaller runtime image (no dev deps, no build tools).
- Reproducible build and deploy in one artifact.
- Backend serves the built frontend, so only one container is needed.

Build and run:
```
docker build -t paymentor .
docker run -p 3000:3000 --env-file backend/.env paymentor
```

## API reference

See `API.md` for a full list of endpoints and payloads.

## What works (feature summary)

- Auth: register, login, JWT-protected routes
- Role-based UX: company vs freelance paths
- Missions: create, list, filter, detail, close, complete, delete
- Applications: apply, accept, reject, list my applications
- Reviews: post after acceptance and list on profiles
- Profiles: private and public views, role-specific updates
- Support: contact form with optional user link
- External APIs: currency rates with fallback + caching
- Real-time: socket event for new applications
- CI/CD: install, build, lint with caching
- Docker: single-image deploy with baked frontend

