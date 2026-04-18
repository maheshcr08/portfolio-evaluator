# Developer Portfolio Evaluator

Full-stack MERN app that analyses a public GitHub profile and produces a scored report (activity, code quality signals, diversity, community impact, hiring readiness). Reports are cached in MongoDB for 24 hours and can be shared via `/report/:username`.

## Prerequisites

- Node.js 18+
- MongoDB — local (`mongod` on port 27017) or MongoDB Atlas
- GitHub Personal Access Token with scopes: `read:user`, `public_repo`

## Setup

### Backend (`server/`)

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

- `MONGODB_URI` — e.g. **`mongodb://127.0.0.1:27017/portfolio_eval`** for a local default install (start `mongod` first), or your Atlas `mongodb+srv://...` string
- `GITHUB_TOKEN` — classic PAT from GitHub settings
- `CLIENT_URL` — frontend origin (default `http://localhost:5173`)

```bash
npm install
npm run dev
```

Server listens on `http://localhost:5000` (or `PORT`).

### Frontend (`client/`)

```bash
cd client
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api` if the API runs elsewhere.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/profile/:username` | Fetch and score profile (uses cache when fresh) |
| GET | `/api/profile/:username/cached` | Cached report only (404 if missing/expired) |
| GET | `/api/compare?u1=&u2=` | Compare two profiles |

## Deployment

- **Frontend (Vercel):** deploy `client/`, set `VITE_API_URL` to your live API base (e.g. `https://your-api.onrender.com/api`).
- **Backend (Render):** deploy `server/`, set the same env vars as `.env.example`, and set `CLIENT_URL` to your Vercel URL for CORS.

## Project structure

```
client/   — React 18 + Vite, Chart.js, React Router
server/   — Express, Mongoose, Octokit, scoring + GitHub services
```

Do not commit `.env` files; keep tokens private.
