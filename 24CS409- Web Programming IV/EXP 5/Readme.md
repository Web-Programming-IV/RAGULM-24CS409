# EXPERIMENT 05

## Title
Form Validation and Error Handling in React – CarePulse Clinical & Auth Forms

## Aim
To implement comprehensive client-side form validation, input trimming, field-level and form-level error messages, duplicate-record API error handling, loading states, and success notifications in CarePulse React forms.

## Algorithm
1. Create pure reusable validation functions in `src/utils/validators.js` (`validateEmail`, `validateName`, `validatePassword`, `validateConfirmPassword`, `validateLoginForm`, `validateRegisterForm`, `validateReadingForm`).
2. Trim string inputs (`value.trim()`) before validation and API submission so accidental spaces do not pass or cause mismatch.
3. Disable browser-native popup tooltips with `noValidate` on `<form>` and display custom field-level errors (`.cp-field-error` and `.cp-input-invalid`) directly beneath each input.
4. Clear a field's error automatically inside its `onChange` handler as soon as the user begins correcting that field.
5. Block invalid submissions before calling Axios (`if (Object.keys(errors).length > 0) return;`).
6. Handle backend HTTP errors cleanly:
   - `400 Bad Request` / `401 Unauthorized` / `403 Forbidden`: display clear form-level alert.
   - `409 Conflict` (duplicate email on Register): highlight the Email field inline and display duplicate-account guidance.
7. Display loading states (`submitting` / disabled button) during API calls and green success banners on completion.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- Visual Studio Code
- Modern Web Browser (Chrome / Edge)

## Technologies Used
- React.js (`18.3.1`) Hooks (`useState`)
- Pure JavaScript Validation Utilities (`validators.js`)
- Axios Error Handling (`error.response?.status`, `error.response?.data?.message`)
- CSS3 Error & Focus Styles (`.cp-input-invalid`, `.cp-field-error`, `.cp-alert-success`)

## Important Source Code Files
- `EXP 5/validation/utils/validators.js` — Reusable field & form validators with input trimming
- `EXP 5/validation/pages/LoginPage.jsx` — Login & Forgot Password validation, error clearing, and success feedback
- `EXP 5/validation/pages/RegisterPage.jsx` — Name, Email, Phone, Age, Password, Confirm Password validation & `409` duplicate email handling
- `EXP 5/validation/components/ClinicalActionModals.jsx` — Clinical range validation for Heart Rate, SpO₂, Temperature, and BP
- `EXP 5/validation/App.css` — CSS3 `.cp-input-invalid` and `.cp-field-error` styles

## Program (Core Validation Logic)
See `EXP 5/validation/utils/validators.js`, `EXP 5/validation/pages/LoginPage.jsx`, and `EXP 5/validation/pages/RegisterPage.jsx`.

## Installation & Execution Commands
Run inside the main CarePulse project:
```cmd
cd frontend
npm install
npm run build
npm run dev
```

## Testing Instructions
1. Open `http://localhost:5173/login` and click **Sign in** without typing anything — verify inline errors appear under Email and Password.
2. Type an invalid email (`test@`) and observe the email error message; type a valid email and confirm the error disappears immediately.
3. Open `http://localhost:5173/register` and test:
   - Single-letter name (`A`) → shows minimum 2 characters error.
   - Password shorter than 6 characters → shows password length error.
   - Non-matching Confirm Password → shows `Passwords do not match.`.
   - Duplicate email (`admin@carepulse.com`) → shows `409` duplicate email error inline and in alert banner.
4. In Admin/Doctor **Record Vital Reading** modal, enter Diastolic BP >= Systolic BP → verify submission is blocked with clinical validation error.

## Output
- Frontend validation unit tests (`node --test`) and `vite build` compile and pass with zero errors.
- Actual screenshots checklist is in `EXP 5/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
Field-level form validation, input trimming, automatic error clearing, loading states, duplicate-record API error handling, and success notifications were successfully implemented across CarePulse React forms.

## Date of Submission
DD/MM/YYYY
