# LeafStack

LeafStack is a full-stack **MERN notes application** with a custom **Midnight Indigo & Amber** React UI. Users can create, view, edit, delete, and search notes in real time. The Express backend exposes a RESTful API backed by **MongoDB** (via Mongoose) and protects endpoints with **Upstash Redis** sliding-window rate limiting.

---

## Features

- **Full CRUD for notes** — create, list (newest first), inspect, edit, and delete notes.
- **Live client-side search** — filter notes instantly by title or content on the home page.
- **Modern UI & UX** — responsive glassmorphic Midnight Indigo & Amber theme built with Tailwind CSS, `Plus Jakarta Sans` typography, Lucide icons, and custom `react-hot-toast` notifications.
- **Dedicated UI states** — loading spinners, empty state with quick-create CTA, note-not-found fallback, and a friendly rate-limit screen on HTTP `429`.
- **API rate limiting** — Upstash Redis sliding-window limiter (`100` requests / `60 s`) to protect the backend.
- **Zero-CORS local dev** — Vite dev server proxies `/api` requests directly to Express on port `5001`.
- **Environment-based config** — all secrets are loaded from `backend/.env` (gitignored), with a safe template in `backend/.env.example`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3, React Router 8, Axios, Lucide React, React Hot Toast |
| **Backend** | Node.js (ES Modules), Express 4, Mongoose 7, `dotenv`, `nodemon` |
| **Database** | MongoDB (Atlas or local) |
| **Rate Limiting** | Upstash Redis (`@upstash/redis`, `@upstash/ratelimit`) |
| **Linting** | ESLint 10 (with React Hooks & React Refresh plugins) |

---

## Architecture & Request Flow

```mermaid
flowchart LR
    Browser["Browser (React App)"] --> Vite["Vite Dev Proxy (/api)"]
    Vite --> Express["Express Server (:5001)"]
    Express --> JSON["express.json()"]
    JSON --> Limiter["rateLimiter Middleware"]
    Limiter <--> Upstash["Upstash Redis (100 req / 60s)"]
    Limiter -->|429 if exceeded| Browser
    Limiter -->|Allowed| Routes["notesRoutes (/api/notes)"]
    Routes --> Controller["notesController"]
    Controller <--> Model["Note Model (Mongoose)"]
    Model <--> MongoDB["MongoDB"]
```

1. The browser loads the React app; `main.jsx` wraps `<App />` in `BrowserRouter` and mounts the global `Toaster`.
2. React Router renders `HomePage` (`/`), `CreatePage` (`/create`), or `NoteDetailPage` (`/note/:id`).
3. Pages call the shared Axios client (`src/lib/axios.js`) using `/api` as the base URL.
4. During development, `vite.config.js` forwards `/api/*` requests to `http://localhost:5001`.
5. Express parses JSON request bodies via `express.json()` and passes each request through `rateLimiter`.
6. `rateLimiter` checks the shared sliding-window counter in Upstash Redis and returns HTTP `429` if exceeded.
7. Allowed requests match a route in `notesRoutes.js`, execute the corresponding handler in `notesController.js`, and read/write MongoDB through the `Note` Mongoose model.
8. The frontend updates state, navigates where appropriate, and shows toast notifications for success or error states.

---

## Project Structure

```text
.
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example              # Safe template for required environment variables
│   ├── package.json              # Backend scripts & dependencies (ESM)
│   └── src/
│       ├── config/
│       │   ├── db.js             # MongoDB connection helper (Mongoose)
│       │   └── upstash.js        # Upstash Redis + Ratelimit client
│       ├── controllers/
│       │   └── notesController.js# CRUD request handlers
│       ├── middleware/
│       │   └── rateLimiter.js    # Express rate-limiting middleware
│       ├── models/
│       │   └── Note.js           # Mongoose schema & Note model
│       ├── routes/
│       │   └── notesRoutes.js    # Express router mounted at /api/notes
│       └── server.js             # Express app entry point
└── frontend/
    ├── eslint.config.js          # ESLint configuration
    ├── index.html                # HTML entry point & Google Font link
    ├── package.json              # Frontend scripts & dependencies
    ├── postcss.config.js         # PostCSS setup for Tailwind
    ├── tailwind.config.js        # Custom colors, font & shadows
    ├── vite.config.js            # Vite config + /api proxy to backend
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── components/
        │   ├── Navbar.jsx        # Sticky blurred header + New Note CTA
        │   ├── NoteCard.jsx      # Note preview card + edit/delete actions
        │   ├── NotesNotFound.jsx # Empty-state card when no notes exist
        │   └── RateLimitedUI.jsx # Friendly banner displayed on HTTP 429
        ├── lib/
        │   ├── axios.js          # Shared Axios instance (baseURL: "/api")
        │   └── utils.js          # Date formatting helper
        ├── pages/
        │   ├── CreatePage.jsx    # Form to create a new note
        │   ├── HomePage.jsx      # Notes grid, search bar & status states
        │   └── NoteDetailPage.jsx# View, edit & delete a single note
        ├── App.jsx               # Route definitions & background shell
        ├── index.css             # Tailwind directives & LeafStack utilities
        └── main.jsx              # React DOM mount, Router & Toaster config
```

