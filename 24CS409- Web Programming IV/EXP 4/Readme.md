# EXPERIMENT 04

## Title
User Authentication with JWT – CarePulse Role-Based Security (Admin, Doctor, Patient)

## Aim
To implement secure user registration, login, password hashing with `bcryptjs`, JSON Web Token (JWT) generation and verification, expired/invalid token handling, protected routes, and role-based access control (RBAC) in CarePulse.

## Algorithm
1. **Password Hashing (`User.js`):** Hash plain-text passwords with `bcryptjs` (`genSalt(10)` + `hash`) in a Mongoose `pre('save')` hook and mark `password` as `select: false`.
2. **Registration (`POST /api/auth/register`):** Validate inputs, reject duplicate emails (`409`), create `User` + linked `Doctor`/`Patient` profile, and sign a JWT using `process.env.JWT_SECRET`.
3. **Login (`POST /api/auth/login`):** Verify email, password (`bcrypt.compare`), account active status, and selected role (`admin`, `doctor`, `patient`); issue JWT (`1d` standard or `30d` for Remember Me).
4. **JWT Verification Middleware (`authMiddleware.js`):** Extract `Bearer <token>`, verify signature via `jwt.verify`, handle `TokenExpiredError` (`401 Session expired`) and invalid tokens (`401`), and attach `req.user` without password.
5. **Role-Based Access Control (`authorizeRoles`):** Restrict endpoints to permitted roles (`403 Forbidden` otherwise).
6. **Frontend Session & Protected Routes:** Store token in `localStorage` (Remember Me) or `sessionStorage`, attach JWT in Axios request interceptor (`api.js`), clear stale tokens on `401`, enforce roles in `ProtectedRoute.jsx`, and clear session on Logout.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (Atlas or Community Server)
- Visual Studio Code
- Web Browser & Postman

## Technologies Used
- `jsonwebtoken` (JWT signing & verification)
- `bcryptjs` (Salt + password hashing)
- Express.js Middleware (`protect`, `authorizeRoles`)
- React Context API (`AuthContext.jsx`), `ProtectedRoute.jsx`, Axios Interceptors

## Important Source Code Files
- `EXP 4/authentication/backend/models/User.js` — Password hashing & `matchPassword`
- `EXP 4/authentication/backend/utils/tokenHelper.js` — `generateToken` with `JWT_SECRET`
- `EXP 4/authentication/backend/middleware/authMiddleware.js` — `protect` (expired/invalid JWT checks) & `authorizeRoles`
- `EXP 4/authentication/backend/controllers/authController.js` — `registerUser`, `loginUser`, `getMe`, `forgotPassword`, `updateProfile`
- `EXP 4/authentication/backend/routes/authRoutes.js` — Auth REST routes
- `EXP 4/authentication/frontend/context/AuthContext.jsx` — Session persistence & logout
- `EXP 4/authentication/frontend/components/ProtectedRoute.jsx` — Role-protected React Router wrapper
- `EXP 4/authentication/frontend/services/api.js` — Request Bearer header & 401 token cleanup interceptor
- `EXP 4/authentication/frontend/pages/LoginPage.jsx` & `RegisterPage.jsx` — Auth UI

## Program
All complete backend and frontend authentication source files are organized inside `EXP 4/authentication/`. Secrets (`JWT_SECRET`, `MONGO_URI`) are stored exclusively in `.env` (never committed; template provided in `.env.example`).

## Installation & Execution Commands
Run inside the main CarePulse project (`backend/` and `frontend/`):
```cmd
cd backend
npm install
npm test
npm run dev
```
In a second terminal:
```cmd
cd frontend
npm install
npm run dev
```

## Testing Instructions
1. Run `npm test` in `backend/` to verify password hashing, registration, login, role mismatch (`403`), missing token (`401`), invalid JWT (`401`), and expired JWT (`401`).
2. In the browser at `http://localhost:5173/login`, test Admin, Doctor, and Patient logins and verify automatic redirection to `/admin/dashboard`, `/doctor/dashboard`, and `/patient/dashboard`.
3. Try visiting `/admin/dashboard` while logged in as a Patient — verify `ProtectedRoute` redirects you back to `/patient/dashboard`.
4. Click **Logout** and verify tokens are cleared and `/admin/dashboard` redirects to `/login`.

## Output
- Backend authentication tests verify JWT signing, invalid/expired token rejection (`401`), wrong password (`401`), and RBAC (`403`).
- Actual screenshots checklist is in `EXP 4/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
Secure JWT-based authentication, `bcryptjs` password hashing, token expiration handling, and role-based access control were successfully implemented and verified across both backend and frontend.

## Date of Submission
DD/MM/YYYY
