# Job Application Tracker

A full-stack web app to log and track job applications during placement season — company, role, status, and notes, with a live dashboard of counts by stage.

## Features

- Add, update, and delete job applications
- Track status through a pipeline: Applied → OA/Test → Interview → Offer / Rejected
- Filter the log by status
- Live dashboard showing counts at each stage
- Data persisted in a local JSON file (survives server restarts)

## Tech stack

- **Backend:** Node.js, Express — REST API
- **Storage:** A local JSON file (`db.json`), read/written with Node's built-in `fs` module. No database server or native dependencies required — works identically on any machine.
- **Frontend:** Vanilla HTML, CSS, JavaScript (no framework — talks to the API via `fetch`)

## Project structure

```
job-tracker/
├── server.js          # Express server + REST API + JSON file storage
├── package.json
├── public/
│   ├── index.html      # Page structure
│   ├── style.css        # Styling
│   └── script.js        # Frontend logic (fetch calls, rendering, events)
└── README.md
```

## API endpoints

| Method | Endpoint                  | Description                    |
|--------|----------------------------|---------------------------------|
| GET    | `/api/applications`        | List all applications           |
| POST   | `/api/applications`        | Create a new application        |
| PUT    | `/api/applications/:id`    | Update an application           |
| DELETE | `/api/applications/:id`    | Delete an application           |
| GET    | `/api/stats`                | Get counts grouped by status    |

## Running locally

```bash
npm install
npm start
```

Then open `http://localhost:3000` in your browser. On first run, an empty `db.json` file is created automatically.

## How this project is structured (for explaining it in interviews)

- The **frontend** is plain JS calling a REST API — no build step, no framework overhead, easy to reason about.
- The **backend** exposes a small REST API and does input validation server-side (e.g. required fields on create).
- The **storage layer** is a JSON file read and written with Node's `fs` module, wrapped behind simple `loadData()` / `saveData()` functions in `server.js`. Because the rest of the app only ever calls those two functions, swapping in a real database later (SQLite, PostgreSQL, MongoDB) means changing just that one layer — the API routes and frontend don't need to change.
- Possible next steps to extend this project: add user authentication (so multiple users can each have their own log), swap in a real database for production, add sorting/search, or deploy it live (e.g. Render, Railway, or Fly.io).

## Ideas to extend further

- Authentication (login per user)
- Search and sort applications
- Export log to CSV
- Email/browser reminders for follow-ups
- Deploy live and link it on your resume
