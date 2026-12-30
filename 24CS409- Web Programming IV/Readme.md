# 24CS409 – Web Programming IV: CarePulse Real-Time Patient Monitoring System (MERN Stack)

CarePulse is a full-stack **MERN** (**MongoDB, Express.js, React.js, Node.js**) healthcare monitoring web application with role-based access for **Admin**, **Doctor**, and **Patient** users.

---

## System Architecture

```text
React.js Frontend (http://localhost:5173)
        │
        │  REST API + JSON + JWT Bearer Token (Axios) / WebSockets (Socket.IO)
        ▼
Node.js + Express.js Backend (http://localhost:5000)
        │
        │  Mongoose ODM & Aggregation Pipelines
        ▼
MongoDB Database (Users, Doctors, Patients, HealthReadings, MedicalHistory, Alerts, Reports, Settings)
```

---

## Laboratory Experiments Index (EXP 1 – EXP 10)

| Experiment | Title | Folder |
| :--- | :--- | :--- |
| **EXP 1** | Introduction to MERN Stack (`GET /api/health` & architecture) | [EXP 1](./EXP%201/Readme.md) |
| **EXP 2** | Building REST APIs with Express.js and MongoDB (CRUD & Mongoose) | [EXP 2](./EXP%202/Readme.md) |
| **EXP 3** | Building the Frontend with React (Dashboards, Recharts, Printable Reports) | [EXP 3](./EXP%203/Readme.md) |
| **EXP 4** | User Authentication with JWT (`bcryptjs`, `protect`, RBAC, Token Expiry) | [EXP 4](./EXP%204/Readme.md) |
| **EXP 5** | Form Validation and Error Handling in React (Field-level & API Errors) | [EXP 5/Readme.md](./EXP%205/Readme.md) |
| **EXP 6** | Connecting Frontend with Backend (Full-Stack Axios + CORS + Proxy Integration) | [EXP 6](./EXP%206/Readme.md) |
| **EXP 7** | Real-Time Web Application using WebSockets (Socket.IO Live Telemetry & Alerts) | [EXP 7](./EXP%207/Readme.md) |
| **EXP 8** | Integrating MongoDB with React for Data Display (Charts, Tables & Reports) | [EXP 8](./EXP%208/Readme.md) |
| **EXP 9** | Advanced Data Operations with MongoDB (Aggregations, Indexes, Pagination & Search) | [EXP 9](./EXP%209/Readme.md) |
| **EXP 10** | Deployment of MERN Application on Cloud (MongoDB Atlas, Render, Vercel & Docker) | [EXP 10](./EXP%2010/Readme.md) |

---

## Quick Start (Windows Command Prompt)

1. **Backend Setup:**
   ```cmd
   cd backend
   copy .env.example .env
   npm install
   npm run seed
   npm run dev
   ```
2. **Frontend Setup:**
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173/** in your browser.
