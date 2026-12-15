# Experiment 4 – Screenshot Checklist

Capture and save these actual screenshots in this folder after testing CarePulse JWT Authentication:

1. `01-register-page.png` — Registration page creating a new Doctor or Patient account (`201 Created` + JWT returned).
2. `02-login-role-selector.png` — Login page with CarePulse logo, Role selector (`Admin`, `Doctor`, `Patient`), Remember me, and Show/Hide password.
3. `03-jwt-response-postman.png` — `POST /api/auth/login` response showing signed JWT token and safe user payload (without password hash).
4. `04-protected-route-401.png` — Accessing `GET /api/auth/me` without token or with an invalid/expired token returning `401 Unauthorized`.
5. `05-rbac-forbidden-403.png` — Patient token attempting `GET /api/admin/dashboard` returning `403 Forbidden`.
6. `06-logout-redirect.png` — Clicking Logout clears stored JWT and redirects to `/login`.
