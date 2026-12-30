# Inventory Tracker

Inventory Tracker is a Next.js App Router inventory management application. It uses Prisma 7 with PostgreSQL, server actions, Zod validation, and role-aware UI controls for Admin and Viewer users.

The application supports:

- Product and category management
- Admin-only create, edit, delete, stock-in, stock-out, and category actions
- Viewer read-only access
- Low-stock and out-of-stock notifications
- Search, category, low-stock, and minimum/maximum price filters
- Five products per page with stable pagination
- Stock movement history
- English, Kannada, Hindi, and Telugu UI labels
- `GET /api/items?lowStock=true` for low-stock items

## Tech stack

- Next.js 16 and React 19
- TypeScript
- Prisma 7
- PostgreSQL with `@prisma/adapter-pg`
- Zod
- Vitest and Testing Library

## Requirements

- Node.js 20 or newer
- npm
- A PostgreSQL database (local or hosted)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create the environment file described below.

3. Generate the Prisma client:

   ```bash
   npx prisma generate --config prisma7.config.ts
   ```

4. Create the tables, then load the sample data. Seeding again resets the sample products to their original values:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The login screen validates credentials on the server and stores only the signed session cookie as the authorization source. Browser local storage is used only to keep the UI role display in sync.

## Environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/inventory_tracker"
AUTH_SECRET="replace-with-a-long-random-secret"
ADMIN_USERNAME="admin@inventory.com"
ADMIN_PASSWORD="replace-with-admin-password"
VIEWER_USERNAME="viewer@inventory.com"
VIEWER_PASSWORD="replace-with-viewer-password"
```

`DATABASE_URL` is the PostgreSQL connection string used by the app, the Prisma CLI, and the seed script. It must also be set where the app is built and deployed. Do not commit production credentials.

To move data from an older SQLite `dev.db` into a new, empty PostgreSQL database, run `npm run db:import-sqlite` after `npm run db:migrate`, instead of seeding (needs Node.js 22.13 or newer).

`AUTH_SECRET` signs the server-side session cookie and must be set to a long random value in production.
The role credentials control who may sign in as Admin or Viewer. In development, the fallback demo password is `password123` when these variables are omitted; configure all four credential variables outside local demos.

## Useful commands

```bash
npm run dev          # Start Next.js development mode
npm run build        # Create a production build
npm run start        # Start the production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript checks
npm test             # Run the test suite
npm run db:migrate   # Apply database migrations
npm run db:seed      # Seed PostgreSQL from db.json
```

## API example

Request low-stock inventory from the route handler:

```text
GET http://localhost:3000/api/items?lowStock=true
```

The route needs a signed-in session cookie (Admin or Viewer) and returns `401` without one.

The inventory page uses database-side search, price filtering, category filtering, low-stock filtering, `skip`/`take` pagination, and stable ordering by product name and ID.

## Screenshots

### Admin inventory

Admin users can see product controls and the Add Product button.

![Admin inventory](public/screenshots/inventory-admin.png)

### Viewer inventory

Viewer users can browse products and stock history, but product mutation controls are hidden.

![Viewer inventory](public/screenshots/inventory-viewer.png)

## Project structure

```text
app/                 Next.js routes, pages, server actions, and UI components
app/api/items/       Inventory route handler
lib/                 Prisma client and database query helpers
prisma/              Prisma schema and seed script
generated/prisma/    Generated Prisma client
src/                 Shared types and retained Day 1/Day 2 UI code
public/screenshots/  README screenshots
```
