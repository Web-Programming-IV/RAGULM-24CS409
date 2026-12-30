# EXPERIMENT 09

## Title
Advanced Data Operations with MongoDB – CarePulse Aggregation Pipelines, Indexing, Pagination & Multi-Criteria Search

## Aim
To implement advanced MongoDB data operations in CarePulse including aggregation pipelines (`$match`, `$group`, `$lookup`, `$facet`, `$sort`, `$avg`, `$min`, `$max`), schema compound/text indexes, server-side pagination, regex search, and date-range statistical queries.

## Algorithm
1. **Define MongoDB Indexes (`models/Patient.js`, `HealthReading.js`, `Alert.js`):**
   - `Patient`: `{ monitoringStatus: 1, ward: 1 }`, `{ assignedDoctor: 1, createdAt: -1 }`, and text index `{ name: 'text', condition: 'text', ward: 'text' }`.
   - `HealthReading`: `{ patient: 1, recordedAt: -1 }` for fast time-series and date-range aggregations.
   - `Alert`: `{ acknowledged: 1, severity: 1, createdAt: -1 }`.
2. **Build Aggregation Pipelines (`utils/aggregationQueries.js`):**
   - `buildWardVitalAnalyticsPipeline()`: Groups patients by `ward` (`$group`) to compute `patientCount`, `avgHeartRate`, `avgSpo2`, `minSpo2`, `maxHeartRate`, and `criticalCount`.
   - `buildPatientQueryPipeline()`: Combines `$match` (`$regex` search + status/ward filters), `$lookup` (join `doctors`), `$sort` (whitelist-validated field), and `$facet` (`data` with `$skip`/`$limit` + `totalCount`) in a single query.
   - `buildReadingSummaryPipeline()`: Filters `HealthReading` by `patient` and date range (`$gte`/`$lte`), computing `$min`, `$max`, and `$avg` vitals.
3. **Expose Analytics REST APIs (`controllers/analyticsController.js` & `routes/analyticsRoutes.js`):** Mount `/api/analytics/wards`, `/api/analytics/patients`, and `/api/analytics/readings/:patientId/summary`.
4. **Render Analytics UI (`frontend/src/components/AdvancedAnalyticsPanel.jsx`):** Provide interactive server-side search, status dropdown, sort selector, and pagination controls.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (Atlas or Community Server + MongoDB Compass)
- Visual Studio Code
- Postman & Modern Web Browser

## Technologies Used
- MongoDB Aggregation Framework (`$match`, `$group`, `$lookup`, `$facet`, `$sort`, `$project`)
- Mongoose (`^8.9.5`) Schema Indexes
- Express.js (`^4.21.2`) & Node Test Runner (`node --test`)
- React.js (`^18.3.1`) & Axios (`^1.7.9`)

## Important Source Code Files
- `EXP 9/advanced-mongodb/backend/utils/aggregationQueries.js` — Reusable MongoDB aggregation pipeline builders & regex sanitizer
- `EXP 9/advanced-mongodb/backend/controllers/analyticsController.js` — Ward analytics, `$facet` pagination, and reading summary endpoints
- `EXP 9/advanced-mongodb/backend/routes/analyticsRoutes.js` — Protected `/api/analytics/*` routes
- `EXP 9/advanced-mongodb/backend/models/Patient.js`, `HealthReading.js`, `Alert.js` — Compound & text indexes
- `EXP 9/advanced-mongodb/backend/tests/advancedOps.test.js` — Unit & integration tests for pipelines and pagination
- `EXP 9/advanced-mongodb/frontend/src/services/analyticsService.js` — Axios queries for analytics endpoints
- `EXP 9/advanced-mongodb/frontend/src/components/AdvancedAnalyticsPanel.jsx` — React UI for ward aggregations & paginated table

## Program
All complete backend and frontend files for advanced MongoDB operations are organized inside `EXP 9/advanced-mongodb/`.

## Installation & Execution Commands

```cmd
cd "EXP 9/advanced-mongodb/backend"
copy .env.example .env
npm install
npm test
npm run seed
npm run dev
```

## Testing Instructions
1. Run `npm test` inside `EXP 9/advanced-mongodb/backend` to execute both standard API tests and `tests/advancedOps.test.js`.
2. Sign in via `POST /api/auth/login` as Admin (`admin@carepulse.com` / `Password123!`) and copy the JWT.
3. Test `GET http://localhost:5000/api/analytics/wards` in Postman and inspect ward-level `$group` statistics.
4. Test `GET http://localhost:5000/api/analytics/patients?page=1&limit=3&sortBy=latestVitals.heartRate&sortOrder=desc&search=PT` to verify `$facet` pagination, `$lookup` doctor join, and `$regex` search.
5. Test `GET http://localhost:5000/api/analytics/readings/<patientId>/summary?startDate=2026-01-01&endDate=2026-12-31` for date-range aggregation.

## Output
- Automated pipeline and pagination tests pass; MongoDB indexes and aggregation endpoints return structured analytics JSON.
- Actual screenshots checklist is in `EXP 9/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
Advanced MongoDB operations including multi-stage aggregation pipelines, compound indexing, regex search, sorting, and `$facet` server-side pagination were successfully implemented in CarePulse.

## Date of Submission
DD/MM/YYYY
