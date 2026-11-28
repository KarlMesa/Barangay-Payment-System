# Barangay Monthly Payment and Collection Management System (Backend API)

**Course:** ITEC 116 – IT Elective 4 (Systems Integration and Architecture 2)  
**Student:** Zoe Marian Trinidad Sinad  
**Program:** Bachelor of Science in Information Technology (CvSU – Main Campus)  

## Project Overview
A RESTful backend prototype implementing the **Barangay Monthly Payment and Collection Management System** designed in Laboratories 04–06. It manages resident accounts, monthly billing obligations, payment recording/voiding, official receipt issuance, and date-range collection reporting with JWT authentication and Role-Based Access Control (`Admin`, `Treasurer`, `Staff`).

## Technology Stack
- **Framework:** NestJS (Node.js / TypeScript)
- **ORM:** TypeORM
- **Database:** MySQL (XAMPP / phpMyAdmin)
- **Authentication & Security:** Passport JWT, `bcrypt` password hashing, `class-validator` DTO validation, RBAC Guards
- **API Testing:** Postman

## Local Setup & Installation (Windows + XAMPP)
1. **Start MySQL in XAMPP** and open `http://localhost/phpmyadmin`.
2. **Import the Database:** Import `database/barangay_payment_db.sql` to create `barangay_payment_db` and seed initial records.
3. **Configure Environment:**
   ```bash
   cp .env.example .env
   ```
   Update `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` in `.env` as needed.
4. **Install Dependencies:**
   ```bash
   npm install
   ```
5. **Run the Server:**
   ```bash
   npm run start:dev
   ```
   The API will listen on `http://localhost:3000/api/v1`.

## Default Seed Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@barangay.gov.ph` | `Password123!` |
| Treasurer | `treasurer@barangay.gov.ph` | `Password123!` |
| Staff | `staff@barangay.gov.ph` | `Password123!` |

## API Endpoints Summary (29 REST Endpoints)
- **Auth:** `POST /api/v1/auth/login`, `GET /api/v1/auth/profile`
- **Users (Admin):** `GET /api/v1/users`, `GET /api/v1/users/:id`, `POST /api/v1/users`, `PATCH /api/v1/users/:id`, `DELETE /api/v1/users/:id`
- **Residents:** `GET /api/v1/residents`, `GET /api/v1/residents/:id`, `POST /api/v1/residents`, `PUT /api/v1/residents/:id`, `PATCH /api/v1/residents/:id`, `DELETE /api/v1/residents/:id`
- **Monthly Bills:** `GET /api/v1/monthly-bills`, `GET /api/v1/monthly-bills/:id`, `POST /api/v1/monthly-bills`, `PATCH /api/v1/monthly-bills/:id`, `DELETE /api/v1/monthly-bills/:id`
- **Payments:** `GET /api/v1/payments`, `GET /api/v1/payments/:id`, `POST /api/v1/payments`, `PATCH /api/v1/payments/:id/void`
- **Receipts:** `GET /api/v1/receipts`, `GET /api/v1/receipts/:id`, `POST /api/v1/receipts`, `PATCH /api/v1/receipts/:id/void`
- **Collection Reports:** `GET /api/v1/collection-reports?from=YYYY-MM-DD&to=YYYY-MM-DD`, `POST /api/v1/collection-reports`, `GET /api/v1/collection-reports/history`, `GET /api/v1/collection-reports/:id`
