# EXPERIMENT 10

## Title
Deployment of MERN Application on Cloud – CarePulse Production Setup (MongoDB Atlas, Render & Vercel)

## Aim
To configure and deploy the CarePulse MERN-stack application to cloud infrastructure using **MongoDB Atlas** (cloud database), **Render** (Node.js/Express API hosting), and **Vercel** (React/Vite static hosting), along with Docker containerization support and production health verification.

## Algorithm
1. **Database Hosting (MongoDB Atlas):**
   - Create a MongoDB Atlas cluster, database user, and `carepulse` database.
   - Configure Network Access (whitelist Render outbound IPs or `0.0.0.0/0` for cloud PaaS access) and copy the `mongodb+srv://` connection string.
2. **Backend Production Hardening (`EXP 10/deployment/backend/server.js`):**
   - Enable `app.set('trust proxy', 1)` for cloud reverse proxies.
   - Configure multi-origin CORS via comma-separated `CLIENT_URL` environment variable.
   - Bind Express to `0.0.0.0` on `process.env.PORT` and expose `/api/health` for automated Render health checks.
   - Define `render.yaml`, `Procfile`, `Dockerfile`, and `.env.production.example` (never commit real secrets).
3. **Backend Deployment (Render):**
   - Connect the GitHub repository, set root directory to `backend`, build command `npm install`, start command `npm start`, and health check path `/api/health`.
   - Set environment variables (`NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`).
4. **Frontend Build & SPA Routing (`EXP 10/deployment/frontend/vercel.json`):**
   - Add `vercel.json` rewrite (`/(.*) -> /index.html`) so React Router routes (`/admin/dashboard`, `/doctor/dashboard`, `/patient/dashboard`) work on direct refresh.
   - Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` in Vercel Environment Variables and deploy.
5. **Post-Deployment Verification:** Run `node scripts/verify-deployment.mjs <deployed-backend-url>` and test login/dashboard flows in the browser.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- Git & GitHub Repository (`Web-Programming-IV/RAGULM-24CS409`)
- MongoDB Atlas Account
- Render (or Railway) & Vercel Accounts
- Docker Desktop (optional for containerized deployment)

## Technologies Used
- MongoDB Atlas (Cloud NoSQL Database)
- Render (`render.yaml`, `Procfile`, Node.js Web Service)
- Vercel (`vercel.json`, Vite Production Static Build)
- Docker & Docker Compose (`Dockerfile`, `nginx.conf`, `docker-compose.yml`)
- Express.js CORS & Health Check Monitoring

## Important Source Code Files
- `EXP 10/deployment/backend/server.js` — Cloud-ready Express server (`trust proxy`, multi-origin CORS, `/api/health`, `0.0.0.0` bind)
- `EXP 10/deployment/backend/.env.production.example` — Production backend environment template
- `EXP 10/deployment/backend/Procfile` & `Dockerfile` — PaaS / container startup definitions
- `EXP 10/deployment/render.yaml` — Render Infrastructure-as-Code blueprint
- `EXP 10/deployment/frontend/vercel.json` — Vercel SPA routing rewrite & security headers
- `EXP 10/deployment/frontend/.env.production.example` — Production frontend API URL template
- `EXP 10/deployment/frontend/Dockerfile` & `nginx.conf` — Production Nginx container for React SPA
- `EXP 10/deployment/docker-compose.yml` — Full-stack 3-container orchestration (`mongo`, `backend`, `frontend`)
- `EXP 10/deployment/scripts/verify-deployment.mjs` — Automated cloud health check verifier

## Program
All cloud deployment configuration files, Dockerfiles, and production-hardened CarePulse source files are organized inside `EXP 10/deployment/`.

## Installation & Execution Commands

### 1. Local Production Build & Verification
```cmd
cd "EXP 10/deployment/frontend"
npm install
npm run build
```
```cmd
cd "EXP 10/deployment/backend"
copy .env.production.example .env
npm install
npm start
```
Verify deployed/local health:
```cmd
node "EXP 10/deployment/scripts/verify-deployment.mjs" http://localhost:5000
```

### 2. Optional Docker Compose Deployment
```cmd
cd "EXP 10/deployment"
docker compose up --build
```

## Testing Instructions
1. Verify `frontend` compiles cleanly with `npm run build` (`vite build`).
2. Deploy `backend/` to Render with `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` set in Render Environment.
3. Visit `https://<your-render-url>/api/health` and confirm `200 OK` with `"database": "Connected"`.
4. Deploy `frontend/` to Vercel with `VITE_API_URL=https://<your-render-url>/api`.
5. Open the Vercel URL, test `/login` and `/admin/dashboard`, and refresh `/admin/dashboard` directly to verify `vercel.json` SPA rewrites work without `404`.

## Output
- Production Vite bundle builds cleanly, deployment manifests (`render.yaml`, `vercel.json`, `Dockerfile`, `docker-compose.yml`) are configured, and `verify-deployment.mjs` validates `/api/health`.
- Actual screenshots checklist is in `EXP 10/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
The CarePulse MERN application was successfully prepared and configured for cloud deployment across MongoDB Atlas, Render, and Vercel with production CORS, SPA rewrites, health checks, and container support.

## Date of Submission
DD/MM/YYYY
