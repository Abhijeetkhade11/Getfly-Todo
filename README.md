# GetFly To-Do: Personal Task Manager

A multi-user to-do web app. Each person signs in to their own account and can see and change **only their own tasks**. Built for the GetFly Technologies internship assignment (December 2026).

## Key features

- **Accounts:** register, log in, log out. Passwords are hashed with bcrypt and sessions use JWT.
- **Task management:** create, view, edit and delete tasks. Mark tasks complete or reopen them.
- **Task details:** title, description, priority (low, medium, high) and due date/time.
- **Overview:** Pending, Completed, Overdue and Upcoming (due in the next 7 days) views, each with a live count, plus a completion progress ring.
- **Search and filter:** search title and description, filter by priority, sort by due date, priority or newest.
- **Profile:** update name, phone and bio, and change your password (requires the current password).
- **Polish:** light and dark theme, animated checkbox and progress ring, toast messages, loading skeletons, empty states, responsive layout and reduced-motion support.

## Technologies

| Layer | Stack |
|-------|-------|
| Frontend | React 18, React Router, Vite, plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Security | bcryptjs, jsonwebtoken, helmet, express-rate-limit, CORS |

## Project structure

```
getfly-todo/
├── package.json          # root scripts (run both apps together)
├── server/
│   ├── .env.example      # environment variable template
│   └── src/
│       ├── index.js          # Express app + MongoDB connection
│       ├── models/           # User.js, Task.js
│       ├── middleware/auth.js  # JWT verification
│       └── routes/           # auth.js, tasks.js, profile.js
└── client/
    ├── index.html, vite.config.js
    └── src/
        ├── api.js, auth.jsx, dates.js, styles.css
        ├── components/       # Layout, TaskItem, TaskModal, Modal, Toast ...
        └── pages/            # Login, Register, Dashboard, Profile
```

## Setup and run

### Prerequisites
- Node.js 18 or newer
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas connection string

### 1. Install dependencies
From the project root:
```bash
npm run install:all
```

### 2. Configure environment variables
```bash
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
```
Open `server/.env` and set your values:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/getfly_todo` |
| `JWT_SECRET` | Long random string used to sign tokens | generate your own |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s), comma separated | `http://localhost:5173` |

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 3. Start the app (development)
```bash
npm run dev
```
- Frontend: http://localhost:5173
- API: http://localhost:5000 (health check: `/api/health`)

Or run them separately: `npm run dev --prefix server` and `npm run dev --prefix client`.

### 4. Production-style run (single server)
```bash
npm run build     # builds the React app into client/dist
npm start         # Express serves the API and the built frontend on PORT
```
Then open http://localhost:5000.

## API overview

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET / PUT | `/api/profile` | View / update profile |
| PUT | `/api/profile/password` | Change password |
| GET | `/api/tasks?status=&priority=&q=&sort=` | List your tasks (`status`: all, pending, completed, overdue, upcoming) |
| GET | `/api/tasks/stats` | Counts for each view |
| POST | `/api/tasks` | Create task |
| GET / PUT / DELETE | `/api/tasks/:id` | Read / edit / delete one task |
| PATCH | `/api/tasks/:id/toggle` | Complete or reopen |

All `/api/tasks` and `/api/profile` routes require `Authorization: Bearer <token>`.

## How user accounts and private tasks work

1. **Registration/login:** the password is hashed with bcrypt (cost 12) and never stored or returned in plain text. Login returns a signed JWT containing only the user id.
2. **Every request is authenticated:** `middleware/auth.js` verifies the token and confirms the user still exists, then sets `req.userId` from the **token**, never from the request body or URL.
3. **Tasks belong to their creator:** each `Task` document has a required `owner` field set from `req.userId` on creation. Clients cannot choose or change the owner.
4. **Backend-enforced privacy:** every task operation (list, stats, read, edit, complete, delete) queries with `{ _id, owner: req.userId }`. If someone guesses another user's task id, nothing matches and the API returns `404 Task not found`. Hiding tasks in the UI is not relied on.
5. **No admin, sharing or assignment:** none of these exist in the code.

### Quick privacy check
Register two users. As user A create a task and note its id (browser dev tools > Network). Log in as user B and request `GET /api/tasks/<A's id>` or `DELETE` it with B's token: you will get `404`, and A's task is untouched.

## Notes
- The token is kept in `localStorage` for simplicity. For a production app, an httpOnly cookie is a stronger option.
- Never commit `server/.env`. It is already in `.gitignore`.

## Screenshots
Add screenshots of the running app to `docs/screenshots/` and reference them here, for example:

```md
![Dashboard](docs/screenshots/dashboard.png)
```
