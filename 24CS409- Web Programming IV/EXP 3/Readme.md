# EXPERIMENT 03

## Title
Building the Frontend with React – CarePulse Healthcare Monitoring Interface

## Aim
To develop a responsive, component-based frontend for CarePulse using React.js, React Router DOM, React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useContext`), Axios, Recharts, and pure CSS3.

## Algorithm
1. Initialize the React + Vite frontend (`main.jsx`, `App.jsx`, `App.css`) preserving the CarePulse medical blue, teal, and white branding.
2. Create reusable UI components in `src/components/`:
   - `AppShellLayout.jsx` (responsive sidebar navigation + topbar shared across Admin, Doctor, and Patient portals)
   - `VitalsTrendCharts.jsx` (Recharts charts for Heart Rate, SpO₂, Temperature, and Multi-Vital trends)
   - `ClinicalReportsPanel.jsx` & `ReportViewModal.jsx` (date-based filtering, report preview, and `window.print()` PDF export)
   - `PatientDetailsModal.jsx` & `ClinicalActionModals.jsx` (patient clinical detail, vital reading entry, medical history, and report generation modals)
3. Implement React Router navigation in `App.jsx` covering Landing (`/`), Login (`/login`), Register (`/register`), Admin (`/admin/*`), Doctor (`/doctor/*`), and Patient (`/patient/*`).
4. Connect React components to Express APIs using Axios (`src/services/api.js`, `authService.js`, `adminService.js`, `careService.js`) with loading spinners, success banners, and API error alerts.
5. Style layouts using responsive CSS3 rules (`App.css`) for desktop, tablet, and mobile viewports.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- Visual Studio Code
- Modern Web Browser (Chrome / Edge)

## Technologies Used
- React.js (`18.3.1`) & Vite (`6.1.0`)
- React Router DOM (`7.1.5`)
- Axios (`1.7.9`)
- Recharts (`2.15.1`)
- Lucide React (`0.475.0`)
- HTML5 & CSS3 (Pure CSS3, responsive media queries & `@media print`)

## Important Source Code Files
- `EXP 3/frontend/src/App.jsx` — Application routes & role workspaces
- `EXP 3/frontend/src/App.css` — CarePulse CSS3 design system, responsive breakpoints & print styles
- `EXP 3/frontend/src/pages/LandingPage.jsx` — CarePulse landing page with live `/api/health` check
- `EXP 3/frontend/src/pages/AdminDashboardPage.jsx` — Stats cards, Recharts graphs, patient table, alerts, and recent activities
- `EXP 3/frontend/src/pages/DoctorWorkspace.jsx` — Physician dashboard, assigned patients, vital entry, history, alerts, and reports
- `EXP 3/frontend/src/pages/PatientWorkspace.jsx` — Patient dashboard, personal vital history, medical history, notifications, and reports
- `EXP 3/frontend/src/components/` — Reusable shell, charts, modals, and printable report panel

## Program (Core Routing & Reusable Props/State Example)
See `EXP 3/frontend/src/App.jsx` and `EXP 3/frontend/src/components/ClinicalReportsPanel.jsx` for complete source code demonstrating React Router, `useState`, `useEffect`, props passing, Axios API requests, and responsive UI rendering.

## Installation & Execution Commands

```cmd
cd "EXP 3/frontend"
npm install
npm run dev
```
Production build verification:
```cmd
npm run build
```

## Testing Instructions
1. Ensure the CarePulse backend is running on `http://localhost:5000`.
2. Open `http://localhost:5173/` and verify the Landing Page, CarePulse logo, and tracked vital cards.
3. Navigate to Login, Admin Dashboard, Doctor Dashboard, and Patient Dashboard.
4. Test sidebar navigation, patient search & status filters, **View Details** modal, **Record Reading**, **Date Filter** + **View / Print** report modal, and mobile responsiveness in browser DevTools.

## Output
- Production bundle compiles cleanly with `npm run build` (`vite build`).
- Actual screenshots checklist is in `EXP 3/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
The CarePulse React frontend was successfully implemented with reusable components, React Hooks, React Router navigation, Recharts data visualizations, printable reports, and responsive CSS3 styling.

## Date of Submission
DD/MM/YYYY
