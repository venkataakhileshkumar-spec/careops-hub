# CareOps Hub

A simple full-stack care operations app: member records + care task tracking,
with a dashboard summarizing panel health.

**Stack:** React (Vite) frontend · Node/Express backend · SQLite database

## Structure

```
careops-hub/
├── backend/          Express API + SQLite (better-sqlite3)
│   ├── db.js         Schema + seed data
│   ├── server.js     App entry, dashboard stats endpoint
│   └── routes/        members.js, tasks.js (REST CRUD)
└── frontend/         React app (Vite)
    └── src/
        ├── pages/      Dashboard, Members, MemberDetail, Tasks
        ├── components/ Sidebar, StatCard, Tag, form modals
        └── api.js      Fetch client for the backend
```

## Data model

- **members** — mrn, name, dob, plan, status (active/pending/inactive),
  risk_tier (low/medium/high), contact info, notes
- **care_tasks** — linked to a member; title, category (follow_up /
  screening / medication / authorization / outreach), priority
  (routine/urgent/critical), status (open/in_progress/done), due date,
  assignee, description

The database seeds itself with 5 sample members and 6 sample tasks on first run.

## Running locally

**1. Backend** (starts on http://localhost:4000)

```bash
cd backend
npm install
npm start
```

**2. Frontend** (starts on http://localhost:5173, proxies /api to the backend)

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

## API overview

| Method | Path                | Description                          |
|--------|---------------------|---------------------------------------|
| GET    | /api/stats           | Dashboard summary counts             |
| GET    | /api/members          | List members (filters: search, status, risk_tier) |
| GET    | /api/members/:id       | Member detail + their care tasks     |
| POST   | /api/members          | Create member                        |
| PUT    | /api/members/:id       | Update member                        |
| DELETE | /api/members/:id       | Delete member (cascades tasks)       |
| GET    | /api/tasks            | List tasks (filters: status, priority, category) |
| POST   | /api/tasks             | Create task                          |
| PUT    | /api/tasks/:id          | Update task                          |
| DELETE | /api/tasks/:id          | Delete task                          |

## Notes / next steps

This is a base project meant to be extended. Natural next additions:
authentication, role-based access (care coordinator vs. admin), audit
logging on record changes, pagination for large member panels, and
CSV/claims import.
