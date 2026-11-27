# Northstar CRM frontend

Standalone Angular 22 application for the CRM (Angular 17+). It uses Bootstrap 5 and talks directly to the Spring Boot API at `http://localhost:8080/api`.

## Run locally

1. Start MySQL and the Spring Boot backend on port `8080`.
2. From this directory, run `npm install`.
3. Run `npm start` and open `http://localhost:4200`.

The backend permits the Angular development origin through CORS. This frontend intentionally has no login or authentication flow.

## Routes

- `/dashboard` — live CRM KPIs, lead status, and due activities
- `/directory` — searchable company and contact CRUD
- `/leads` — lead filtering, dependent company/contact selection, details, and opportunity conversion
- `/activities` — follow-up timeline and completion workflow
- `/opportunities` — stage board and close-date-filtered list

## Build

Run `npm run build`. The production output is written to `dist/frontend`.
