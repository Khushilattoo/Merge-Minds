# MergeMind: AI-Powered Code Review & Bug Hunter

MergeMind reviews your code before you merge it. It finds bugs, security problems, and slow code,
explains each issue in simple language, and shows a suggested fix side by side with your original code.

Built with the MERN stack (MongoDB, Express, React, Node.js) as a portfolio project.

> AI findings are **suggestions**. Always verify them manually. The quality score and complexity are
> **estimates**, not objective measurements.

## Features

- Register, log in, log out (JWT). Every user only sees their own data.
- Code editor (Monaco) for JavaScript, Java, Python, and C++.
- Review with an OpenAI-compatible AI model, or **demo mode** (simple pattern rules) when no key is set.
- Issues with severity, category, line (only when verified), explanation, fix, copy button, and a diff view.
- Quality score out of 100 with a category breakdown.
- Review history: search, filter, pagination, delete, compare two scores.
- GitHub: review files from a **public** repository URL (no tokens are asked from users).
- Learning hub: practice questions chosen from the issues in your own saved reviews, with progress.
- Dashboard: totals, average score, severity chart, trend chart, common mistakes.
- Public demo page that works without an account.

## Architecture

```
 Browser (React + Vite + Tailwind + Monaco + Recharts)
        |
        |  HTTPS  /api/*   (JWT in the Authorization header)
        v
 Express server  --->  middleware: helmet, cors, rate limits, auth, validation, error handler
   |   |   |
   |   |   +--> GitHub REST API   (public repos only, URL is parsed and checked first)
   |   +------> AI provider        (OpenAI-compatible, called ONLY from the server)
   v
 MongoDB Atlas (Mongoose): User, Review, LearningProgress
```

Backend folders: `routes/` (URLs) -> `services/` (logic) -> `models/` (database). Errors go to one central handler.

## Folder structure

```
mergemind/
  server/
    index.js            starts the server and connects to MongoDB
    app.js              Express app (also used by the tests)
    config/db.js
    models/             User, Review, LearningProgress
    middleware/         auth, rateLimit, errorHandler
    routes/             auth, reviews, ai, github, dashboard, learning, demo
    services/           aiService, demoEngine, scoreService, githubService, reviewService, dashboardService
    data/               questionBank.js, samples.js
    samples/            sample files with intentional bugs (Java, JS, Python, C++)
    tests/              Vitest tests
    .env.example
  client/
    index.html, vite.config.js
    src/
      main.jsx, App.jsx, api.js, constants.js, index.css
      context/          AuthContext, ToastContext
      components/       Navbar, Layout, CodeEditor, IssueCard, ReviewResults, ...
      pages/            Landing, Demo, Login, Register, Dashboard, Workspace,
                        History, ReviewDetails, GitHubPage, Learning, Profile
```

## Run it on your computer

You need Node.js 18 or newer and a free MongoDB Atlas cluster.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `server/.env` and fill in:

- `MONGO_URI`: your MongoDB Atlas connection string (add `/mergemind` before the `?`).
- `JWT_SECRET`: any long random text.
- `AI_API_KEY`: optional. Leave it empty to use **demo mode**.

Then start it:

```bash
npm run dev
```

Check: open http://localhost:5000/api/health. You should see `{"message":"MergeMind server is running"}`.

### 2. Frontend (a second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. In development, the frontend sends `/api` requests to port 5000 automatically.

### 3. Try it without any setup

Open the **Explore Demo** page. It needs no account and no AI key.
After you register, use **Load a sample** in the review page.

## Demo mode vs real AI

| | Demo mode (no `AI_API_KEY`) | Real AI |
|---|---|---|
| How it works | Simple pattern rules, same result every time | Calls your AI provider from the server |
| Labeled in the UI | Yes, "Demo mode" banner | No banner |
| Suggest fix / generate questions | Not available (the app says so) | Available |

To use real AI, set `AI_API_KEY` (and optionally `AI_BASE_URL`, `AI_MODEL`) in `server/.env`.
Any OpenAI-compatible API works. The provider must support `response_format: json_object`.

The server validates every AI answer: bad JSON, missing fields, unknown severities, and wrong line numbers
are handled. Line numbers are checked against the real code. If they cannot be verified, only the snippet is shown.

## How the quality score works

Start at 100. Subtract per issue: critical 20, high 10, medium 5, low 2. Minimum 0.
Each category (bug, security, performance, readability, best practice) is scored the same way using only its issues.

## API endpoints

All routes except `health`, `samples`, and `demo/analyze` need `Authorization: Bearer <token>`.

