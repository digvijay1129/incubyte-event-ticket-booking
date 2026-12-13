# Eventra — Event Ticket Booking System

A full-stack event ticket booking application built for the Incubyte Software Craftsperson Apprenticeship assessment.

## Technology
- Frontend: React, Vite, JavaScript, Tailwind CSS, React Router, Axios, Lucide React
- Backend: Node.js, Express.js (JavaScript)
- Database: MongoDB with Mongoose
- Authentication: JWT and bcrypt
- Tests: Jest, Supertest, mongodb-memory-server

## Features
- User registration and login with JWT authentication
- USER and ADMIN roles
- Browse upcoming events and search/filter by name, venue, category, date and price
- Admin event create, update, delete and add-seats operations
- Ticket booking with validation and conditional atomic seat deduction
- Booking history and cancellation before event start
- Cancellation restores inventory and cannot be repeated
- Booking stores the ticket price at booking time
- Responsive dashboard and admin interface

## Requirements
- Node.js 20+
- npm 10+
- MongoDB 6+ (local MongoDB or MongoDB Atlas)

## Setup
1. Install dependencies from the project root:
   ```bash
   npm install
   ```
2. Create `backend/.env` using `backend/.env.example`.
3. Start MongoDB. For local development, use a MongoDB replica set if you want multi-document transactions. The application uses transactions for booking and cancellation to keep booking records and inventory consistent.
4. Start both applications:
   ```bash
   npm run dev
   ```
5. Frontend: http://localhost:5173
6. Backend health check: http://localhost:5000/api/health

## Create an admin account
Register normally, then promote the account directly in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "ADMIN" } }
)
```
Do not expose public admin registration.

## API overview
### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Events
- `GET /api/events`
- `GET /api/events/search`
- `GET /api/events/:id`
- `POST /api/events` (ADMIN)
- `PUT /api/events/:id` (ADMIN)
- `DELETE /api/events/:id` (ADMIN)
- `POST /api/events/:id/add-seats` (ADMIN)

### Bookings
- `POST /api/events/:id/book`
- `GET /api/bookings/me`
- `POST /api/bookings/:id/cancel`

## Business rules implemented
- Event codes are unique (MongoDB unique index).
- Ticket count must be an integer >= 1 and cannot exceed available seats.
- Past events cannot be booked.
- Seat deduction is conditional and performed in a transaction.
- Booking captures the unit price and total at booking time.
- Only the booking owner can cancel, and only before the event starts.
- Cancellation restores seats and changes status exactly once.

## Testing
Run:
```bash
npm test
```
Tests cover core authentication, event and booking API behavior. Add more edge-case and UI tests before final submission. A test report should be generated from the actual test run; do not claim coverage that has not been measured.

## TDD and Git history
The assessment asks for a visible Red-Green-Refactor commit journey. This generated starter includes tests, but its creation does not itself demonstrate that commit history. Work through each test in small commits and preserve the real history:
1. Write a failing test.
2. Implement the smallest change to pass.
3. Refactor while keeping tests green.

For commits that used AI assistance, follow the assessment's required `Co-authored-by` trailer. Use the exact AI tool name and an appropriate noreply address.

## My AI Usage
This project was prepared with assistance from ChatGPT for architecture planning, implementation scaffolding, code review, and documentation. The developer must accurately describe which AI-generated suggestions were retained, what was changed or verified manually, and how AI affected their workflow. Do not claim tests or functionality were manually verified unless you actually ran them.

## AI conversation history
The assessment requires the complete, unedited AI chat history in a root-level `prompts/` directory. Export every conversation used for this assessment in its original format and place the files here. Do not submit summaries in place of original exports. Credentials and personal information may be redacted as permitted by the assessment.

## Submission checklist
- [ ] Run backend tests and save the actual test report
- [ ] Manually verify all user and admin flows
- [ ] Add application screenshots to `screenshots/`
- [ ] Export complete, unedited AI chat history into `prompts/`
- [ ] Verify public repository or Git bundle access
- [ ] Confirm fresh repository and meaningful TDD commits
- [ ] Add deployment URL if deployed
