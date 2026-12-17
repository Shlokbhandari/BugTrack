# CodeZero usage

## Planning and approval

CodeZero inspected the repository and its development instructions. The initial
checkout contained the README and AGENTS.md. The proposed architecture separated
the React client from the Express API, with Mongoose for future MongoDB access.
The developer approved Task 1 only, covering project setup and verification.

## Task 1 implementation

- Configured React and Tailwind through Vite. The placeholder displays the
  BugTrack heading so the build can be checked for the Tailwind utility.
- Kept the Express routes in `server/app.js` and started the listener in
  `server/server.js`. The API uses port 5001 to avoid a conflict with macOS
  Control Center. Importing the app alone opens no port.
- Added `GET /api/health` and configured Vite to forward requests under `/api`
  unchanged. The endpoint checks that Express responds without needing MongoDB.
- Kept separate npm scripts and lockfiles for the client and server. Root Git
  rules exclude generated files and local environment settings while allowing
  example files.

Mongoose is installed. The database connection, models and bug tracking
features remain outside Task 1.

## Backend verification

The developer independently ran `node --test server/tests/bugs.test.js` on
macOS and reported **3 passed, 0 failed, 0 skipped**. The tests covered schema
validation, API error handling and MongoDB CRUD operations in an isolated
test database.