---

## Detailed Module Guide

### Backend Modules

| File | Responsibility |
| --- | --- |
| `src/server.js` | Entry point. Loads `dotenv/config` first, creates the Express app, enables `express.json()`, applies `rateLimiter`, mounts `notesRoutes` at `/api/notes`, connects to MongoDB via `connectDB()`, and only starts listening on `PORT` (default `5001`) once the database connection succeeds. |
| `src/config/db.js` | Calls `mongoose.connect(process.env.MONGO_URI)`. Logs success or logs the error and terminates the process with `process.exit(1)` so the server does not run without a database. |
| `src/config/upstash.js` | Calls `dotenv.config()` and initializes a `Ratelimit` instance using `Redis.fromEnv()` with `Ratelimit.slidingWindow(100, "60 s")`. |
| `src/middleware/rateLimiter.js` | Runs on incoming requests and calls `ratelimit.limit("my-limit-key")`. Returns HTTP `429` with a JSON message when blocked; forwards errors to `next(error)` if Upstash fails. |
| `src/models/Note.js` | Defines the `Note` schema with required `title` (`String`) and `content` (`String`) fields plus `{ timestamps: true }` (automatically manages `createdAt` and `updatedAt`). |
| `src/routes/notesRoutes.js` | Maps REST routes (`/`, `/:id`) for `GET`, `POST`, `PUT`, and `DELETE` to controller functions. |
| `src/controllers/notesController.js` | Implements `getAllNotes` (sorted by `createdAt: -1`), `getNoteById`, `createANote`, `updateNote` (`{ new: true }`), and `deleteNote`, returning consistent JSON responses and HTTP status codes. |

### Frontend Modules

| File | Responsibility |
| --- | --- |
| `src/main.jsx` | Mounts `<App />` inside `StrictMode` and `BrowserRouter`, loads `index.css`, and configures themed `react-hot-toast` notifications in the top-right corner. |
| `src/App.jsx` | Wraps routes in the `.leafstack-bg` radial-gradient canvas and maps `/` → `HomePage`, `/create` → `CreatePage`, and `/note/:id` → `NoteDetailPage`. |
| `src/index.css` | Declares Tailwind layers and reusable classes: `.leafstack-bg`, `.leafstack-input`, `.leafstack-btn-primary`, and `.leafstack-btn-ghost`. |
| `tailwind.config.js` | Registers the `Plus Jakarta Sans` font, custom `canvas` (`#0b1020`) and `surface` (`#12192f` / `#18213d`) colors, and custom shadows (`glow`, `card`). |
| `vite.config.js` | Configures React plugin, Vite devtools (serve mode), and the `/api` → `http://localhost:5001` dev proxy. |
| `src/lib/axios.js` | Exports a preconfigured Axios instance with `baseURL: "/api"`. |
| `src/lib/utils.js` | Exports `formatDate(date)` using `toLocaleDateString("en-US", ...)`. |
| `src/components/Navbar.jsx` | Sticky translucent top bar displaying the LeafStack logo mark and **New Note** button. |
| `src/components/NoteCard.jsx` | Clickable note card with gradient top border, truncated title/content, formatted creation date, edit icon, and delete button with confirmation dialog and optimistic state removal. |
| `src/components/NotesNotFound.jsx` | Empty state shown when the user has zero notes, with a button linking to `/create`. |
| `src/components/RateLimitedUI.jsx` | Alert banner shown on `HomePage` when the backend responds with HTTP `429`. |
| `src/pages/HomePage.jsx` | Fetches all notes on mount, tracks `loading` and `isRateLimited` states, provides live search filtering across title and content, and renders the responsive 1/2/3-column grid. |
| `src/pages/CreatePage.jsx` | Controlled form validating non-empty trimmed `title` and `content`, posting to `POST /api/notes`, handling `429` errors, and redirecting back to `/`. |
| `src/pages/NoteDetailPage.jsx` | Fetches a single note by route `:id`, allows editing and saving via `PUT /api/notes/:id` or deleting via `DELETE /api/notes/:id`, and shows a fallback if the note is missing. |

