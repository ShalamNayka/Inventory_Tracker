# Inventory Tracker

Inventory Tracker is moving from Vite + React to the Next.js App Router on the
`day-3-nextjs` branch. The existing JSON Server remains the inventory backend.

## Run the application

Start the API and frontend in separate terminals:

```sh
npm run server
npm run dev
```

The JSON Server listens on `http://localhost:3001`. Set `INVENTORY_API_URL` to
override this address.

## App Router routes

- `/items` — Server-rendered, searchable inventory with category and low-stock filters.
- `/items/[id]` — Fresh product details, stock adjustments, and streamed stock history.
- `/items/new` — Product creation with required-field and duplicate-SKU validation.

Product lists and categories are cached for 60 seconds. Product details and stock
history are fetched fresh. The list cache is revalidated after inventory changes.

## Scripts

- `npm run dev`, `npm run build`, `npm run start` — Next.js application.
- `npm run server` — JSON Server backend.
- `npm test`, `npm run lint`, `npm run typecheck` — Tests and code checks.
- `npm run dev:vite`, `npm run build:vite` — Retained Day 1/Day 2 Vite app.
