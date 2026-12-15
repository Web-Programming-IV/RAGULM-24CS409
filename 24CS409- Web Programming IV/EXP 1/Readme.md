# EXPERIMENT 01

## Title
Introduction to MERN Stack – CarePulse Real-Time Patient Monitoring System Architecture

## Aim
To understand the architecture of the MERN Stack (MongoDB, Express.js, React.js, Node.js) and demonstrate frontend–backend–database communication using the CarePulse healthcare monitoring web application.

## Algorithm
1. Understand the four layers of the MERN Stack:
   - **MongoDB:** NoSQL document database storing CarePulse collections (`Users`, `Doctors`, `Patients`, `HealthReadings`, `Alerts`, `Reports`) via Mongoose.
   - **Express.js:** Web application framework running on Node.js that defines REST API routes such as `GET /api/health`.
   - **React.js:** Component-based frontend library running at `http://localhost:5173` that sends HTTP requests to the backend using Axios.
   - **Node.js:** JavaScript runtime executing the Express server (`http://localhost:5000`).
2. Configure environment variables (`PORT`, `MONGO_URI`, `CLIENT_URL`) in `.env` based on `.env.example`.
3. Connect Express to MongoDB in `backend/config/db.js` using `mongoose.connect(MONGO_URI)`.
4. Create the `GET /api/health` endpoint in `backend/server.js` returning service status and `mongoose.connection.readyState`.
5. Configure Axios in `frontend/src/services/api.js` pointing to `http://localhost:5000/api`.
6. Call `GET /api/health` from React (`frontend/src/App.jsx` / `LandingPage.jsx`) using `useEffect` and display the JSON response and database connection status.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (MongoDB Atlas or MongoDB Community Server)
- Visual Studio Code
- Web Browser (Chrome / Edge)
- Postman or `curl` (optional for API testing)

## Technologies Used
- MongoDB & Mongoose
- Express.js
- React.js & Vite
- Node.js
- JavaScript (ES6+) & CSS3
- Axios & Lucide React

## Important Source Code Files
- `EXP 1/backend/server.js` — Express server setup, CORS middleware, and `GET /api/health` endpoint
- `EXP 1/backend/config/db.js` — Mongoose MongoDB connection helper
- `EXP 1/backend/.env.example` — Environment variable template
- `EXP 1/frontend/src/services/api.js` — Axios HTTP client configuration
- `EXP 1/frontend/src/App.jsx` — React component fetching and displaying `/api/health`

## Program

### 1. Backend Entry Point (`EXP 1/backend/server.js`)
```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

dotenv.config();
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'OK',
    service: 'CarePulse API',
    database: dbConnected ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`CarePulse EXP 1 backend running on http://localhost:${PORT}`));
});
```

### 2. Frontend API Client (`EXP 1/frontend/src/services/api.js`)
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 8000
});

export default api;
```

## Installation & Execution Commands

### Step 1: Configure Backend Environment
```cmd
cd "EXP 1/backend"
copy .env.example .env
```
Edit `.env` and set your MongoDB connection string in `MONGO_URI`.

### Step 2: Install & Start Backend
```cmd
npm install
npm run dev
```

### Step 3: Install & Start Frontend (New Terminal)
```cmd
cd "EXP 1/frontend"
npm install
npm run dev
```

## Testing Instructions
1. Verify backend terminal displays `MongoDB connected` and `http://localhost:5000`.
2. Test the API directly in browser or terminal:
   ```cmd
   curl http://localhost:5000/api/health
   ```
3. Open `http://localhost:5173` in a browser and click **Test /api/health Connection** to confirm the React frontend receives JSON from Express and displays `Database: Connected`.

## Output
- **Expected API JSON Response (`GET /api/health`):**
  ```json
  {
    "status": "OK",
    "service": "CarePulse API",
    "database": "Connected"
  }
  ```
- **Actual Screenshots Checklist:** See `EXP 1/screenshots/SCREENSHOT_CHECKLIST.md` to attach captured screenshots (`01-backend-server-mongodb.png`, `02-api-health-response.png`, `03-frontend-landing-connected.png`).

## Result
The MERN Stack architecture of CarePulse was successfully implemented, demonstrating React frontend to Express backend REST API communication with MongoDB database connectivity.

## Date of Submission
DD/MM/YYYY
