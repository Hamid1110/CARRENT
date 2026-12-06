# Safar Rent a Car — CS4032 Semester Project (Full-Stack Next.js)

| | |
|---|---|
| **Group** | G__ |
| **Topic** | #19 — Car rental |
| **Members** | Hamid Nadeem (24I-2133) · Saraan Sikandar (24I-2080) · Sameer Hussain (24I-2042) |
| **Repository** | https://github.com/Hamid1110/CARRENT |
| **Video demo** | _add Google Drive link (Anyone with the link → Viewer)_ |
| **Live (Vercel)** | _not deployed_ |

## About the app

Safar is a car rental website for Pakistan. It started as our Assignment 3 frontend (mock data in React state) and is now a full-stack app:

- **MongoDB + Prisma** store users, cars, bookings, reviews, promo codes, road trips, site settings, contact messages and uploaded pictures.
- **Auth.js (NextAuth v5)** handles register / login / logout with bcrypt-hashed passwords and a signed JWT session cookie.
- **Three roles**: customers (`USER`) book cars, save favourites and write reviews; car owners (`OWNER`) list their own cars and manage bookings for them; admins (`ADMIN`) manage everything.
- **`proxy.ts`** turns away logged-out users and non-admins before a page loads, and every page, Server Action and Route Handler checks the session and role again on the server.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 6, MongoDB, Auth.js v5, Zod, bcryptjs.

## Setup

Requirements: Node.js 20+, and MongoDB running as a **replica set** (Prisma needs one for writes). MongoDB Atlas is already a replica set. For a local MongoDB, add this to `mongod.cfg` and restart the service, then run `rs.initiate()` once in `mongosh`:

```yaml
replication:
  replSetName: rs0
```

```bash
npm install                    # also runs "prisma generate"
cp .env.example .env           # then fill in DATABASE_URL and AUTH_SECRET (npx auth secret)
npx prisma db push             # creates the collections and indexes (MongoDB's version of "prisma migrate dev")
npx prisma db seed             # 4 users, 24 cars, 5 deals, 8 road trips, bookings, reviews
npm run dev                    # http://localhost:3000
```

`npx prisma migrate dev` is for SQL databases only; MongoDB uses `prisma db push`. See [prisma/migrations/README.md](prisma/migrations/README.md). Open the database with `npx prisma studio`.

### Environment variables (`.env.example`)

| Variable | Needed | What it is |
|---|---|---|
| `DATABASE_URL` | yes | MongoDB connection string (replica set) |
| `AUTH_SECRET` | yes | Secret that signs the session cookie |
| `AUTH_TRUST_HOST` | yes | `true` so Auth.js accepts localhost / your host |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | optional | GitHub OAuth app. When empty, the GitHub button is hidden |

## Test logins

| Role | Email | Password |
|---|---|---|
| Admin | `admin@test.com` | `Admin@123` |
| Owner (car host) | `owner@test.com` | `Owner@123` |
| User | `user@test.com` | `User@123` |
| Second user (for ownership tests) | `user2@test.com` | `User@123` |

## Roles and permissions

| Can… | Visitor | USER | OWNER | ADMIN |
|---|:-:|:-:|:-:|:-:|
| Browse cars, compare, road trips, contact form | ✓ | ✓ | ✓ | ✓ |
| Book a car, save cars, write reviews | | ✓ | ✓ | ✓ |
| See / cancel **own** bookings | | ✓ | ✓ | ✓ |
| Add / edit / delete **own** cars, set status of bookings for them | | | ✓ | ✓ |
| Manage every car, promo codes, road trips, site settings | | | | ✓ |
| See every booking, change user roles, read contact messages | | | | ✓ |

## Pages

| Route | Access | What it shows |
|---|---|---|
| `/` | Public | Home: hero slideshow, browse by type, featured cars |
| `/cars` | Public | Search, filter and sort all cars |
| `/cars/[id]` | Public (booking + review need login) | One car, read from the DB in a Server Component; booking form; reviews |
| `/road-trips`, `/compare`, `/match`, `/about`, `/contact` | Public | Trip planner and promo codes, compare & drag race, car quiz, about, contact form (saved to DB) |
| `/login`, `/register` | Logged-out only (logged-in users are sent to their dashboard) | Credentials login / sign-up (customer or car owner) |
| `/dashboard` | Login | Overview: stats and upcoming trips |
| `/dashboard/bookings` | Login | Your own bookings, cancel a pending one, digital key |
| `/dashboard/bookings/[id]` | Login + ownership | One booking. Someone else's id → "403 Not your booking" |
| `/dashboard/saved` | Login | Saved cars (many-to-many User ↔ Car) |
| `/dashboard/owner` | OWNER or ADMIN | Your listed cars (add / edit / delete / pause) and bookings for them |
| `/admin` | ADMIN | Cars, promo codes, road trips, all bookings, users & roles, messages, site settings |
| `/forbidden` | — | 403 page for a role that may not open a page |
| `/bookings`, `/saved` | — | Old Assignment 3 links, redirect into `/dashboard` |

