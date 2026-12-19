# IT Helpdesk Tracker

A MERN app where users report IT problems as tickets and track them until resolved.

## Features
- Register and log in (bcrypt password hashing, JWT)
- Create, view, edit and delete tickets
- Category, priority and status per ticket
- Search by title; filter by status and priority
- Counts of Open, In Progress and Resolved tickets
- Users see only their own tickets
- Validation and error messages

## Technologies
MongoDB Atlas, Express.js, React (Vite), Node.js, Mongoose, JWT, bcryptjs

## Architecture
- `client/`: React app
- `server/`: Express API with `models/`, `routes/`, `middleware/` and `server.js`

React calls the Express API, which reads and writes MongoDB.

## Setup
1. Install Node.js and Git.
2. Create a free MongoDB Atlas cluster, a database user, and allow your IP.
3. `git clone https://github.com/likhitalikhita2005-stack/helpdesk-tracker.git`
4. `cd server`, `npm install`, then create `.env` from `.env.example`.
5. `cd client`, `npm install`.

## Run
- Backend: `cd server`, `npm run dev` (port 5000)
- Frontend: `cd client`, `npm run dev` (port 5173)

## Screenshots
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)

## Testing
Tested manually:
- Wrong password returned "Invalid email or password".
- Duplicate email returned "Email is already registered".
- Tickets API without a token returned 401.
- A second user could not open the first user's ticket (403).
- (Add other tests you really ran.)

## Known limitations
- No pagination
- No password reset
- No automated tests
- No way to create an admin account in the app
- API address is set for local use only

## AI development experience (Code0)
(Two or three sentences on how you used Code0.)

1. **Auth middleware:** (from your note)
2. **Ticket routes review:** (from your note)
3. **Edge cases:** (from your note)# helpdesk-tracker