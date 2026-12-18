# Developing BugTrack with Code0

Code0 helped plan, implement and review BugTrack in stages. The developer
approved the architecture, limited each stage to its requested scope and ran
the application on a Mac. The checks below distinguish developer reports
from automated checks performed during implementation.

## 1. Architecture planning

Code0 inspected the starting repository and proposed a React client and an
Express API with Mongoose for persistence. The developer reviewed and
approved the structure before setup. Separating the Express app from its
listener later allowed API tests to choose temporary ports without starting
the development server.

## 2. Project foundation

Code0 configured separate npm projects, lockfiles, React, Tailwind and the
Vite proxy. The initial port 5000 conflicted with macOS Control Center.
The developer chose port 5001, leaving the system process untouched.
Code0 verified the client build and generated Tailwind utility. The developer
later confirmed the production build and direct and proxied server health
checks. This established that the browser could reach Express through Vite.

## 3. MongoDB integration

Code0 added native Node environment loading, a credential-free example URI,
Mongoose startup and a database health route. A deliberately unreachable
URI produced a controlled startup failure with exit code 1. The developer
independently confirmed successful database health responses both directly
and through Vite. An initial connection failure prevents Express from
starting. The 503 response applies if connectivity is lost after startup.

## 4. Bug schema and CRUD development

Code0 implemented the schema, validated writable fields and ObjectIds,
added five CRUD operations and wrote tests using Node's test runner.
Each integration run selects a unique local database and checks its name
before cleanup. Sandbox permissions blocked the temporary listener and
MongoDB connection during the initial automated run.

The developer independently ran `node --test server/tests/bugs.test.js`
on a Mac. Schema validation, API error handling and MongoDB CRUD integration
all passed. The local run provided runtime evidence beyond the syntax checks.

## 5. React frontend development

Code0 implemented the dashboard, list, search and filters, shared form,
details dialog and delete confirmation. The Fetch helper handles an empty
204 response after deletion. Dashboard totals use the full collection while
filters change only the visible list.

Code0 checked syntax and built the frontend. The developer separately
reported a successful production build and 15 passing manual application
checks before the review fixes. The [application screenshots](../README.md#screenshots)
show the dashboard, creation form, details dialog and combined filters.

## Final verification

These developer-reported results **precede the Task 10A fixes**.

| Check | Pre-fix result |
| --- | --- |
| Backend suite | 3 passed, 0 failed, 0 skipped |
| Manual application checks | 15 passed out of 15 |
| Server and database health | Successful directly and through Vite |
| Frontend production build | Passed |

The final review identified unsafe rendering assumptions, updates that sent
unchanged fields and an API listener that could accept nonlocal connections.
Task 10A adds defensive display values, skips unchanged submissions, sends
only changed fields and binds Express to `127.0.0.1:5001`.

After these fixes, the developer independently reported **10/10 regression
checks passed**. This result is separate from the 15/15 earlier manual
checks and the 3/3 backend tests. The manual and regression counts are
aggregate results. The [README](../README.md) includes setup and test commands.
