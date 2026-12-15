# EXPERIMENT 02

## Title
Building REST APIs with Express.js and MongoDB – CarePulse Healthcare CRUD & Telemetry APIs

## Aim
To design and implement RESTful APIs using Node.js, Express.js, and MongoDB (Mongoose) for managing CarePulse entities (`Users`, `Doctors`, `Patients`, `HealthReadings`, `MedicalHistory`, `Alerts`, `Reports`) with proper HTTP status codes, validation, and error handling.

## Algorithm
1. Load environment variables (`PORT`, `MONGO_URI`, `JWT_SECRET`) using `dotenv` and connect to MongoDB via Mongoose (`config/db.js`).
2. Define Mongoose schemas in `models/`: `User`, `Doctor`, `Patient`, `HealthReading`, `MedicalHistory`, `Alert`, `Report`, and `Setting`.
3. Create modular Express controllers in `controllers/` for CRUD and monitoring operations:
   - `GET` (Read lists and single records with population and date filtering)
   - `POST` (Create patients, doctors, health readings, medical history, reports with input validation and `201 Created`)
   - `PUT` / `PATCH` (Update records, acknowledge alerts, update settings with `200 OK`)
   - `DELETE` (Delete records safely with `200 OK` and `404 Not Found` handling)
4. Define Express routers in `routes/` and mount them in `server.js`.
5. Add centralized 404 and error handling middleware (`middleware/errorMiddleware.js`).
6. Seed sample CarePulse healthcare data (`utils/seedData.js`) and test all CRUD endpoints using automated tests and Postman.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (MongoDB Atlas or MongoDB Community Server)
- Visual Studio Code
- Postman (or `curl`)

## Technologies Used
- Node.js & Express.js
- MongoDB & Mongoose ODM
- `dotenv` & `cors`
- `bcryptjs` & `jsonwebtoken`

## Important Source Code Files
- `EXP 2/backend/server.js` — Express application and mounted API routes
- `EXP 2/backend/config/db.js` — Mongoose database connection
- `EXP 2/backend/models/` — `User.js`, `Doctor.js`, `Patient.js`, `HealthReading.js`, `MedicalHistory.js`, `Alert.js`, `Report.js`, `Setting.js`
- `EXP 2/backend/controllers/` — `patientController.js`, `doctorController.js`, `monitoringController.js`, `adminController.js`, `doctorPortalController.js`, `patientPortalController.js`, `authController.js`
- `EXP 2/backend/routes/` — `patientRoutes.js`, `doctorRoutes.js`, `monitoringRoutes.js`, `adminRoutes.js`, `doctorPortalRoutes.js`, `patientPortalRoutes.js`, `authRoutes.js`
- `EXP 2/backend/middleware/errorMiddleware.js` — `notFound` & `errorHandler`
- `EXP 2/backend/utils/seedData.js` — Database seeder script

## Program (API Endpoints Overview)

| Method | Endpoint | Purpose | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service & MongoDB health check | `200 OK` |
| `GET` | `/api/patients` | List patients | `200 OK` |
| `POST` | `/api/patients` | Create new patient | `201 Created` |
| `GET` | `/api/patients/:id` | Get patient details, readings, alerts | `200 OK` |
| `PUT` | `/api/patients/:id` | Update patient & assigned doctor | `200 OK` |
| `DELETE` | `/api/patients/:id` | Delete patient & linked records | `200 OK` |
| `POST` | `/api/patients/:id/medical-history` | Add medical history record | `201 Created` |
| `GET` | `/api/doctors` | List doctors with assigned patient count | `200 OK` |
| `POST` | `/api/doctors` | Create new doctor | `201 Created` |
| `PUT` | `/api/doctors/:id` | Update doctor details | `200 OK` |
| `DELETE` | `/api/doctors/:id` | Delete doctor & unassign patients | `200 OK` |
| `POST` | `/api/monitoring/readings` | Record vital reading & evaluate thresholds | `201 Created` |
| `GET` | `/api/monitoring/alerts` | List role-scoped alerts | `200 OK` |
| `PATCH` | `/api/monitoring/alerts/:id/acknowledge` | Acknowledge alert | `200 OK` |
| `GET` | `/api/monitoring/reports` | List reports (supports `startDate`, `endDate`) | `200 OK` |
| `POST` | `/api/monitoring/reports` | Generate clinical report | `201 Created` |

## Installation & Execution Commands

```cmd
cd "EXP 2/backend"
copy .env.example .env
```
Update `MONGO_URI` and `JWT_SECRET` in `.env`, then install, seed, and start:
```cmd
npm install
npm run seed
npm run dev
```

## Testing Instructions (Postman & Automated Tests)

### 1. Automated Unit/API Tests
```cmd
npm test
```

### 2. Postman Manual Testing
1. **Sign in (`POST http://localhost:5000/api/auth/login`):**
   ```json
   {
     "email": "admin@carepulse.com",
     "password": "Password123!",
     "role": "admin"
   }
   ```
   Copy the returned `token` and add header `Authorization: Bearer <token>` to protected requests.
2. **Create Patient (`POST http://localhost:5000/api/patients`):**
   ```json
   {
     "name": "Meera Nair",
     "email": "meera.nair@carepulse.com",
     "password": "Password123!",
     "age": 41,
     "gender": "Female",
     "bloodGroup": "B+",
     "ward": "Ward B - Bed 05"
   }
   ```
3. **Update Patient (`PUT http://localhost:5000/api/patients/<id>`):** Update `ward` or `condition` and verify `200 OK`.
4. **Validation Test (`POST http://localhost:5000/api/patients`):** Send `{}` without required fields and verify `400 Bad Request`.
5. **Delete Patient (`DELETE http://localhost:5000/api/patients/<id>`):** Verify `200 OK`.

## Output
- Automated test runner executes all API CRUD, threshold evaluation, medical history, and date-filtered report assertions.
- Actual screenshots checklist is in `EXP 2/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
The CarePulse REST APIs were successfully developed with Express.js and MongoDB (Mongoose), supporting complete CRUD operations, request validation, HTTP status codes, and centralized error handling.

## Date of Submission
DD/MM/YYYY
