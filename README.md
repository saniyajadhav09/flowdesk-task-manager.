# Flowdesk — Role-Based Task & Workflow Management

A full-stack task management platform built with the MERN stack (MongoDB,
Express, React, Node.js). Supports three roles — Admin, Manager, and
Employee — each with different permissions over tasks and team members,
enforced with JWT authentication on the backend and route guards on the
frontend.

![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- JWT authentication — register/login, bcrypt-hashed passwords, stateless
  token verification middleware.
- Role-based access control — Admin, Manager, and Employee roles enforced
  both in Express middleware and inside controllers for fine-grained rules
  (e.g. a Manager can only assign work to their own team; an Employee can
  only change the status of tasks assigned to them).
- Task board — a Kanban-style board (To do / In progress / In review /
  Done) with drag-and-drop status updates, priority indicators, due dates,
  and assignee chips.
- Team management — Admins can view every user and change roles or
  deactivate accounts; Managers can see their own team.
- Scoped queries — task and user list endpoints are automatically
  filtered server-side based on the caller's role, so the API never leaks
  data a role shouldn't see.
- Production-minded backend basics** — centralized error handling,
  request rate limiting on auth routes, Helmet security headers, CORS
  configuration, and Mongoose schema validation.

## Tech stack

| Layer     | Technology                                             |
|-----------|---------------------------------------------------------|
| Frontend  | React 18, React Router, Axios, Vite                     |
| Backend   | Node.js, Express, JWT, bcrypt.js                         |
| Database  | MongoDB with Mongoose ODM                                |
| Auth      | JSON Web Tokens (stateless, role embedded in the token)  |

## Project structure

```
task-manager/
├── backend/
│   ├── config/          # DB connection + shared enums (roles, statuses)
│   ├── controllers/      # Route handler logic
│   ├── middleware/       # auth (JWT), roles (authorization), error handler
│   ├── models/            # Mongoose schemas: User, Task
│   ├── routes/            # Express routers
│   ├── utils/              # token generation, DB seed script
│   └── server.js
└── frontend/
    └── src/
        ├── api/            # Axios instance with auth interceptor
        ├── components/     # Sidebar, TaskCard, TaskModal, PrivateRoute
        ├── context/         # AuthContext (session state)
        ├── pages/            # Login, Register, Dashboard, Team
        └── styles/
```

## Role permissions at a glance

| Action                          | Admin | Manager (own team) | Employee |
|----------------------------------|:-----:|:-------------------:|:--------:|
| View all tasks                   | ✅    | ❌ (team only)       | ❌       |
| View own team's tasks            | ✅    | ✅                   | ❌       |
| View tasks assigned to self      | ✅    | ✅                   | ✅       |
| Create / assign tasks            | ✅    | ✅ (own team only)   | ❌       |
| Edit task details                | ✅    | ✅ (own team only)   | ❌       |
| Update status of own task        | ✅    | ✅                   | ✅       |
| Delete tasks                     | ✅    | ✅ (own team only)   | ❌       |
| Manage user roles                | ✅    | ❌                   | ❌       |

## Getting started

### Prerequisites

- Node.js 18+
- A MongoDB instance — either a local install (`mongod`) or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/flowdesk.git
cd flowdesk

# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd ../frontend
npm install
```

### 2. Configure environment variables

```bash
# from /backend
cp .env.example .env
```

Edit `backend/.env`:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/task_manager
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

```bash
# from /frontend
cp .env.example .env
```

`frontend/.env` just needs to point at your API:

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed demo data (optional but recommended)

This creates one Admin, one Manager, two Employees, and a few sample tasks
so you have something to click around immediately.

```bash
cd backend
npm run seed
```

Demo accounts (password for all: `password123`):

```
admin@example.com
manager@example.com
employee1@example.com
employee2@example.com
```

### 4. Run the app

In two terminals:

```bash
# Terminal 1 — API on http://localhost:5000
cd backend
npm run dev

# Terminal 2 — app on http://localhost:5173
cd frontend
npm run dev
```

Open `http://localhost:5173` and log in with one of the seeded accounts, or
register a new account (new sign-ups start as Employees).

## API reference

All routes are prefixed with `/api`. Protected routes require
`Authorization: Bearer <token>`.

| Method | Route             | Access                         | Description               |
|--------|-------------------|---------------------------------|----------------------------|
| POST   | `/auth/register`  | Public                          | Create an Employee account |
| POST   | `/auth/login`      | Public                          | Log in, returns a JWT      |
| GET    | `/auth/me`          | Private                         | Current user's profile     |
| GET    | `/tasks`             | Private                         | List tasks (role-scoped)   |
| POST   | `/tasks`             | Admin, Manager                  | Create a task              |
| GET    | `/tasks/:id`          | Private (must be in scope)      | Get one task                |
| PUT    | `/tasks/:id`           | Private (scoped; employees: status only) | Update a task        |
| DELETE | `/tasks/:id`            | Admin, Manager (own team)       | Delete a task               |
| GET    | `/users`                  | Admin, Manager                  | List users (role-scoped)     |
| GET    | `/users/:id`                | Private (self, manager, admin)  | Get one user                  |
| PUT    | `/users/:id`                  | Admin                           | Update role / status          |
| DELETE | `/users/:id`                    | Admin                           | Delete a user                  |

## Uploading this project to GitHub

If this is a brand-new repo:

```bash
cd flowdesk          # the folder containing backend/ and frontend/
git init
git add .
git commit -m "Initial commit: role-based task manager (MERN)"
git branch -M main
```

Create an empty repository on GitHub (no README/license, since you already
have them locally), then:

```bash
git remote add origin https://github.com/<your-username>/flowdesk.git
git push -u origin main
```

If you use the GitHub CLI instead:

```bash
gh repo create flowdesk --public --source=. --remote=origin --push
```

A few things worth doing before/after you push, since this is a resume
project:

- Double-check `backend/.env` and `frontend/.env` are NOT committed —
  they're already covered by `.gitignore`, but it's worth confirming with
  `git status` before your first commit.
- Add a few screenshots or a short GIF of the board to this README once
  you've run the app locally — recruiters skim, and a visual sells the
  project faster than the text does.
- Consider deploying it (Render/Railway for the API, Vercel/Netlify for the
  frontend, MongoDB Atlas for the database) and linking the live demo at the
  top of this README.

## Possible extensions

- Email notifications on task assignment / due-date reminders
- Task comments and activity history
- File attachments on tasks
- Pagination and full-text search on the task list
- Unit/integration tests (Jest + Supertest for the API, React Testing
  Library for the frontend)