---

## Notes API Reference

Base path: `/api/notes`

| Method | Endpoint | Request Body | Success Response | Common Error Codes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/notes` | — | `200` — Array of notes (newest first) | `429`, `500` |
| `GET` | `/api/notes/:id` | — | `200` — Single note object | `404`, `429`, `500` |
| `POST` | `/api/notes` | `{ title, content }` | `201` — Newly created note object | `429`, `500` |
| `PUT` | `/api/notes/:id` | `{ title, content }` | `200` — Updated note object | `404`, `429`, `500` |
| `DELETE` | `/api/notes/:id` | — | `200` — `{ "message": "Note deleted successfully !" }` | `404`, `429`, `500` |

### Sample Request Body (`POST` / `PUT`)

```json
{
  "title": "Project idea",
  "content": "Write down the next steps."
}
```

### Sample Note Object Response

```json
{
  "_id": "67651a2b3c4d5e6f7a8b9c0d",
  "title": "Project idea",
  "content": "Write down the next steps.",
  "createdAt": "2026-12-20T10:30:00.000Z",
  "updatedAt": "2026-12-20T10:30:00.000Z",
  "__v": 0
}
```

---

## Environment Variables

Create `backend/.env` by copying `backend/.env.example`.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | Yes | — | MongoDB connection string (Atlas SRV or local `mongodb://...`). |
| `PORT` | No | `5001` | Port on which the Express server listens. |
| `UPSTASH_REDIS_REST_URL` | Yes | — | REST URL from your Upstash Redis database console. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | — | REST token from your Upstash Redis database console. |

> **Security note:** Never commit `backend/.env`. It is already listed in `.gitignore`. If your MongoDB password contains special characters, URL-encode them (for example, `@` → `%40`, `#` → `%23`). Encoding `#` also prevents `dotenv` from treating the rest of the line as a comment.

---

