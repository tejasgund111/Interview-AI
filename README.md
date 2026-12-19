# Interview AI

Interview AI is a full-stack application that generates personalized interview preparation plans from a candidate's resume or self-description and a target job description. It uses Google GenAI to estimate role fit, identify skill gaps, create technical and behavioral questions with model answers, and build a day-by-day preparation roadmap.

The application also generates a tailored, ATS-friendly HTML resume and converts it to a downloadable PDF through Puppeteer.

## Features

- User registration, login, logout, and authenticated session management
- Cookie-based JWT authentication
- Logout token invalidation through a MongoDB blacklist
- Protected frontend routes and private backend API routes
- Resume upload and PDF text extraction
- Self-description-based profile input
- AI-generated match score from 0 to 100
- Technical interview questions, interviewer intent, and suggested answers
- Behavioral interview questions, interviewer intent, and suggested answers
- Skill-gap identification with low, medium, or high severity
- Day-by-day preparation roadmap
- Persistent interview report history
- AI-tailored resume generation and PDF download
- Responsive React UI with interview report navigation

## Technology Stack

### Frontend

- React 19
- React Router 7
- Axios
- Vite 7
- Sass
- Browser PDF download support

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- Multer
- pdf-parse
- Google GenAI SDK
- Zod and Zod-to-JSON-Schema
- Puppeteer

## Architecture

The project uses a three-layer architecture with a React single-page application as the client, an Express REST API as the application layer, and MongoDB plus external AI services as the data and intelligence layers.

```mermaid
flowchart LR
    Browser["Browser / React SPA"]

    subgraph Frontend["Frontend - Port 5173"]
        Routes["React Router"]
        Auth["Auth Context and Hook"]
        Interview["Interview Context and Hook"]
        API["Axios API Services"]
        Routes --> Auth
        Routes --> Interview
        Auth --> API
        Interview --> API
    end

    subgraph Backend["Backend - Port 3000"]
        Express["Express Application"]
        AuthRoutes["Auth Routes"]
        InterviewRoutes["Interview Routes"]
        AuthMiddleware["JWT and Blacklist Middleware"]
        Controllers["Controllers"]
        FileUpload["Multer PDF Upload"]
        AIService["AI Service"]
        PDFService["Puppeteer PDF Renderer"]

        Express --> AuthRoutes
        Express --> InterviewRoutes
        AuthRoutes --> AuthMiddleware
        InterviewRoutes --> AuthMiddleware
        AuthMiddleware --> Controllers
        InterviewRoutes --> FileUpload
        FileUpload --> Controllers
        Controllers --> AIService
        AIService --> PDFService
    end

    MongoDB[("MongoDB")]
    GoogleAI["Google GenAI"]

    Browser --> Routes
    API -->|"HTTP / Cookies / JSON / Multipart"| Express
    Controllers --> MongoDB
    AIService -->|"Structured prompts"| GoogleAI
    GoogleAI -->|"JSON response"| AIService
    PDFService -->|"A4 PDF buffer"| Controllers
```

### Request Flow

1. A user registers or logs in in the React application.
2. The backend hashes passwords with bcrypt or verifies them against the stored hash.
3. A signed JWT is placed in an HTTP cookie and sent with subsequent requests.
4. Protected routes verify the JWT and check whether it has been revoked.
5. The user submits a PDF resume, job description, and/or self-description.
6. Multer stores the uploaded PDF in memory and `pdf-parse` extracts its text.
7. The backend sends the extracted resume text and user input to Google GenAI.
8. Zod defines the expected report structure, and the response is constrained to JSON.
9. The report is saved in MongoDB and associated with the authenticated user.
10. The frontend displays the report by section and provides a PDF resume download.

## Project Structure

```text
interview-ai-yt/
├── Backend/
│   ├── server.js                 # Application entry point and server startup
│   ├── package.json
│   └── src/
│       ├── app.js                # Express middleware and route registration
│       ├── config/
│       │   └── database.js       # MongoDB connection
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   └── interview.controller.js
│       ├── middlewares/
│       │   ├── auth.middleware.js
│       │   └── file.middleware.js
│       ├── models/
│       │   ├── user.model.js
│       │   ├── blacklist.model.js
│       │   └── interviewReport.model.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   └── interview.routes.js
│       └── services/
│           └── ai.service.js     # Gemini prompts and Puppeteer PDF generation
└── Frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx               # Application providers
        ├── app.routes.jsx        # Public and protected routes
        ├── main.jsx
        ├── features/
        │   ├── auth/
        │   │   ├── auth.context.jsx
        │   │   ├── components/
        │   │   ├── hooks/
        │   │   ├── pages/
        │   │   └── services/
        │   └── interview/
        │       ├── interview.context.jsx
        │       ├── hooks/
        │       ├── pages/
        │       ├── services/
        │       └── style/
        └── style/
```

