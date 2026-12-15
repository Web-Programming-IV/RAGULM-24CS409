# Experiment 2 – Screenshot Checklist

Capture and save these actual screenshots in this folder after testing the CarePulse REST APIs in Postman or Command Prompt (`curl`):

1. `01-mongodb-seed-output.png` — Command Prompt running `npm run seed` showing `MongoDB connected` and `CarePulse seed data created successfully`.
2. `02-get-patients-postman.png` — `GET http://localhost:5000/api/patients` returning `200 OK` with patient list JSON.
3. `03-post-create-patient-201.png` — `POST http://localhost:5000/api/patients` returning `201 Created`.
4. `04-put-update-patient-200.png` — `PUT http://localhost:5000/api/patients/:id` returning `200 OK`.
5. `05-delete-patient-200.png` — `DELETE http://localhost:5000/api/patients/:id` returning `200 OK`.
6. `06-validation-error-400.png` — Sending invalid body (missing required field) returning `400 Bad Request`.
