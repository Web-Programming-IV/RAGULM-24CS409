# 24CS409 – Web Programming IV: CarePulse Real-Time Patient Monitoring System (MERN Stack)

CarePulse is a full-stack **MERN** (**MongoDB, Express.js, React.js, Node.js**) healthcare monitoring web application with role-based access for **Admin**, **Doctor**, and **Patient** users.

---

## System Architecture

```text
React.js Frontend (http://localhost:5173)
        │
        │  REST API + JSON + JWT Bearer Token (Axios)
        ▼
Node.js + Express.js Backend (http://localhost:5000)
        │
        │  Mongoose ODM
        ▼
MongoDB Database (Users, Doctors, Patients, HealthReadings, MedicalHistory, Alerts, Reports, Settings)
```

---

## Laboratory Experiments Index (EXP 1 – EXP 5)

| Experiment | Title | Folder |
| :--- | :--- | :--- |
| **EXP 1** | Introduction to MERN Stack (`GET /api/health` & architecture) | [EXP 1](./EXP%201/Readme.md) |
| **EXP 2** | Building REST APIs with Express.js and MongoDB (CRUD & Mongoose) | [EXP 2](./EXP%202/Readme.md) |
| **EXP 3** | Building the Frontend with React (Dashboards, Recharts, Printable Reports) | [EXP 3](./EXP%203/Readme.md) |
| **EXP 4** | User Authentication with JWT (`bcryptjs`, `protect`, RBAC, Token Expiry) | [EXP 4](./EXP%204/Readme.md) |
| **EXP 5** | Form Validation and Error Handling in React (Field-level & API Errors) | [EXP 5](./EXP%205/Readme.md) |

---

## Quick Start (Windows Command Prompt)

1. **Backend Setup (`EXP 2/backend` or main `backend/`):**
   ```cmd
   cd backend
   copy .env.example .env
   npm install
   npm run seed
   npm run dev
   ```
2. **Frontend Setup (`EXP 3/frontend` or main `frontend/`):**
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173/** in your browser.
