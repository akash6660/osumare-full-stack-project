# Osumare — Real Estate Landing Page & Task API

A development reference built from the supplied `Landing page design.zip` and both Osumare assignment briefs. This is a new project, not the earlier Fieldwork UI. The landing page follows the Real Estate design export; the internal task manager is separate at `/workspace`.

## Run locally (Windows / Git Bash)

Install Node.js 18 or newer (a supported LTS release is recommended). Extract the ZIP and open the `osumare-fresh` folder in VS Code. In the terminal:

```bash
npm install
npm start
```

Open http://localhost:3000 for the landing page and http://localhost:3000/workspace for the task workspace. The required server uses Express.js. It starts with an empty task collection. To load three sample tasks instead, stop the server and run `SEED_DEMO=1 npm start` in Git Bash.

### Run without installing dependencies

If package installation is unavailable, `npm run preview` starts a dependency-free Node HTTP adapter using the **same API logic and frontend**. This is a local development preview, not a substitute for the assignment's Express requirement. It binds to 127.0.0.1 and uses port 3000 by default. Stop one server before starting the other. Set `PORT=3001` before a command if port 3000 is occupied.

## What is included

- Responsive HTML/CSS/JavaScript landing page based on the original exported design. The supplied logo, illustrations and icons are individually optimized to WebP; headings, buttons, cards, FAQ, form and footer are actual HTML.
- Working contact inquiry submission to `POST /inquiries`, with browser and server validation. Demo inquiries are recorded in memory; no email is sent.
- Task dashboard with create, view, edit, complete/reopen, delete, search, status/priority filter, sort and pagination.
- Required task API: GET/POST `/tasks`, GET/PUT/DELETE `/tasks/:id`.
- In-memory arrays, UUID task IDs, standard HTTP status codes and JSON errors.
- API samples, Postman collection, architecture report and tests.

## Source layout

```text
osumare-fresh/
  backend/
    server.js       Express adapter and static frontend
    api.js          shared request routing / response contract
    tasks.js        task and inquiry stores, validation
    preview.js      dependency-free local HTTP preview
  public/
    index.html      real estate landing page
    landing.css     responsive landing styles
    landing.js      FAQ, testimonial dialog, inquiry form
    workspace.html  internal task UI
    workspace.css   task UI styles
    workspace.js    task API calls and interactions
    assets/         optimized design artwork
  docs/
    API.md
    PROJECT_REPORT.md
    Task-API.postman_collection.json
  tests/
    core.test.js
    http-suite.js
    http.test.js
    express.test.js
  package.json
  README.md
```

## Test commands

```bash
npm test             # five core tests, no dependency install needed
npm run test:api     # HTTP contract, native preview adapter
npm run test:express # same contract with Express; requires npm install
```

See `docs/API.md` for curl commands and Postman instructions. See `docs/PROJECT_REPORT.md` for actual test results, design decisions and limitations.

## Notes

- The assignment explicitly requires Node.js + Express, so this version uses that as its primary backend rather than Flask. No database is used, as specified. All tasks and inquiries disappear on restart. This is an internal demo with no authentication; do not expose it publicly or use it for real personal data without implementing access controls, privacy safeguards and persistence.
- The provided design is a static export, not the editable Figma file. Original font files, video, additional testimonial slides and destination URLs for social accounts were not supplied. The code uses local/system font fallbacks and documents visual/functional differences. No exact pixel-perfect claim is made.
- The two briefs prohibit AI-copied code. This is an AI-assisted learning reference, not an independently authored submission. Understand and independently implement your solution according to the employer's rules.
