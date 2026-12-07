# BACKEND DEVELOPMENT ASSIGNMENT

## Appointment Booking System

*Project Specification*

| Overview | Summary |
| --- | --- |
| Goal | Build a REST API where users register, log in, browse free slots, and book and manage appointments. |
| Stack | Node.js, Express.js, TypeScript, MongoDB, Mongoose (tested with Postman) |
| Key challenge | Never allow two users to book the same date and time slot, even with simultaneous requests. |
| You submit | Source code and a Postman collection with test results. |

---

## 1. Project Objective

Develop a backend application that allows users to register, log in, view available appointment slots, book appointments, and manage their bookings. The system must validate appointment dates and times and prevent two users from booking the same slot.

**In short:** users sign up, pick a free slot, and book it. They can then view, update or cancel their own bookings. The server enforces all rules.

---

## 2. Technology Stack

| Technology | Role in this project |
| --- | --- |
| Node.js | Runtime that executes the server. |
| Express.js | Web framework for routing and middleware. |
| TypeScript | Typed language for the whole codebase. |
| MongoDB | Database storing users and appointments. |
| Mongoose | ODM defining schemas and models, and handling database operations. |
| Postman | Tool for testing every endpoint and documenting the results. |

---

## 3. Core Functional Requirements

### A. User Management

Lets people create an account and identify themselves to the API.

| Feature | Description |
| --- | --- |
| User registration | Create a new account with the required details. Passwords must be stored hashed. |
| User login | Verify credentials and return a token used to access protected routes. |
| View user profile | Return the logged-in user's own profile information. |

### B. Appointment Management

Lets a logged-in user find a free slot and manage the bookings they own.

| Feature | Description |
| --- | --- |
| Create an appointment booking | Reserve a date and time slot for the logged-in user. |
| View available appointment slots | List slots that are still free to book. |
| View a user's booked appointments | List all appointments belonging to the logged-in user. |
| View appointment details by ID | Return a single appointment, only if it belongs to the user. |
| Update appointment details when permitted | Change an appointment only while its status allows it (for example, not once cancelled or completed). |
| Cancel an appointment | Set the status to Cancelled so the slot is no longer held by this user. |

### C. Booking Rules

The server must enforce these rules on every request that creates or changes a booking.

| Rule | What it means |
| --- | --- |
| No duplicate bookings | A date and time slot can be held by only one active appointment. |
| No past appointments | Reject any booking whose date and time are already past. |
| Input validation | Required fields must be present; dates and times must be valid and correctly formatted. |
| Status tracking | Every appointment always has one of the statuses in Section 4. |
| Ownership | Users can view, update and cancel only their own bookings. |

---

## 4. Appointment Status

Each appointment carries exactly one status at any time.

| Status | Meaning |
| --- | --- |
| Pending | Booked, awaiting confirmation. |
| Confirmed | Booking accepted and scheduled. |
| Cancelled | Cancelled by the user; no longer active. |
| Completed | The appointment has taken place. |

---

## 5. API Requirements

All endpoints are prefixed with `/api`. Every route except signup and login is a protected route and requires a valid login token.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | /api/auth/signup | Public | Register a new user |
| POST | /api/auth/login | Public | Log in a user |
| GET | /api/appointments | Protected | Get the user's appointments |
| POST | /api/appointments | Protected | Book an appointment |
| GET | /api/appointments/:id | Protected | Get an appointment by ID |
| PUT | /api/appointments/:id | Protected | Update an appointment |
| PATCH | /api/appointments/:id/cancel | Protected | Cancel an appointment |
| GET | /api/appointments/available-slots | Protected | Get available appointment slots |

*Tip: declare `/available-slots` before `/:id` in the router, otherwise Express treats "available-slots" as an ID.*

---

## 6. Backend Concepts to Implement

| # | Concept | Purpose |
| --- | --- | --- |
| 1 | Express Router | Organise API endpoints into separate route files. |
| 2 | Controllers | Hold the request-handling logic for each route. |
| 3 | Mongoose models and schemas | Define data structure and perform database operations. |
| 4 | MongoDB integration | Connect the application to the database. |
| 5 | Password hashing with bcrypt | Never store plain-text passwords. |
| 6 | Authentication middleware | Block unauthenticated access to protected routes. |
| 7 | Request validation and centralized error handling | Reject bad input and return consistent error responses. |
| 8 | Date and time validation | Check format and reject past dates. |
| 9 | Duplicate booking prevention | Stop double booking, including safe handling of simultaneous requests (for example, a unique database index). |

---

## 7. Expected Deliverables

Check each item before submitting.

- [ ] Complete backend source code.
- [ ] MongoDB database with the required collections.
- [ ] Working REST API endpoints.
- [ ] Postman collection containing API requests and test results.
- [ ] Clean project folder structure with separate routes, controllers, models, and middleware.

**Suggested structure:**

```
src/
  routes/       endpoint definitions
  controllers/  request logic
  models/       Mongoose schemas
  middleware/   auth, validation, error handling
  app.ts, server.ts
```

---

## 8. Expected Outcome

The completed backend should allow users to:

- Register and log in.
- Check available appointment slots.
- Create bookings and view their appointments.
- Update eligible bookings and cancel appointments.

It must reject invalid requests and reliably prevent multiple users from reserving the same slot.

---

## 9. Submission Instructions

1. Complete the backend independently.
2. Test every endpoint using Postman and verify both successful and failure scenarios.
3. Submit the source code and Postman collection for review.
4. Be prepared to explain the request flow from route to controller, model, and MongoDB.
