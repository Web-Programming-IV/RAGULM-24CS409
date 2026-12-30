# Experiment 9 – Screenshot Checklist

Capture and save these actual screenshots in this folder after testing CarePulse Advanced MongoDB Operations (`EXP 9/advanced-mongodb`):

1. `01-aggregation-test-pass.png` — Terminal running `npm test` in `EXP 9/advanced-mongodb/backend` showing all aggregation, `$facet` pagination, and API tests passing.
2. `02-ward-aggregation-postman.png` — Postman `GET http://localhost:5000/api/analytics/wards` returning MongoDB `$group` ward averages (`avgHeartRate`, `avgSpo2`, `minSpo2`, `criticalCount`) and alert severity breakdown.
3. `03-server-pagination-sorting.png` — Postman `GET /api/analytics/patients?page=1&limit=3&sortBy=latestVitals.heartRate&sortOrder=desc&status=Critical` returning `$facet` paginated data + `$lookup` doctor details.
