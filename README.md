# WaterWatch – Community Water Problem Reporting and Tracking System

**WaterWatch** is a MERN-stack web application that enables citizens to report local water-related problems and track complaint progress. Administrators can review reports, monitor statistics, search and filter complaints, and update their statuses.

**GitHub repository:** https://github.com/Priscillanna/WaterWatch

## Features and Functionality

### Citizen features
- Submit a water-related complaint with name, phone number, locality, issue type, and description.
- View public community reports.
- Find matching personal reports using the phone number entered during submission.

### Administrator features
- Admin login using credentials configured in the backend environment.
- Dashboard statistics for total, pending, in-progress, and resolved reports.
- View complaint records.
- Search complaints and filter by locality.
- Sort complaints by newest or oldest.
- Update complaint status: `Pending`, `In Progress`, or `Resolved`.
- View visual summaries of complaint statuses and issue types.

### Locality validation
The backend accepts these localities:
- Hubli-Gadag Road Railway Colony
- Bhavani Nagar
- Suvidha Colony
- Ram Nagar

Unsupported locality values are rejected by the backend.

## Technologies Used

| Area | Technology |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Token (JWT) |
| API testing | Postman |
| Development tools | Visual Studio Code, Code0 |
| Version control | Git, GitHub |

## Application Architecture

WaterWatch uses a client-server architecture. The React frontend sends HTTP requests to the Express REST API. The backend validates requests, uses Mongoose to access MongoDB Atlas, and returns JSON responses. Protected admin endpoints require a JWT Bearer token.

```mermaid
flowchart TD
    C[Citizen] --> UI[React Frontend]
    A[Administrator] --> UI
    UI -->|HTTP requests| API[Node.js and Express REST API]
    API --> V[Validation and JWT Middleware]
    V --> DB[(MongoDB Atlas)]
    DB --> API
    API --> UI
    UI --> CR[Community Reports]
    UI --> MR[My Reports]
    UI --> AD[Admin Dashboard]
```

## Application Workflow

1. A citizen opens the WaterWatch application.
2. The citizen enters complaint details on the Report Issue page.
3. The frontend sends the complaint to `POST /api/reports`.
4. The backend validates the required fields and checks the locality against the supported locality list.
5. A valid complaint is saved in MongoDB Atlas with the default status `Pending`.
6. Community Reports retrieves public complaint information from `GET /api/reports`.
7. My Reports uses the supplied phone number with `GET /api/reports/my` to find matching reports.
8. The administrator signs in through `POST /api/admin/login` and receives a JWT.
9. The admin dashboard uses the JWT to access protected reports and statistics.
10. The administrator searches, filters, sorts, and updates complaint statuses.
11. The backend saves status changes in MongoDB Atlas and the dashboard reloads the latest data.

## Project Structure

```text
WaterWatch/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── Report.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   └── reportRoutes.js
│   ├── server.js
│   └── .env                 # Create locally; never commit
├── frontend/
│   └── src/
│       ├── Admin.jsx
│       ├── Admin.css
│       ├── App.jsx
│       ├── App.css
│       ├── Navbar.jsx
│       └── index.css
└── README.md
```

## Setup and Installation

### Prerequisites
- Node.js and npm.
- A MongoDB Atlas account and database connection string.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Priscillanna/WaterWatch.git
cd WaterWatch
```

### 2. Configure backend environment variables

Create a file named `backend/.env` and add your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=replace_with_a_long_random_secret
ADMIN_USERNAME=choose_your_admin_username
ADMIN_PASSWORD=choose_a_strong_admin_password
```

Do not commit `.env` or publish real database credentials, passwords, or JWT secrets.

### 3. Install and run the backend

Open a terminal:

```bash
cd backend
npm install
node server.js
```

The backend uses port `5000` unless a different `PORT` is configured.

### 4. Install and run the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal (commonly `http://localhost:5173`).