Proxy rules (`proxy.ts`, matcher `/dashboard/:path*`, `/admin/:path*`, `/login`, `/register`):
logged-out → `/login?callbackUrl=<page>`; logged-in on `/login` or `/register` → own dashboard; non-admin on `/admin/*` → `/forbidden`; customers on `/dashboard/owner` → `/forbidden`.

## API endpoints

All responses are JSON. Errors always look like `{ "error": "Car not found." }` with status 400 (invalid input), 401 (not logged in), 403 (logged in but not allowed), 404 (not found), 409 (conflict, e.g. duplicate email or overlapping dates) or 500 (server error, no stack trace). A Postman collection is in [docs/Safar-API.postman_collection.json](docs/Safar-API.postman_collection.json) (run a "Log in as …" request first; Postman keeps the cookie).

| Method | Path | Auth | Role | Request body | Response |
|---|---|---|---|---|---|
| GET | `/api/cars` | No | — | Query: `q`, `type`, `city`, `minPrice`, `maxPrice`, `available`, `sort` (`price-asc`/`price-desc`/`rating`/`newest`), `page`, `limit` | 200 `{ cars, page, limit, total, totalPages }` |
| POST | `/api/cars` | Yes | ADMIN, OWNER | Car fields (`name, brand, model, year, type, image, pricePerDay, discount, seats, transmission, fuel, city, description, features[], gallery[]`) | 201 `{ car }` |
| GET | `/api/cars/:id` | No | — | — | 200 `{ car }` · 404 |
| PATCH / PUT | `/api/cars/:id` | Yes | ADMIN, or OWNER of the car | Any car fields | 200 `{ car }` · 403 · 404 |
| DELETE | `/api/cars/:id` | Yes | ADMIN, or OWNER of the car | — | 200 `{ message }` · 403 · 404 |
| GET | `/api/cars/:id/reviews` | No | — | — | 200 `{ reviews }` |
| POST | `/api/cars/:id/reviews` | Yes | any | `{ rating, text }` | 201 `{ review }` |
| GET | `/api/bookings` | Yes | any (USER: own, OWNER: own + their cars, ADMIN: all) | Query: `status`, `mine=true` | 200 `{ bookings }` |
| POST | `/api/bookings` | Yes | any | `{ carId, customerName, phone, email, city, pickupDate, returnDate, withDriver, insurance, promoCode }` | 201 `{ booking }` · 409 overlap |
| GET | `/api/bookings/:id` | Yes | owner of booking / owner of car / ADMIN | — | 200 `{ booking }` · 403 · 404 |
| PATCH | `/api/bookings/:id` | Yes | customer: cancel own pending · car owner / ADMIN: any status | `{ status }` | 200 `{ booking }` · 403 |
| DELETE | `/api/bookings/:id` | Yes | ADMIN | — | 200 `{ message }` |
| GET | `/api/deals` | No (`?all=true`: ADMIN) | — | — | 200 `{ deals }` |
| POST | `/api/deals` | Yes | ADMIN | `{ title, description, code, discountPercent, appliesTo, minDays, validUntil, active }` | 201 `{ deal }` · 409 code taken |
| PATCH | `/api/deals/:id` | Yes | ADMIN | Any deal fields | 200 `{ deal }` |
| DELETE | `/api/deals/:id` | Yes | ADMIN | — | 200 `{ message }` |
| GET | `/api/users` | Yes | ADMIN | Query: `q`, `role` | 200 `{ users }` (no passwords) |
| PATCH | `/api/users/:id` | Yes | ADMIN | `{ role }` | 200 `{ user }` |
| POST | `/api/register` | No | — | `{ name, email, password, confirm, accountType }` | 201 `{ user }` · 409 duplicate email |
| GET | `/api/me` | Yes | any | — | 200 `{ user }` |
| GET / POST | `/api/favourites` | Yes | any | POST `{ carId }` (toggles) | 200 `{ cars }` / `{ saved }` |
| POST | `/api/uploads` | Yes | ADMIN, OWNER | multipart `file` (JPG/PNG/WebP, ≤ 2 MB) | 201 `{ url }` |
| GET | `/api/uploads/:id` | No | — | — | the image bytes |
| GET/POST | `/api/auth/*` | — | — | Auth.js (login, logout, session, CSRF, OAuth callback) | — |

