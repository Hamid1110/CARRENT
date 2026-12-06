# Migrations (MongoDB)

This project uses **MongoDB**, and Prisma Migrate (`prisma migrate dev`) only works with SQL databases.
For MongoDB, Prisma's documented workflow is **`npx prisma db push`**: it reads `prisma/schema.prisma`
and creates the collections and indexes (unique emails, booking refs, deal codes, the one-review-per-car rule
and the `type` / `city` / `userId` / `carId` indexes).

| Step | SQL databases | This project (MongoDB) |
|---|---|---|
| Apply the schema | `npx prisma migrate dev` | `npx prisma db push` (or `npm run db:push`) |
| Fill demo data | `npx prisma db seed` | `npx prisma db seed` (or `npm run db:seed`) |

Schema history is kept in git: every change to `schema.prisma` is a commit, so `git log -p prisma/schema.prisma`
shows each "migration".

## History

| Change | What changed |
|---|---|
| 0001_init | 9 models: User (role), Car, Booking, Review, Deal, TripRoute, SiteSettings, ContactMessage, Upload. Relations User→Booking, Car→Booking, User→Car (owner), User→Review, Car→Review (1-N) and User↔Car favourites (M-N). |
