# EXPERIMENT 08

## Title
Integrating MongoDB with React for Data Display – CarePulse Clinical Dashboards, Charts & Patient Records

## Aim
To query structured healthcare documents stored in MongoDB using Mongoose and Express REST APIs and render them dynamically in React components via KPI summary cards, Recharts time-series visualizations, searchable/filterable data tables, detail modals, and printable clinical reports.

## Algorithm
1. **Seed MongoDB Collections (`backend/utils/seedData.js`):** Populate realistic records across `Users`, `Doctors`, `Patients`, `HealthReadings`, `MedicalHistory`, `Alerts`, `Reports`, and `Settings`.
2. **Query & Transform Data in Express (`adminController.js`, `doctorPortalController.js`, `patientPortalController.js`):**
   - Fetch referenced documents with Mongoose `.populate('assignedDoctor', ...)` and `.sort({ createdAt: -1 })`.
   - Compute hospital statistics (`totalPatients`, `totalDoctors`, `activeMonitoring`, `criticalAlerts`) and average vital signs.
   - Bucket `HealthReading` time-series documents into chart points (`heartRateHistory`, `spo2History`, `temperatureHistory`, `healthTrends`).
3. **Fetch Data in React (`AdminWorkspace.jsx`, `DoctorWorkspace.jsx`, `PatientWorkspace.jsx`):** Call dashboard endpoints inside `useEffect` / `useCallback`, showing loading spinners (`cp-spinner`) during async fetches and error banners if MongoDB is unreachable.
4. **Render Multi-Format Visualizations:**
   - **KPI & Vital Cards:** Render numeric summaries from MongoDB documents.
   - **Recharts (`VitalsTrendCharts.jsx`):** Render `AreaChart` and `LineChart` components bound to MongoDB reading arrays.
   - **Filterable Table (`AdminDashboardPage.jsx`):** Use `useMemo` to search patients by ID/name/doctor and filter by `monitoringStatus`.
   - **Detail Modal (`PatientDetailsModal.jsx`) & Reports (`ClinicalReportsPanel.jsx`):** Fetch and display single-document histories, alerts, and printable report snapshots.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (MongoDB Atlas or MongoDB Community Server + MongoDB Compass)
- Visual Studio Code
- Modern Web Browser (Chrome / Edge)

## Technologies Used
- MongoDB & Mongoose (`^8.9.5`)
- Express.js (`^4.21.2`)
- React.js (`^18.3.1`) Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`)
- Axios (`^1.7.9`)
- Recharts (`^2.15.1`) & Lucide React (`^0.475.0`)

## Important Source Code Files
- `EXP 8/mongodb-react-display/backend/utils/seedData.js` — Seeds 8 MongoDB collections with relational healthcare data
- `EXP 8/mongodb-react-display/backend/controllers/adminController.js` — Queries & formats stats, chart buckets, patients, doctors, alerts, and activities
- `EXP 8/mongodb-react-display/backend/controllers/doctorPortalController.js` — Scoped MongoDB queries for assigned patients
- `EXP 8/mongodb-react-display/backend/controllers/patientPortalController.js` — Personal patient data display query
- `EXP 8/mongodb-react-display/frontend/src/pages/AdminDashboardPage.jsx` — KPIs, vital cards, charts, searchable patient table, alerts & activity feed
- `EXP 8/mongodb-react-display/frontend/src/components/VitalsTrendCharts.jsx` — Recharts visualizations bound to MongoDB data
- `EXP 8/mongodb-react-display/frontend/src/components/PatientDetailsModal.jsx` — Displays single patient MongoDB document, readings, and medical history
- `EXP 8/mongodb-react-display/frontend/src/components/ClinicalReportsPanel.jsx` — Renders MongoDB `Report` documents with date filtering

## Program
All complete backend and frontend source files for MongoDB-to-React data display are organized inside `EXP 8/mongodb-react-display/`.

## Installation & Execution Commands

### Step 1: Seed MongoDB & Start Backend
```cmd
cd "EXP 8/mongodb-react-display/backend"
copy .env.example .env
npm install
npm run seed
npm run dev
```

### Step 2: Start React Frontend
```cmd
cd "EXP 8/mongodb-react-display/frontend"
npm install
npm run dev
```

## Testing Instructions
1. Sign in as Admin (`admin@carepulse.com` / `Password123!`) at `http://localhost:5173/login`.
2. Verify all 4 KPI cards, 4 Vital Overview cards, and 4 Recharts graphs render data directly from MongoDB.
3. Type `"Robert"` or select `Critical` in the Monitored Patients table filter to verify client-side filtering over MongoDB data.
4. Click **View Details** on `PT-1001` (`Robert Carter`) to inspect populated doctor info, time-series readings, medical history, and alerts.
5. Sign in as Patient (`patient@carepulse.com` / `Password123!`) and verify personal MongoDB readings, history, and reports render accurately.

## Output
- MongoDB collections are queried via Mongoose and rendered dynamically in React dashboards, tables, charts, and modals.
- Actual screenshots checklist is in `EXP 8/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
MongoDB was successfully integrated with React via Express and Mongoose to dynamically fetch, transform, filter, and visualize CarePulse patient monitoring data.

## Date of Submission
DD/MM/YYYY