## Run Locally (Step by Step)

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB** database (e.g., [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
  - Make sure your current IP address is allowed under **Network Access**.
- An **Upstash Redis** database ([Upstash Console](https://console.upstash.com/)) with its REST URL and REST token

### 1. Clone the repository

```sh
git clone https://github.com/bhushan191105/leafstack_mern_project.git
cd leafstack_mern_project
```

### 2. Configure backend environment variables

Copy the example file and fill in your real credentials:

```sh
# macOS / Linux
cp backend/.env.example backend/.env

# Windows (PowerShell)
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` with your `MONGO_URI`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`.

### 3. Install and start the backend

Run this from inside the `backend/` folder so `dotenv` finds `backend/.env`:

```sh
cd backend
npm install
npm run dev
```

You should see:

```text
MONGODB Connected Successfully
Server Started on PORT : 5001
```

### 4. Install and start the frontend

Open a second terminal from the project root:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Available Scripts

### Backend (`cd backend`)

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the server with `nodemon` (auto-restarts on JS changes; restart manually after editing `.env`) |
| `npm start` | Runs the server directly with `node src/server.js` |

### Frontend (`cd frontend`)

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with HMR and `/api` proxy |
| `npm run build` | Builds the production bundle into `frontend/dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across all frontend source files |

---

## Troubleshooting

- **MongoDB connection fails on startup:** Verify `MONGO_URI` in `backend/.env`, make sure there are no leading/trailing spaces, URL-encode special password characters (`@` → `%40`, `#` → `%23`), and confirm your IP is whitelisted in MongoDB Atlas **Network Access**.
- **Changes to `.env` don't take effect:** `nodemon` does not watch `.env` files. Stop the backend (`Ctrl + C`) and run `npm run dev` again from inside `backend/`.
- **Rate limit keys aren't visible in Upstash Data Browser:** Sliding-window keys expire quickly. Hit **Refresh** right after making a request, or check the **Metrics / Commands** chart on the Upstash dashboard.
- **Tailwind class errors after pulling changes:** Restart Vite (`Ctrl + C`, then `npm run dev`) so PostCSS reloads `tailwind.config.js`.
- **Invalid MongoDB ID returns `500`:** Passing a malformed `:id` to `GET`/`PUT`/`DELETE /api/notes/:id` triggers a Mongoose `CastError` (see roadmap below for validation improvement).

---

## Screenshots & Demo

### Home Page (Notes Dashboard & Delete Confirmation)

![LeafStack Home Page](docs/screenshots/home.jpg)

### CodeZero Git Graph & Commit Workflow

![CodeZero Git Tree](docs/screenshots/codezero-git.png)



**Quick Demo Flow:**
1. Open the app at `http://localhost:5173` to view the Midnight Indigo & Amber notes dashboard.
2. Click **New Note**, fill in a title and content, and submit to persist it in MongoDB.
3. Use the live search bar on the home page to filter notes by title or content.
4. Click any note card to edit and save updates (`PUT /api/notes/:id`), or delete it with confirmation (`DELETE /api/notes/:id`).
5. Exceeding `100` requests within `60 s` triggers Upstash Redis rate limiting and renders the dedicated `429` banner.

---

## AI Development Experience (Code0 / Code-Zero)

**Code0 (Code-Zero)** was used directly inside VS Code alongside the project to speed up Git workflow management, code inspection, and iterative development without constantly switching out of the editor. Having its **Git Tree**, **Graph**, **Chat**, **Functions**, and **Tasks** panels integrated beside the source files made it easy to review diffs before committing and keep the repository history clean and structured.

### Specific Tasks Where Code0 Was Used

1. **Structuring & Committing the MongoDB-Backed Notes API (`837b7b9`):** Reviewed all 8 changed files (`+742 / -17` across `backend/.env.example`, `package.json`, `package-lock.json`, `db.js`, `notesController.js`, `notesRoutes.js`, and `server.js`) and authored the commit *"Add MongoDB-backed notes API"* (`Co-authored-by: Code-Zero <codezero@frigga.cloud>`).
2. **Visualizing Branch History & Sync State:** Used the **Git Tree** and **Graph** views to compare local `main` against `origin/main` before pushing changes.
3. **Verifying Clean Working Tree & Diff Review:** Checked per-file additions, modifications, and deletions (such as migrating from `backend/server.js` to `backend/src/server.js`) before finalizing commits so secrets like `backend/.env` were never staged.
4. **Debugging Backend & Configuration Issues:** Assisted in diagnosing missing imports, MongoDB connection string formatting (URL-encoding special characters like `@` and `#`), moving hardcoded credentials into `backend/.env`, and tracking down controller typos.
5. **Tracking Features & Tasks Across Branches:** Used the **Chat / Tasks / Functions** tabs to organize development steps across backend API setup, Upstash Redis rate limiting, and the frontend branch workflow.

---

## Roadmap / What Can Be Added Next

- **Per-client rate limiting:** Replace the shared `"my-limit-key"` in `rateLimiter.js` with `req.ip` (or user ID after adding auth) so one client cannot rate-limit everyone.
- **Input & ID validation:** Validate `req.params.id` with `mongoose.Types.ObjectId.isValid()` (returning `400` instead of `500`) and validate request bodies (e.g., with Zod or Express Validator).
- **Remove redundant `dotenv.config()`:** `src/server.js` already imports `"dotenv/config"`, so `src/config/upstash.js` does not need to call `dotenv.config()` separately.
- **Authentication & multi-user notes:** Add user signup/login (JWT or sessions) and scope notes to their owner.
- **Richer note features:** Tags/categories, pinning, sorting options, markdown support, and a custom in-app delete confirmation modal instead of `window.confirm`.
- **Production deployment setup:** Configure CORS (if deployed on separate origins) or serve `frontend/dist/` from Express in production, plus add a root script to build/start both apps.
- **Automated testing & CI:** Add unit/integration tests (e.g., Vitest / Jest + Supertest) and a GitHub Actions workflow to run lint and build checks on pull requests.
