# BugTrack

BugTrack is a local MERN application for tracking software defects. It gives a
team one place to record reproduction steps, prioritize fixes and see which
reports still need attention. Reports persist in MongoDB across restarts.

## Features

- Create, inspect and edit bugs. Review the bug title before confirming deletion.
- See totals for all bugs, open bugs, work in progress and resolved bugs.
- Combine title and description search with status and priority filters.
  Filtering leaves the dashboard totals unchanged.
- Browse newest reports first, with loading, empty, retry and validation states.

## Screenshots

![Dashboard showing five bugs grouped by status](docs/screenshots/Dashboard.png)

*Dashboard — One open bug, two in progress and two resolved appear above the report list.*

![New bug dialog with title, description, priority and status fields](docs/screenshots/create-bug.png)

*Creating a report — Record the problem and set its priority and initial status.*

![Bug details dialog for the API request timeout report](docs/screenshots/bug-details.png)

*Bug details — Review the description and timestamps before editing or deleting a report.*

![Resolved and High filters applied to the bug list](docs/screenshots/filters.png)

*Combined filters — One report matches both filters. The dashboard still counts all three bugs.*

## Architecture

React manages the page with local state and effects. Tailwind CSS handles
responsive styling. Vite serves the client during development. Node.js runs
Express, and Mongoose validates and stores documents in MongoDB.

```text
Browser (React + Tailwind)
       | Fetch /api/*
       v
Vite development proxy
       | http://127.0.0.1:5001/api/*
       v
Express routes -> controllers -> Mongoose Bug model -> MongoDB
       |               |
       +---------------+-> JSON error handler
```

```text
client/
  src/
    App.jsx, main.jsx, index.css   Page state, entry point and styling
    api/bugs.js                    Fetch requests and response handling
    components/                    Dashboard, list, filters, details and form
  vite.config.js                   React, Tailwind and API proxy
server/
  server.js, app.js                Startup and Express configuration
  config/db.js                     MongoDB connection
  models/                          Bug schema
  routes/, controllers/            Request validation and CRUD operations
  middleware/                      Error handling
  tests/bugs.test.js               Schema and API tests
docs/CODE0_USAGE.md                Development and verification notes
docs/screenshots/                  Application screenshots
```

## Local setup

Use Node.js 22.12 or a newer 22.x release with npm, or Node.js 24 or 26.
Start a local MongoDB server on `127.0.0.1:27017`. The example assumes a
local instance without authentication. Allow port 5001 for the API.

From the repository root, install the locked dependencies and copy the
example only if you do not already have a local configuration.

```sh
npm --prefix server ci
npm --prefix client ci
cp -n server/.env.example server/.env
```

On Windows, you can copy the example using File Explorer. The default in
`server/.env` is `MONGODB_URI=mongodb://127.0.0.1:27017/bugtrack`.
An exported environment variable takes precedence. Keep credentials out of
the example and Git.

Start the backend in one terminal.

```sh
npm --prefix server start
```

Express starts only after MongoDB connects. If startup fails, check MongoDB,
the URI and port availability. Use `npm --prefix server run dev` for watch mode.

Start the frontend in another terminal from the repository root.

```sh
npm --prefix client run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. Create a bug
and refresh the page to check persistence. Use Ctrl+C in each terminal to stop.
Build the static client with `npm --prefix client run build` into `client/dist`.

## HTTP API

Use the base URL `http://127.0.0.1:5001` directly or use the same paths through
Vite. Send JSON with `Content-Type: application/json` for POST and PATCH.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | 200 with `{"success":true}` while Express is running |
| GET | `/api/health/db` | 200 when connected, 503 when disconnected, with a boolean `success` |
| GET | `/api/bugs` | 200 with an array, newest first |
| POST | `/api/bugs` | 201 with the created bug |
| GET | `/api/bugs/:id` | 200 with one bug |
| PATCH | `/api/bugs/:id` | 200 with the updated bug |
| DELETE | `/api/bugs/:id` | 204 with no response body |

Example POST body

```json
{
  "title": "Save button stays disabled",
  "description": "Open settings, change the name and try to save.",
  "priority": "High",
  "status": "Open"
}
```

Title and description are required on creation, trimmed and limited to 100
and 2,000 characters respectively. Priority accepts Low, Medium (default) or
High. Status accepts Open (default), In Progress or Resolved. Use the returned
`_id` in place of `:id`. The server supplies `createdAt` and `updatedAt`.

PATCH accepts a nonempty subset of the four writable strings, for example
`{"status":"Resolved"}`. The form sends only changed fields. Invalid requests
return 400, missing bugs return 404 and unexpected failures return 500.
CRUD errors use an `error` string, for example `{"error":"Bug not found"}`.

## Automated tests

With local MongoDB running, execute this command from the repository root.

```sh
node --test server/tests/bugs.test.js
```

The Node test runner checks schema constraints, API validation, safe errors,
health responses and CRUD. It starts temporary listeners on loopback and uses
a unique `bugtrack_test_` database on port 27017. It ignores the application
URI and checks the generated database name before dropping that database.
The local MongoDB account must allow creating and dropping test databases.
Neither development server needs to be running.

## Known limitations

- Local use only. There is no authentication or user-specific access control.
- Search and filters run on the full list in the browser. Use Refresh to see
  changes from other sessions. Concurrent edits to the same field can overwrite each other.
- Static hosting requires a separate API proxy. The development proxy runs in Vite.

## Development with Code0

The developer set the scope, reviewed the plan and independently checked
the application. Code0 assisted with the following activities.

| Activity | Code0 assistance | Independent check and outcome |
| --- | --- | --- |
| Architecture planning | Proposed separate UI, API and persistence layers | Developer reviewed and approved the structure before implementation. |
| Project foundation | Configured Vite, Tailwind, Express and proxying | Developer reported a passing build and successful direct and proxied health responses. |
| MongoDB integration | Added environment loading, connection-first startup and database health | Developer confirmed database health directly and through Vite. |
| Bug schema and CRUD | Implemented validation, routes and isolated tests | Developer ran the backend suite locally. All three tests passed. |
| React frontend | Built the dashboard, forms, filters and API workflows | Developer reported 15/15 manual checks passed before the review fixes. |

## Final verification

The developer independently reported the following results.

| Verification | Passed |
| --- | --- |
| Automated backend tests | 3/3 |
| Manual application checks before the review fixes | 15/15 |
| Regression checks after the review fixes | 10/10 |

See the [Code0 development notes](docs/CODE0_USAGE.md) for the scope of each
activity and the changes made during review.