## API Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `POST` | `/api/reports` | Submit a complaint | Public |
| `GET` | `/api/reports` | Retrieve community reports | Public |
| `GET` | `/api/reports/my?phone=...` | Retrieve matching personal reports | Public |
| `POST` | `/api/admin/login` | Admin login and JWT generation | Public login |
| `GET` | `/api/admin/reports` | Retrieve admin reports | JWT required |
| `GET` | `/api/admin/stats` | Retrieve dashboard statistics | JWT required |
| `PATCH` | `/api/admin/reports/:id/status` | Update complaint status | JWT required |

For protected admin requests, include this header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Screenshots and Demonstration

Add your actual application screenshots to a folder named `screenshots` in the repository. Use the filenames below, or update the image paths in this README to match your filenames.

| Screenshot | Suggested file |
|---|---|
| Home page | `screenshots/home.png` |
| Report submission page | `screenshots/report-issue.png` |
| Community reports | `screenshots/community-reports.png` |
| My Reports | `screenshots/my-reports.png` |
| Admin dashboard | `screenshots/admin-dashboard.png` |
| Valid locality test (HTTP 201) | `screenshots/postman-valid-locality.png` |
| Invalid locality test (HTTP 400) | `screenshots/postman-invalid-locality.png` |

When the image files have been added, you can display them here by uncommenting and adapting lines such as:

```markdown
![WaterWatch Home Page](screenshots/home.png)
![WaterWatch Admin Dashboard](screenshots/admin-dashboard.png)
![Postman invalid locality test](screenshots/postman-invalid-locality.png)
```

If you have a short screen-recording demonstration, add its shareable link here:
**Demo video:** Add your Google Drive or other shareable demonstration link.

## Testing and Verification

The following functionality was manually checked during development:
- Complaint submission.
- Community reports listing.
- Personal report lookup.
- Admin login.
- Dashboard statistics and report listing.
- Complaint status updates.
- Locality validation: valid locality accepted; unsupported locality rejected.
- Frontend production build.
- Backend JavaScript syntax check.

**Testing note:** A dedicated automated test suite was not configured during this development. The existing npm test command was a placeholder; manual application and Postman checks were performed.

## AI Development Experience – Code0

Code0 was used as an AI development assistant during the development of WaterWatch. It supported code understanding, analysis, component development, UI improvements, and backend validation. Suggestions and code changes were reviewed, and the resulting behaviour was independently checked.

### Specific tasks completed with Code0

1. **Application architecture analysis:** Used Code0 to understand the React components, backend routes and controllers, MongoDB Report model, frontend-backend communication, and JWT admin authentication. The project structure and application behaviour were independently reviewed.
2. **REST API analysis:** Used Code0 to analyse the report and admin endpoints, HTTP methods, request/response behaviour, validation, and authentication. API behaviour was independently tested using Postman.
3. **MongoDB Atlas integration analysis:** Used Code0 to understand the database connection, Mongoose schema, complaint save/retrieve operations, and status updates. Database storage and application behaviour were independently checked.
4. **React component and UI improvement:** Used Code0 to extract the navigation header into a reusable `Navbar.jsx` component, update `App.jsx` to use it, and assist with desktop layout improvements. Navigation, browser layout, and the frontend production build were checked.
5. **Backend locality validation:** Used Code0 to implement an allowlist of supported localities in the report controller. A valid locality was tested successfully (HTTP 201), while an unsupported locality was rejected (HTTP 400) using Postman.

The first three tasks were analysis activities; tasks four and five involved source-code changes. Code0 assisted the development process, while the developer reviewed the changes and independently verified the application.

## Security Notes

- Keep `backend/.env` out of GitHub.
- Never publish MongoDB credentials, admin passwords, or JWT secrets.
- Use strong, unique admin credentials and a long random JWT secret.
- The current personal report lookup uses a phone number and should not be treated as strong identity verification for a production deployment.
- Before production deployment, consider stronger identity verification, rate limiting, strict CORS configuration, and automated tests.

## Repository

[Open the WaterWatch GitHub repository](https://github.com/Priscillanna/WaterWatch)
