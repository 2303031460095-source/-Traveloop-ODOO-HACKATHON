# Traveloop – Personalized Travel Planning Made Easy

## What it is
**Traveloop** is a full-stack travel planning application that lets users create trips, manage destinations (stops), activities, budgets, packing checklists, and trip notes/journals. Users can also publish read-only shared trips and view analytics.

## Tech stack
- **Frontend:** Next.js (App Router) + React + Tailwind CSS + Axios + Framer Motion + React Hot Toast + Recharts + React Beautiful DnD
- **Backend:** Node.js + Express + JWT auth + bcrypt + multer + cors + dotenv + pg
- **Database:** Supabase Postgres (connect via `SUPABASE_DB_URL`)
- **External APIs:** Google Maps/Mapbox, GeoDB Cities, OpenWeather (optional integration stubs included)

## Folder structure
```
traveloop/
  client/
  server/
  README.md
```

## Prerequisites
- Node.js (18+ recommended)
- npm (or yarn)
- A Supabase project with a Postgres database

## Environment variables
### Backend (`traveloop/server/.env`)
Copy from `.env.example` (provided below) and set:
- `PORT`
- `NODE_ENV`
- `JWT_ACCESS_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `SUPABASE_DB_URL`  (format: `postgres://user:pass@host:5432/dbname?sslmode=require`)
- `CORS_ORIGIN` (e.g. `http://localhost:3000`)
- Optional:
  - `MAPS_PROVIDER` (`google` or `mapbox`)
  - `GOOGLE_MAPS_API_KEY` / `MAPBOX_API_KEY`
  - `GEODB_API_KEY`
  - `OPENWEATHER_API_KEY`

### Frontend (`traveloop/client/.env.local`)
- `NEXT_PUBLIC_API_BASE_URL` (e.g. `http://localhost:4000`)

## Setup & run (local)
Open two terminals.

### 1) Backend
```bash
cd traveloop/server
npm install
cp .env.example .env
npm run dev
```
Backend runs on `PORT` (default `4000`).

### 2) Frontend
```bash
cd traveloop/client
npm install
cp .env.example .env.local
npm run dev
```
Frontend runs on `3000`.

## Database schema
1. Copy the SQL in `server/db/schema.sql` into your Supabase SQL editor.
2. Ensure foreign keys and unique constraints are enabled.

## Deploy
### Frontend (Vercel)
- Build command: `npm run build`
- Output: default Next.js
- Set `NEXT_PUBLIC_API_BASE_URL`

### Backend (Render)
- Start command: `npm run start`
- Set env vars listed above.

### Database (Supabase)
- Provide `SUPABASE_DB_URL` to backend.

## API docs
OpenAPI-style documentation is provided in `server/docs/api.md`.

## Notes
- This repo uses **JWT** stored in memory/localStorage (configurable) and uses **`pg`** for direct Postgres access.
- File uploads are handled via `multer` (cover images) and stored in `server/uploads`.


