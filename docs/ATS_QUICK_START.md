# 🚀 ATS Resume Analyzer - Quick Start Guide

## 📋 Prerequisites

Before you begin, make sure you have:

- ✅ **Python 3.11+** installed ([Download here](https://www.python.org/downloads/))
- ✅ **Node.js 18+** installed ([Download here](https://nodejs.org/))
- ✅ **Git** (if cloning the repository)

---

## 🎯 Complete Setup (First Time Only)

### Step 1: Install Frontend Dependencies

Open terminal in the project root and run:

```bash
npm install
```

### Step 2: Install Backend Dependencies

Double-click this file or run in terminal:

```bash
setup_ats_backend.bat
```

This will automatically:
- Check Python installation
- Install all required Python packages (FastAPI, Uvicorn, pdfminer, python-docx, etc.)
- Confirm setup success

---

## 🏃 Running the Application

### Option A: Start Everything at Once (Recommended)

Double-click: **`start_ats_complete.bat`**

This opens two terminal windows:
- **Backend Server** (port 8000)
- **Frontend Server** (port 8080)

Then open your browser to: **http://localhost:8080**

### Option B: Start Manually (Separate Terminals)

**Terminal 1 - Backend:**
```bash
start_ats_backend.bat
```

**Terminal 2 - Frontend:**
```bash
start_ats_frontend.bat
```

---

## 🎨 Using the ATS Analyzer

1. **Navigate** to http://localhost:8080 in your browser
2. Click on **"ATS Resume Analyzer"** in the navigation
3. **Upload** your resume (PDF or DOCX format)
4. **Optionally** paste a job description for targeted analysis
5. Click **"Analyze Resume"** button
6. View your **real-time analysis results**!

---

## 📊 What the Analyzer Does

### Real Features (Not Mock!)

✅ **Document Parsing**
   - Extracts text from PDF/DOCX files
   - Removes headers/footers automatically
   - Normalizes formatting

✅ **Section Detection**
   - Identifies: Summary, Experience, Skills, Education, Projects, etc.
   - Uses regex + ML fallback heuristics

✅ **Keyword Matching**
   - Compares resume against job description
   - Identifies found/missing critical keywords
   - Optional semantic matching with embeddings

✅ **Scoring System**
   - Keywords Coverage (0-100)
   - Formatting Quality (0-100)
   - Readability Score (Flesch Reading Ease)
   - Experience Relevance (0-100)
   - Extras (Projects, Certifications) (0-100)
   - **Overall ATS Score** (weighted average)

✅ **Smart Recommendations**
   - Keyword additions to improve match
   - Section structure improvements
   - Bullet point rewrite suggestions

✅ **Quality Checks**
   - Format alerts (missing sections, inconsistencies)
   - Grammar issue detection
   - Readability grade level

---

## 🛠️ Troubleshooting

### Backend won't start?

**Error:** `No module named uvicorn`
**Fix:** Run `setup_ats_backend.bat` again

**Error:** `Port 8000 already in use`
**Fix:** Kill the process or edit `start_ats_backend.bat` to use a different port

### Frontend won't start?

**Error:** `npm: command not found`
**Fix:** Install Node.js from https://nodejs.org/

**Error:** `Port 8080 already in use`
**Fix:** Vite will automatically use the next available port (8081, 8082, etc.)

### Analysis fails with 404 error?

**Fix:** Make sure backend is running first (check terminal for "Application startup complete")

### Resume upload fails?

**Fix:** Ensure file is PDF or DOCX format and less than 10MB

---

## 📁 Project Structure

```
Talent-Gauge-YT/
├── backend/                    # Python FastAPI backend
│   ├── app/
│   │   ├── main.py            # API endpoints
│   │   ├── services/          # Core analysis logic
│   │   │   ├── parse.py       # PDF/DOCX parsing
│   │   │   ├── sections.py    # Section detection
│   │   │   ├── keywords.py    # Keyword matching
│   │   │   ├── scoring.py     # Score calculation
│   │   │   └── ...
│   │   └── models.py          # Data models
│   └── requirements.txt       # Python dependencies
├── src/
│   └── ats/
│       ├── pages/
│       │   └── ATSAnalyzer.tsx   # Main UI component
│       └── lib/
│           └── api.ts            # API client
├── start_ats_complete.bat     # Start both servers
├── start_ats_backend.bat      # Start backend only
├── start_ats_frontend.bat     # Start frontend only
└── setup_ats_backend.bat      # Install backend deps
```

---

## 🔧 Backend API Endpoints

- `POST /analyze` - Analyze single resume
  - Params: `resume_file`, `jd_text`, `jd_file`, `use_embeddings`, `model_provider`
  
- `POST /batch/analyze` - Analyze multiple resumes
  - Params: `resumes_zip`, `jd_text`, `use_embeddings`

---

## 💡 Tips for Best Results

1. **Use Job Descriptions**: Paste the actual JD for accurate keyword matching
2. **PDF Quality**: Use text-based PDFs (not scanned images)
3. **Clear Sections**: Use standard section headers (Experience, Skills, Education)
4. **Quantify Achievements**: Include numbers and percentages in your bullets
5. **Keywords**: Include relevant technical skills and tools

---

## 🎉 You're All Set!

Your ATS Resume Analyzer is now using **REAL analysis** instead of mock results!

Need help? Check the terminal windows for error messages or consult the documentation.

Happy analyzing! 🚀
