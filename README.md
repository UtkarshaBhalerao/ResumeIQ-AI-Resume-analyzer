<<<<<<< HEAD
# ResumeIQ — AI Resume Analyzer & ATS Optimizer

**ResumeIQ** is a full-stack AI/NLP web application built with **React + Vite** on the frontend and **Python + FastAPI + Scikit-learn** on the backend. It parses real PDF and DOCX resumes, generates an explainable ATS readiness score, extracts categorized technical and soft skills, compares resumes against job descriptions using **TF-IDF + Cosine Similarity**, and produces tailored improvement recommendations.

---

## Key Features

- **Real Document Parsing**: Extracts text and structure from `.pdf` (via PyMuPDF) and `.docx` (via `python-docx`), handling corrupted, empty, password-protected, and unsupported files cleanly.
- **Explainable ATS Score Analyzer (0–100)**: Evaluates contact info, resume sections, skill coverage, bullet action verbs & metrics, formatting/length, and job relevance with a transparent score rubric. *(Note: This is an explainable heuristic readiness estimate, not an official score from any employer's proprietary ATS.)*
- **NLP Skills Analyzer**: Detects and categorizes programming languages, frontend, backend, databases, AI/ML frameworks, DevOps tools, and soft skills, plus missing skill recommendations.
- **Job Description Matcher**: Uses Scikit-learn `TfidfVectorizer` and `cosine_similarity` alongside keyword & skill gap detection.
- **AI Recommendations**: Audits actual resume bullet lines for weak verbs or missing metrics, flags missing sections, suggests tailored portfolio projects, coaches summary writing, and ranks suitable job roles.
- **Privacy-First + Optional MongoDB**: Original uploaded binary files are processed in memory and not stored permanently. Analysis metadata and history persist to MongoDB when available, or gracefully fall back to in-memory session storage when MongoDB is offline.

---

## Project Architecture

```text
ResumeIQ/
├── frontend/
│   ├── src/
│   │   ├── components/       # Sidebar, ScoreGauge, ErrorBoundary, EmptyResumeState
│   │   ├── pages/            # Landing, Dashboard, Upload, Analysis, ATS, Skills, JD Match, Recommendations, History
│   │   ├── services/         # Axios API client & error normalizer
│   │   ├── App.jsx           # App shell, state management & routing
│   │   ├── App.css           # Dark navy & purple SaaS theme with white dashboard cards
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Proxies /api -> http://127.0.0.1:8000
│
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI entry point, CORS, lifespan & exception handler
│   │   ├── models/           # Pydantic schemas
│   │   ├── routes/           # /api/health and /api/resume/* endpoints
│   │   ├── services/         # Parser, Skills, ATS, TF-IDF Matcher, Recommendations, Database
│   │   └── utils/            # Text normalization & bullet extraction
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

---

## Setup & Run Instructions (Windows PowerShell)

### 1. Start the Backend (FastAPI + Uvicorn)

Open a PowerShell terminal in `ResumeIQ\backend`:

```powershell
cd "ResumeIQ\backend"

# Create a virtual environment (first time only)
python -m venv .venv

# Install Python dependencies
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Start the FastAPI server
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify the backend health endpoint in your browser or PowerShell:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

Interactive API documentation is available at:
- Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Start the Frontend (React + Vite)

Open a **second** PowerShell terminal in `ResumeIQ\frontend`:

```powershell
cd "ResumeIQ\frontend"

# Install npm packages (first time only)
npm install

# Start the Vite development server
npm run dev
```

Open the URL printed by Vite (default: `http://localhost:5173`).

---

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check FastAPI status and optional MongoDB connectivity |
| `POST` | `/api/resume/upload` | Upload PDF/DOCX via `FormData` and extract structured text |
| `POST` | `/api/analyze-resume` | Run full parsing, skills, ATS scoring, and recommendations (alias: `/api/resume/analyze`) |
| `POST` | `/api/resume/match` | Run TF-IDF + cosine similarity matching against a job description |
| `POST` | `/api/resume/recommendations` | Generate tailored resume improvements |
| `GET` | `/api/resume/history` | Retrieve analysis history (MongoDB or in-memory session) |

---

## Optional MongoDB Configuration

ResumeIQ works out of the box **without** MongoDB. To enable persistent storage across server restarts:

1. Start MongoDB locally on `mongodb://localhost:27017` (or configure `MONGODB_URI` in `backend/.env`).
2. Copy `backend/.env.example` to `backend/.env` and customize if needed.
3. Restart Uvicorn — the sidebar indicator and `/api/health` will automatically show `MongoDB Storage: Connected`.
 
