## Traveloop Build TODO

## Phase 1 — Project Scaffold (must-have)
- [ ] Create monorepo structure: `traveloop/client` and `traveloop/server`
- [ ] Initialize Next.js App Router project (Tailwind)
- [ ] Initialize Express.js backend
- [ ] Create shared conventions: env validation, logging, error handler

## Phase 2 — Database & Backend Core
- [ ] Create `supabase.sql` schema (Users, Trips, Stops, Activities, Budgets, Packing Items, Notes)
- [ ] Implement DB layer using `pg`
- [ ] Implement Auth: signup, login, profile with JWT + bcrypt
- [ ] Implement CRUD endpoints for Trips, Stops, Activities, Budgets, Packing, Notes
- [ ] Implement generic REST error handling + request validation

## Phase 3 — Frontend Core
- [ ] Implement AuthContext + protected route guards
- [ ] Add Navbar/Sidebar/Footer + layout
- [ ] Implement Login/Signup pages with validation + toast errors
- [ ] Implement Dashboard + My Trips + Trip Details

## Phase 4 — Feature Pages
- [ ] Create Trip Page
- [ ] Itinerary Builder page (stops reorder + day-wise timeline)
- [ ] Activity Search page (city/places mock or API integration)
- [ ] Budget dashboard with Recharts
- [ ] Packing checklist page
- [ ] Notes/Journal page
- [ ] Public shared trip page (read-only)
- [ ] User profile page
- [ ] Admin analytics dashboard

## Phase 5 — Integrations & Deployment
- [ ] Weather + city search endpoints (OpenWeather, GeoDB)
- [ ] Map visualizations (Mapbox/Google Maps stub)
- [ ] Multer upload: cover images/photos
- [ ] Production build configs for Vercel/Render
- [ ] Finalize README, setup + deploy guides, API docs

## Recent tasks
- [x] Unlock dashboard Explore menu (enable link styling)
- [x] Add `/dashboard/explore` page placeholder

