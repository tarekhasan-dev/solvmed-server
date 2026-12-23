# SolvMed Server
### Healthcare Platform Backend API
SolvMed Server is the backend application of **SolvMed**, a role-based healthcare appointment and telehealth management platform.
It provides RESTful APIs for authentication, authorization, and healthcare-related data management. The backend is built with Express.js, TypeScript, MongoDB, and JWT-based authentication.
## Live Application
- **Backend API:** https://solvmed-server.onrender.com
- **API Health Check:** https://solvmed-server.onrender.com/api/health
- **Frontend:** https://solvmed-client.vercel.app
## Project Overview
SolvMed is designed to connect patients, healthcare professionals, clinics, and administrators through a centralized healthcare platform.
The system follows three primary user roles:
- **Patient (User):** Can access healthcare services and manage personal healthcare activities.
- **Operator (Doctor / Clinic):** Responsible for professional and clinic-related operations.
- **Admin:** Manages platform administration, users, and access permissions.
The backend handles API requests, authentication, authorization, database communication, and structured responses.
## Technology Stack
| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type-safe development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| JSON Web Token | Authentication |
| bcryptjs | Password hashing |
| dotenv | Environment configuration |
| CORS | Cross-origin resource sharing |
## Database Models
The project includes the following Mongoose models:
| Model | Description |
|---|---|
| User | Stores user account information and roles |
| Doctor | Stores doctor-related information |
| Appointment | Represents appointment records |
| Availability | Stores doctor availability information |
| Payment | Represents payment and transaction records |
| Review | Stores healthcare service reviews |
## Authentication & Authorization
SolvMed uses JWT-based authentication and role-based authorization.
### Authentication Features
- User registration.
- User login.
- Password hashing with bcryptjs.
- JWT token generation.
- Authenticated user information retrieval.
- Protected API endpoints.
### User Roles
- Patient
- Doctor
- Admin
Role-based middleware checks user permissions before allowing access to protected endpoints.
Public registration does not allow users to create administrator accounts directly. Administrator account provisioning is handled separately.
## API Endpoints
The following endpoints are implemented in the authentication and server routing system.
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome response |
| GET | `/api/health` | Server health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user information |
| GET | `/api/auth/admin-check` | Verify administrator access |
| GET | `/api/auth/doctor-check` | Verify doctor access |
| GET | `/api/auth/patient-check` | Verify patient access |
Protected authentication endpoints require a valid JWT according to the configured authentication middleware.
## Current Implementation Status
The following components have been implemented and tested during development:
- Express.js server with TypeScript.
- MongoDB Atlas database connection.
- Environment-based configuration.
- CORS configuration.
- User registration and login.
- Password hashing using bcryptjs.
- JWT token generation and validation.
- Authentication middleware.
- Role-based authorization middleware.
- Public registration restriction for administrator accounts.
- Administrator account provisioning.
- Patient, doctor, and administrator access checks.
- Mongoose models for users, doctors, appointments, availability, payments, and reviews.
- Production API health check.
- Production administrator login and authorization verification.
**Note:** Having a database model does not automatically mean its complete business workflow or API functionality has been implemented. Advanced healthcare operations and integrations are still subject to development and testing.
## Planned Backend Capabilities
The following capabilities are part of the project's development scope.
### Patient Services
- Doctor discovery and filtering.
- Appointment booking and cancellation.
- Appointment status tracking.
- Patient profile management.
- Appointment history.
- Payment history.
### Doctor & Clinic Services
- Doctor and clinic profile management.
- Doctor availability management.
- Appointment queue management.
- Consultation status updates.
- Earnings and performance reports.
### Admin Services
- Doctor verification and approval.
- User and role management.
- Appointment monitoring.
- Department management.
- Payment transaction monitoring.
- Reviews and moderation.
- Platform-wide analytics.
## Technical Requirements & Development Scope
### 1. MongoDB Aggregation Pipeline
The analytics system is intended to use MongoDB aggregation operators such as:
- `$match`
- `$group`
- `$project`
Potential analytics include revenue summaries, appointment statistics, and average patient ratings.
### 2. Appointment Slot Collision Prevention
The appointment booking process should validate the doctor, appointment date, and requested time slot before confirming a booking.
Conflicting bookings must be rejected to prevent double-booking.
### 3. Role-Based Authorization
Protected API routes should validate JWT tokens and enforce role permissions.
Expected HTTP responses include:
- `401 Unauthorized` for unauthenticated requests.
- `403 Forbidden` for authenticated users without the required permissions.
### 4. Compound Search, Filtering & Pagination
Doctor discovery is intended to support multiple search criteria, including:
- Department.
- Minimum consultation fee.
- Maximum consultation fee.
- Location.
- Sorting.
- Server-side pagination using `.skip()` and `.limit()`.
These requirements should only be considered complete after their corresponding endpoints have been implemented and tested.
---
## Getting Started
Follow these instructions to run the backend locally.
### Prerequisites
Make sure you have installed:
- Node.js
- npm
- Git
- MongoDB Atlas account or a local MongoDB instance
### 1. Clone the Repository
```bash
git clone https://github.com/tarekhasan-dev/solvmed-server.git
```
### 2. Navigate to the Project Directory
```bash
cd solvmed-server
```
### 3. Install Dependencies
```bash
npm install
```
### 4. Configure Environment Variables
Create a `.env` file in the project root directory.
Add the following variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```
Replace the placeholder values with your own configuration.
**Security:** Never commit your actual `.env` file, database credentials, or JWT secret to a public repository.
### 5. Run the Development Server
```bash
npm run dev
```
The local backend server will run at:
http://localhost:5000
### 6. Build the Project
```bash
npm run build
```
### 7. Run the Production Build
```bash
npm run start
```
---
## Available Scripts
| Command | Description |
|---|---|
| `npm run dev` | Starts the development server with file watching |
| `npm run build` | Compiles TypeScript into JavaScript |
| `npm run start` | Starts the production server |
## Environment Variables
| Variable | Description |
|---|---|
| `PORT` | Port number for the backend server |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used for JWT signing and verification |
Keep all environment variables private.
Never expose database passwords, JWT secrets, payment credentials, or third-party API keys in public repositories.
## Security Practices
- Passwords are hashed before storage.
- JWT is used for authenticated API operations.
- Role-based middleware restricts protected resources.
- Public registration cannot create administrator accounts.
- Sensitive configuration is managed through environment variables.
- Operational setup scripts are excluded from public version control.
## Frontend Integration
The SolvMed frontend is built with Next.js and communicates with this backend through the configured API base URL.
**Live Frontend:**
https://solvmed-client.vercel.app
**Backend API:**
https://solvmed-server.onrender.com
## License
Developed for academic assignment and educational purposes.
## Author
**Tarek Hasan**
