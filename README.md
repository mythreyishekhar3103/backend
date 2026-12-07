# Appointment Booking System

A Bun + Express 5 + TypeScript API with a React/Vite frontend. MongoDB stores users and appointments; JWT bearer tokens protect profile and appointment routes.

## Requirements

- Bun 1.4+
- MongoDB locally or a MongoDB connection string

## Setup

1. Install backend dependencies from the project root:

   ```sh
   bun install
   ```

2. Copy `.env.example` to `.env`, then set the values locally:

   ```dotenv
   MONGOURI=mongodb://127.0.0.1:27017/appointment-booking
   PORT=7000
   JWT_SECRET=use-a-long-random-secret
   ```

   Bun loads `.env` automatically. Do not commit `.env`; `.gitignore` excludes it.

3. Start the backend from the project root:

   ```sh
   bun run dev
   ```

   It connects to MongoDB, creates/initializes the appointment index, and listens on port `7000` by default.

4. In a second terminal, install and start the frontend:

   ```sh
   cd frontend
   bun install
   bun dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). The Vite dev server proxies `/api` to `http://localhost:7000`. To use another API host, set `VITE_API_URL` in `frontend/.env` to the full API base URL, such as `http://localhost:7000/api`.

5. Validate types and build the frontend:

   ```sh
   # From the project root
   bun run typecheck

   # From frontend/
   bun run build
   ```

## API

All API paths are prefixed with `/api`. Signup and login are public; all other routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account (`name`, `email`, `password`; optional `phone`) |
| POST | `/api/auth/login` | Verify credentials and return a one-day JWT and user |
| GET | `/api/auth/profile` | Get the authenticated user's profile |
| GET | `/api/appointments/available-slots?date=YYYY-MM-DD` | Get free hourly slots for a date |
| POST | `/api/appointments` | Book a slot (`date`, `timeSlot`; optional `title`, `notes`) |
| GET | `/api/appointments` | List the authenticated user's appointments |
| GET | `/api/appointments/:id` | Get an appointment owned by the authenticated user |
| PUT | `/api/appointments/:id` | Update a Pending or Confirmed appointment |
| PATCH | `/api/appointments/:id/cancel` | Cancel a Pending or Confirmed appointment |

Appointment slots are configured in `src/config/appointment.ts`. A MongoDB partial unique index on date and time excludes Cancelled records, so simultaneous requests cannot reserve the same active slot and cancelled slots can be booked again. Error responses use `{ "message": "...", "errors": [] }` when validation details are available.

## Request flow

An HTTP request enters an Express route in `src/routes/`. Route middleware authenticates the JWT and validates input, then the controller in `src/controllers/` applies the operation and ownership rules. The controller reads or writes a Mongoose model in `src/models/`; Mongoose sends that operation to MongoDB and returns the result to the controller for the JSON response. Unhandled route errors flow to the centralized error middleware in `src/middleware/`.

## Postman and concurrency check

Import `postman/appointment-booking.postman_collection.json` into Postman. Run the requests in order; the collection generates test emails, saves the primary login token, chooses an available future slot, and includes success and failure cases.

To exercise the unique index with two simultaneous requests, log in through Postman and copy the token into the environment for this shell (do not put it in source control):

```powershell
$env:TEST_AUTH_TOKEN = "<your-login-token>"
bun run scripts/simultaneous-booking.ts
```

The script selects the first available slot for tomorrow and sends both requests concurrently. It exits successfully only when one returns `201` and the other returns `409`.
