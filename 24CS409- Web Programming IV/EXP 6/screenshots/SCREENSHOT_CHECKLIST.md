# Experiment 6 – Screenshot Checklist

Capture and save these actual screenshots in this folder after running both CarePulse Backend (`http://localhost:5000`) and Frontend (`http://localhost:5173`):

1. `01-backend-frontend-terminals.png` — Split terminal showing `CarePulse backend running on http://localhost:5000` (`MongoDB connected`) and Vite dev server running on `http://localhost:5173`.
2. `02-landing-health-check.png` — CarePulse Landing Page showing live `API: OK • Database: Connected` status bar fetched via Axios `/api/health`.
3. `03-network-tab-proxy-cors.png` — Browser DevTools **Network** tab showing `200 OK` XHR responses for `/api/auth/login` and `/api/admin/dashboard` with JWT Bearer header.