## How the requirements are met

**1. Database and models** — [prisma/schema.prisma](prisma/schema.prisma): 9 models (`User` with `role`, `Car`, `Booking`, `Review`, `Deal`, `TripRoute`, `SiteSettings`, `ContactMessage`, `Upload`). One-to-many: User → Booking, Car → Booking, User → Car (owner), User/Car → Review. Many-to-many: User ↔ Car (saved cars). ERD: [docs/erd.png](docs/erd.png). Seed: [prisma/seed.ts](prisma/seed.ts). Shared client: [lib/prisma.ts](lib/prisma.ts).

**2. API** — 25 handlers under `app/api/` with full CRUD for cars and bookings, dynamic routes (`[id]`), consistent `{ error }` shape ([lib/errors.ts](lib/errors.ts)), search/filter/pagination on `GET /api/cars`.

**3. Server Components and Server Actions** — Pages read Prisma directly (`app/cars/[id]/page.tsx`, `app/admin/page.tsx`, `app/dashboard/**`, root layout via [lib/data.ts](lib/data.ts)). `'use server'` actions in [app/actions/](app/actions/): login, register, logout, create booking, change booking status, save/delete car, toggle favourite, save/delete deal and road trip, site settings, user roles, review, contact. Forms use `useActionState` (login, register, review) or `useTransition` for pending states. `loading.tsx` and `error.tsx` exist for `/cars`, `/cars/[id]`, `/dashboard` and `/admin`, plus a root `error.tsx`.

**4. Authentication** — [auth.ts](auth.ts): Credentials provider, `bcrypt.compare` against the stored hash; registration hashes with bcrypt (cost 10). Logout ends the session and returns to `/`. Clear messages for duplicate email, wrong password, empty fields and weak passwords.

**5. Authorisation** — Roles stored in the DB. [lib/session.ts](lib/session.ts) reads the user **fresh from the DB** on every request (`requireUser`, `requireRole`, `requirePageRole`). Ownership checks live in the services ([lib/services/bookings.ts](lib/services/bookings.ts), [lib/services/cars.ts](lib/services/cars.ts)) and are shared by the Route Handlers and the Server Actions.

**6. Proxy** — [proxy.ts](proxy.ts) with a `matcher`; it only reads the signed cookie, so it is the first check, not the only one.

**7. Validation, errors, security** — Zod schemas for every input ([lib/validation.ts](lib/validation.ts)); booking price is recomputed on the server (the browser's total is ignored) and overlapping dates are rejected; Prisma `select` never returns password hashes; `callbackUrl` only accepts paths on this site (no open redirect); friendly error pages that show only a reference id. `.env` is gitignored; `.env.example` is committed.

**8. Bonus** — Third role `OWNER` with its own pages (`/dashboard/owner`) and permissions; image upload stored in MongoDB (`/api/uploads`); GitHub OAuth (enabled when `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` are set — callback URL `http://localhost:3000/api/auth/callback/github`).

## Contribution

| Member | Built |
|---|---|
| Hamid Nadeem (24I-2133) | Prisma schema and ERD, seed script, `lib/prisma.ts`, `lib/data.ts`, root layout / store wired to the DB, Navbar login state, home / about pages |
| Saraan Sikandar (24I-2080) | Route Handlers in `app/api/*`, Zod validation, error shape, car search/pagination, reviews, picture upload, car detail page, Postman collection |
| Sameer Hussain (24I-2042) | Auth.js config, `proxy.ts`, login / register / logout, Server Actions, booking flow, user dashboard, owner panel, admin panel |

## AI tools used

Claude (Anthropic) was used as a coding assistant: in Assignment 3 for the UI, and in this project to plan the backend structure, write the Prisma schema, API routes, Server Actions and auth setup, debug build errors and draft this README. Every member reviewed the code for their own part and can explain it.

## Credits

Car photos from [Unsplash](https://unsplash.com) (free to use). Icons from [lucide-react](https://lucide.dev).