## Data Model

### User

| Field | Type | Description |
|---|---|---|
| `username` | String | Unique username |
| `email` | String | Unique user email |
| `password` | String | bcrypt password hash |

### Interview Report

| Field | Type | Description |
|---|---|---|
| `user` | ObjectId | Reference to the report owner |
| `title` | String | AI-generated target job title |
| `jobDescription` | String | Submitted target role description |
| `resume` | String | Extracted resume text |
| `selfDescription` | String | Submitted candidate summary |
| `matchScore` | Number | Fit score between 0 and 100 |
| `technicalQuestions` | Array | Technical questions, intent, and answers |
| `behavioralQuestions` | Array | Behavioral questions, intent, and answers |
| `skillGaps` | Array | Missing skills and severity |
| `preparationPlan` | Array | Day, focus, and preparation tasks |
| `createdAt` | Date | Report creation timestamp |
| `updatedAt` | Date | Report update timestamp |

### Blacklisted Token

| Field | Type | Description |
|---|---|---|
| `token` | String | JWT invalidated after logout |
| `createdAt` | Date | Blacklist creation timestamp |

## API Reference

The backend uses `http://localhost:3000` and accepts credentials through cookies.

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a user |
| `POST` | `/api/auth/login` | Public | Authenticate a user |
| `GET` | `/api/auth/logout` | Public | Clear the token cookie and blacklist the token |
| `GET` | `/api/auth/get-me` | Private | Fetch the authenticated user |

Example registration body:

```json
{
  "username": "alex",
  "email": "alex@example.com",
  "password": "secure-password"
}
```

### Interview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/interview/` | Private | Generate a report |
| `GET` | `/api/interview/` | Private | List the user's reports |
| `GET` | `/api/interview/report/:interviewId` | Private | Fetch one report |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Private | Generate and download a tailored resume PDF |

The report-generation endpoint uses `multipart/form-data`:

| Field | Type | Description |
|---|---|---|
| `jobDescription` | Text | Target role description |
| `selfDescription` | Text | Candidate profile summary |
| `resume` | PDF file | Resume, with a 3 MB backend upload limit |

The frontend currently marks PDF and DOCX as accepted in its UI, but the backend parses uploaded content using `pdf-parse`; PDF is the supported implementation format.

## Local Setup

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB, either local or hosted
- A Google GenAI API key
- A Puppeteer-supported Chromium environment

### 1. Configure the backend

Create `Backend/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/interview-ai
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_GENAI_API_KEY=replace-with-your-google-genai-key
```

### 2. Install and start the backend

```bash
cd Backend
npm install
npm run dev
```

The API starts at `http://localhost:3000`.

### 3. Install and start the frontend

Open a second terminal:

```bash
cd Frontend
npm install
npm run dev
```

The Vite application starts at `http://localhost:5173`.

## Frontend Routes

| Route | Access | Screen |
|---|---|---|
| `/register` | Public | User registration |
| `/login` | Public | User login |
| `/` | Protected | Interview plan creation and recent reports |
| `/interview/:interviewId` | Protected | Report details and resume download |

## Main User Workflow

1. Register or log in.
2. Paste a target job description.
3. Upload a PDF resume or enter a quick self-description.
4. Generate the interview strategy.
5. Review the match score and identified skill gaps.
6. Expand technical and behavioral questions to view the intent and model answer.
7. Follow the generated preparation roadmap.
8. Download an AI-tailored resume PDF.
9. Return to the dashboard to open a previously generated report.

## Scripts

### Backend

```bash
npm run dev
```

Starts the Express server with Nodemon.

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Development Notes

- Authentication relies on a cookie named `token`.
- CORS is configured for `http://localhost:5173` with credentials enabled.
- API clients use `withCredentials: true`.
- JWTs expire after one day.
- Logout tokens remain in MongoDB until manually removed; no TTL cleanup is configured.
- Resume uploads are limited to 3 MB in the backend.
- The frontend uses React context and custom hooks for auth and interview state.
- Report ownership is enforced by querying reports with both `_id` and `user` for protected report views.
- Interview report and PDF generation depend on availability of the configured Google GenAI model.
