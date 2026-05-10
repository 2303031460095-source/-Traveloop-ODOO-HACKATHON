# Traveloop API Documentation

Base URL: `http://<backend-host>:<PORT>`

## Auth
### POST `/api/auth/signup`
Body:
- `name` (string)
- `email` (string)
- `password` (string)

Response:
- `user`
- `token`

### POST `/api/auth/login`
Body:
- `email` (string)
- `password` (string)

Response:
- `user`
- `token`

### GET `/api/auth/profile`
Auth: `Authorization: Bearer <token>`

Response:
- `user`

## Trips
Auth required.

### POST `/api/trips/`
Body:
- `title`
- `description?`
- `start_date?` (date)
- `end_date?` (date)
- `cover_image?`
- `is_public?` (boolean)

Response:
- `trip`

### GET `/api/trips/:userId`
Auth required.

Response:
- `trips[]`

### GET `/api/trips/by-id/:id`
Auth required.

Response:
- `trip`
- `stops[]`
- `budgets`

### PUT `/api/trips/by-id/:id`
Body:
- any of: `title, description, start_date, end_date, cover_image, is_public`

Response:
- `trip`

### DELETE `/api/trips/by-id/:id`
Response:
- `{ ok: true }`

## Stops
Auth required.

### POST `/api/stops/`
Body:
- `trip_id`
- `city_name`
- `country`
- `arrival_date?`
- `departure_date?`
- `stop_order` (number)

### GET `/api/stops/:tripId`

### PUT `/api/stops/:id`
Body:
- `city_name, country, arrival_date, departure_date, stop_order?`

### DELETE `/api/stops/:id`

## Activities
Auth required.

### POST `/api/activities/`
Body:
- `stop_id`
- `title`
- `category?`
- `cost?`
- `duration?` (minutes)
- `notes?`

### GET `/api/activities/:stopId`

### PUT `/api/activities/:id`

### DELETE `/api/activities/:id`

## Budget
Auth required.

### POST `/api/budget/`
Body:
- `trip_id`
- `hotel_cost, transport_cost, activity_cost, food_cost`

### GET `/api/budget/:tripId`

## Packing
Auth required.

### POST `/api/packing/`
Body:
- `trip_id`
- `item_name`
- `category?`
- `packed?` (boolean)

### GET `/api/packing/:tripId`

### PUT `/api/packing/:id`

### DELETE `/api/packing/:id`

## Notes / Journal
Auth required.

### POST `/api/notes/`
Body:
- `trip_id`
- `content`

### GET `/api/notes/:tripId`

### DELETE `/api/notes/:id`

## Public sharing
### GET `/api/public/trip/:publicToken`
No auth. Returns read-only trip details.

## Admin
Auth + admin role.

### GET `/api/admin/analytics`
Response:
- totals + top cities

