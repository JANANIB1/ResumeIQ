# ResumeIQ

![Status](https://img.shields.io/badge/Status-Active-success)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google-Gemini%202.5%20Flash-4285F4?logo=google&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-06B6D4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)

An AI-powered resume analysis and interview preparation platform that evaluates resumes against job descriptions, provides ATS compatibility insights, generates personalized feedback, and creates role-specific interview questions using Google Gemini AI.

---

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS
- Axios

### Backend
- FastAPI
- Python

### AI
- Google Gemini 2.5 Flash API

### Database & Authentication
- Supabase
- PostgreSQL
- Supabase Authentication

### Resume Processing
- PyMuPDF

---

## Features

- AI-powered resume analysis using Google Gemini
- ATS compatibility scoring
- Placement score prediction
- Executive summary generation
- Matching skills identification
- Missing keyword detection
- Personalized improvement suggestions
- Strength and weakness analysis
- Recommended job roles
- AI-generated interview questions
- Secure authentication with Supabase
- Resume analysis history
- PDF resume upload and parsing
- Responsive user interface

---

# Screenshots

## Landing Page

![Landing Page](screenshots/Landing_page.png)

---

## Dashboard

![Dashboard](screenshots/Dashboard.png)

---

## Resume Analysis

![Analysis Report](screenshots/Analysis_report.png)

---

## Interview Preparation

![Interview Questions](screenshots/Interview_questions.png)

---

## Architecture

```text
                React + Vite
                      │
                      │ REST API
                      ▼
              FastAPI Backend
         ┌────────────┼────────────┐
         │            │            │
         ▼            ▼            ▼
     Gemini AI    PDF Parser   Supabase
                                │
                                ▼
                         PostgreSQL Database
```

---

## How It Works

1. Users authenticate securely using Supabase Authentication.
2. Upload a PDF resume.
3. Paste the target job description.
4. Resume text is extracted using PyMuPDF.
5. The backend analyzes the resume against the job description.
6. Google Gemini generates:
   - Executive Summary
   - Placement Score
   - Strengths
   - Weaknesses
   - Improvement Suggestions
   - Recommended Roles
   - Interview Questions
7. ATS compatibility is calculated.
8. Analysis results are stored in Supabase and can be accessed through the History page.

---

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/v1/analyze` | Analyze a resume against a job description |
| POST | `/api/v1/interview` | Generate interview questions |
| GET | `/api/v1/history` | Retrieve previous analyses |
| GET | `/api/v1/history/{id}` | Retrieve a specific analysis |
| DELETE | `/api/v1/history/{id}` | Delete an analysis |
| GET | `/health` | Health check |

---

## Local Setup

### Clone the repository

```bash
git clone https://github.com/JANANIB1/resumeiq.git
cd resumeiq
```

### Backend

Create a virtual environment

```bash
python -m venv venv
```

Activate it

**Windows**

```bash
venv\Scripts\activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run the backend

```bash
python -m uvicorn app.main:app --reload
```

Backend runs on:

```
http://127.0.0.1:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## Environment Variables

Create a `.env` file.

```env
GEMINI_API_KEY=

SUPABASE_URL=

SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=
```

---

## Future Enhancements

- Improve ATS scoring using semantic similarity
- Resume rewriting assistant
- Cover letter generation
- Resume comparison
- LinkedIn profile optimization
- PDF report export
- Analytics dashboard
- Public cloud deployment

---

## Why ResumeIQ?

ResumeIQ was built to simplify resume evaluation and interview preparation by combining ATS analysis with generative AI. The platform helps users understand how well their resumes align with job descriptions, identify missing skills, improve resume quality, and prepare for technical interviews—all within a single application.

---

## License

This project is licensed under the MIT License.

---

## Author

**Janani B**

Computer Science Engineering Student
