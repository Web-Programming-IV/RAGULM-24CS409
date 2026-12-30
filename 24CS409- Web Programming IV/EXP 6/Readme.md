# EXPERIMENT 06

## Title
Connecting Frontend with Backend (Full-Stack Application) – CarePulse MERN End-to-End Integration

## Aim
To integrate the CarePulse React.js frontend with the Node.js / Express.js REST API backend and MongoDB database using Axios, Vite dev proxy, CORS configuration, environment variables, and centralized JWT request/response interceptors.

## Algorithm
1. **Configure Backend CORS & JSON Middleware (`backend/server.js`):** Enable `cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true })` and `express.json()` so React requests are accepted cleanly.
2. **Expose Health & Domain Endpoints:** Mount `/api/health`, `/api/auth`, `/api/admin`, `/api/patients`, `/api/doctors`, `/api/monitoring`, `/api/doctor`, and `/api/patient` routes in `backend/server.js`.
3. **Configure Frontend Dev Proxy (`frontend/vite.config.js`):** Forward `/api` requests in Vite dev mode to `http://localhost:5000` (`changeOrigin: true`).
4. **Create Centralized Axios Client (`frontend/src/services/api.js`):**
   - Set `baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'` and `timeout: 10000`.
   - Attach `Authorization: Bearer <token>` in a request interceptor.
   - Clear expired/invalid session tokens on `401` responses in a response interceptor.
5. **Create Modular Service Layer (`authService.js`, `adminService.js`, `careService.js`):** Encapsulate all REST calls (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) away from UI components.
6. **Connect React Workspaces (`LandingPage.jsx`, `AdminWorkspace.jsx`, `DoctorWorkspace.jsx`, `PatientWorkspace.jsx`):** Fetch live backend data on mount via `useEffect`, display loading spinners, handle API errors gracefully, and re-sync dashboard state after every mutation.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (MongoDB Atlas or MongoDB Community Server)
- Visual Studio Code
- Modern Web Browser (Chrome / Edge with DevTools Network Tab)

## Technologies Used
- React.js (`18.3.1`) & Vite (`6.1.0`)
- Axios (`1.7.9`) with Request/Response Interceptors
- Node.js & Express.js (`4.21.2`)
- `cors` (`2.8.5`), `dotenv` (`16.4.7`), Mongoose (`8.9.5`)
- JWT (`jsonwebtoken`) & `bcryptjs`

## Important Source Code Files
- `EXP 6/fullstack/backend/server.js` — Express server, CORS configuration, `/api/health`, and mounted API routers
- `EXP 6/fullstack/backend/.env.example` — Backend environment variables (`PORT`, `MONGO_URI`, `CLIENT_URL`, `JWT_SECRET`)
- `EXP 6/fullstack/frontend/vite.config.js` — Vite port `5173` & `/api` proxy target `http://localhost:5000`
- `EXP 6/fullstack/frontend/src/services/api.js` — Axios instance with JWT & `401` interceptors
- `EXP 6/fullstack/frontend/src/services/authService.js` — Login, register, `/auth/me`, forgot-password API calls
- `EXP 6/fullstack/frontend/src/services/adminService.js` — Admin dashboard, patient details, alert acknowledge, settings API calls
- `EXP 6/fullstack/frontend/src/services/careService.js` — Patient/Doctor CRUD, vital reading logging, reports, and role portals
- `EXP 6/fullstack/frontend/src/pages/LandingPage.jsx` — Live `/api/health` connectivity probe
- `EXP 6/fullstack/frontend/src/pages/AdminWorkspace.jsx`, `DoctorWorkspace.jsx`, `PatientWorkspace.jsx` — Full-stack state synchronization

## Program
All complete full-stack backend and frontend source files are organized inside `EXP 6/fullstack/`.

### Key Integration Flow (`frontend/src/services/api.js` ↔ `backend/server.js`)
```javascript
// Frontend Axios Interceptor (EXP 6/fullstack/frontend/src/services/api.js)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carepulse_token') || sessionStorage.getItem('carepulse_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

## Installation & Execution Commands

### Terminal 1 – Start Backend (`http://localhost:5000`)
```cmd
cd "EXP 6/fullstack/backend"
copy .env.example .env
npm install
npm run seed
npm run dev
```

### Terminal 2 – Start Frontend (`http://localhost:5173`)
```cmd
cd "EXP 6/fullstack/frontend"
npm install
npm run dev
```

## Testing Instructions
1. Open `http://localhost:5173/` and verify the status bar displays `API: OK • Database: Connected`.
2. Open Chrome DevTools → **Network** tab and sign in as Admin (`admin@carepulse.com` / `Password123!`).
3. Verify `POST /api/auth/login` returns `200 OK` with a JWT and `GET /api/admin/dashboard` sends `Authorization: Bearer <token>`.
4. Create a patient or record a vital reading from the UI, then click **Refresh** or reload the page to confirm the change persisted in MongoDB.
5. Stop the backend server temporarily and click **Test API** on `/` to confirm graceful offline error handling.

## Output
- Frontend and backend communicate end-to-end across all 28 REST endpoints with real MongoDB persistence.
- Actual screenshots checklist is in `EXP 6/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
The CarePulse React frontend and Node.js/Express backend were successfully connected into a complete full-stack application with CORS, Vite proxy, Axios JWT interceptors, and synchronized database persistence.

## Date of Submission
DD/MM/YYYY