| Method | URL | What it does |
|---|---|---|
| GET | /api/health | Server check |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out (token is deleted in the browser) |
| GET | /api/auth/me | Current user |
| PUT | /api/auth/me | Change name |
| POST | /api/reviews | Analyze code and save the review |
| GET | /api/reviews | List my reviews (`page`, `limit`, `q`, `language`, `severity`) |
| GET | /api/reviews/:id | One review (only the owner) |
| DELETE | /api/reviews/:id | Delete a review (only the owner) |
| POST | /api/ai/suggest-fix | New fix for a snippet (needs AI key) |
| POST | /api/ai/generate-practice | New practice questions (needs AI key) |
| GET | /api/github/files?url= | List supported files of a public repo |
| POST | /api/github/review-file | Review one file and save it |
| GET | /api/dashboard/stats | Totals, average, severity and category counts, recent |
| GET | /api/dashboard/trends | Score over time |
| GET | /api/dashboard/common-mistakes | Most repeated issues |
| GET | /api/learning/recommendations | Topics from my real reviews |
| POST | /api/learning/progress | Save one answered question |
| GET | /api/samples | Sample code with bugs (public) |
| POST | /api/demo/analyze | Demo review without login (public, never saved) |

Changes from the original plan: `POST /api/ai/analyze` is merged into `POST /api/reviews` (it analyzes and saves,
so there is no duplicate). `GET /api/github/repos` became `GET /api/github/files` because the first version
supports public repository URLs instead of a GitHub login.

## Security notes

- Passwords are hashed with bcrypt (the `bcryptjs` package, same algorithm, easier to install).
- JWT tokens expire after 7 days. Routes check the token, and every review query includes `userId`.
- Rate limits on login/register, AI routes, and demo routes. Request body limited to 100 KB, code to 20,000 characters.
- `helmet` security headers, CORS limited to `CLIENT_URL`.
- Submitted code is **never executed**. It is sent to the AI as untrusted data inside delimiters.
- GitHub: only `https://github.com/owner/repo` is accepted. The server reads owner and repo, validates them with a
  strict pattern, and calls `api.github.com` itself. This blocks SSRF. File paths are checked (no `..`).
- API keys stay on the server. Errors never include stack traces. Logs do not contain code or passwords.

## Tests

```bash
cd server
npm test
```

- Unit tests: validation, AI response validation, scoring, demo engine, dashboard math, GitHub URL safety and errors.
- API tests: protected routes return 401, public demo route works.
- Integration tests: register/login, review create/list/delete, other users get 404, dashboard, learning progress.
  They use an in-memory MongoDB that is downloaded the first time you run them (needs internet once).

## Deploy

**Database:** MongoDB Atlas. Allow your host's IP in Network Access (or `0.0.0.0/0` for a simple demo).

**Backend (for example Render):**
1. Create a Web Service from the `server` folder. Build: `npm install`. Start: `npm start`.
2. Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL), and optional AI variables.

**Frontend (for example Vercel or Netlify):**
1. Root folder: `client`. Build: `npm run build`. Output: `dist`.
2. Set `VITE_API_URL` to `https://YOUR-BACKEND-URL/api`.
3. Add a rewrite so all paths serve `index.html` (needed for React Router).

## Demo recording checklist

- [ ] Landing page and the "Explore Demo" page
- [ ] Register a new account
- [ ] Load the Java sample and run a review
- [ ] Filter issues by severity; use Copy fix and Compare changes
- [ ] Open the full review page
- [ ] Review the JavaScript sample too, then open History: search, filter, compare two scores
- [ ] Dashboard charts and common mistakes
- [ ] Learning hub: answer questions and show progress
- [ ] GitHub page with a small public repository
- [ ] Profile page and log out
- [ ] Resize the window to show the mobile layout

## Known limitations

- GitHub support is public repositories only (no GitHub login, no pull request comparison yet).
- One file per review. Large files (over 30 KB from GitHub, over 20,000 characters pasted) are rejected.
- Demo mode is a small set of pattern rules. It can miss problems and can flag harmless code.
- The token is stored in the browser's localStorage, which is simple but less safe against XSS than httpOnly cookies.
- Logout does not invalidate the token on the server (it expires after 7 days).
- The dashboard reads the latest 200 reviews of a user.
- Practice questions are a fixed set of 15; AI-generated questions are not tracked in progress.

## Future improvements

- GitHub OAuth for private repositories, then pull request and changed-file reviews.
- httpOnly cookie sessions with refresh tokens.
- Streaming AI answers and a "re-review after applying the fix" button.
- More languages, and a personalized question generator saved per user.
- Screenshots in this README and a CI workflow that runs the tests.
#   M e r g e - M i n d s  
 #   M e r g e - M i n d  
 #   M e r g e - M i n d s  
 