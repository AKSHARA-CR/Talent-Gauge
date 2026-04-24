# 📁 Project Organization Guide

This document describes the organized file structure of Talent Gauge project.

## 🎯 Organization Summary

All scripts and documentation have been organized into logical folders for better maintainability:

```
📦 Root Directory (Clean!)
├── src/              # Frontend source code
├── backend/          # Python backend
├── public/           # Static assets & resume data
├── scripts/          # All utility scripts (NEW! ✨)
├── docs/             # All documentation (NEW! ✨)
├── node_modules/     # Dependencies
├── dist/             # Build output
└── Configuration files (package.json, vite.config.ts, etc.)
```

---

## 📂 scripts/ Folder Structure

All utility scripts have been moved to the `scripts/` folder for better organization:

### scripts/setup/ - Installation Scripts
**Purpose**: One-time setup and installation scripts

| File | Description | When to Use |
|------|-------------|-------------|
| `install_backend.bat` | Installs all Python backend dependencies | First time setup or after updating requirements.txt |
| `setup_ats_analyzer.bat` | Sets up ATS analyzer feature | When setting up ATS analyzer |
| `setup_ats_backend.bat` | Sets up backend for ATS | Alternative backend setup |
| `setup_resume_feature.bat` | Downloads and processes resume dataset | When setting up resume gallery |

**Usage:**
```bash
# First time setup
cd scripts/setup
install_backend.bat              # Install Python dependencies
setup_resume_feature.bat         # Download resume dataset
```

### scripts/start/ - Server Start Scripts
**Purpose**: Scripts to start various parts of the application

| File | Description | When to Use |
|------|-------------|-------------|
| `start_ats_backend.bat` | Starts FastAPI backend only | To run backend server |
| `start_ats_frontend.bat` | Starts Vite frontend only | To run frontend only |
| `start_ats_complete.bat` | Starts both backend and frontend | To run complete application |
| `start.bat` | Legacy start script | Backward compatibility |
| `start_clean.bat` | Clean start with reset | When you need fresh start |

**Usage:**
```bash
# Start the application
cd scripts/start
start_ats_complete.bat          # Recommended: starts everything

# Or start separately
start_ats_backend.bat           # Terminal 1: Backend
start_ats_frontend.bat          # Terminal 2: Frontend
```

### scripts/ Root - Data Processing Scripts
**Purpose**: Python scripts for dataset management

| File | Description | When to Use |
|------|-------------|-------------|
| `fetch_resume_dataset.py` | Downloads resume dataset from Kaggle | First time or to update resumes |
| `fetch_ats_dataset.py` | Downloads ATS-related datasets | For ATS feature enhancement |
| `setup_dataset.py` | Sets up facial expression dataset | For emotion detection feature |

**Usage:**
```bash
# Download resume dataset
python scripts/fetch_resume_dataset.py

# Download ATS dataset
python scripts/fetch_ats_dataset.py

# Setup emotion detection dataset
python scripts/setup_dataset.py
```

---

## 📚 docs/ Folder Structure

All documentation has been organized in the `docs/` folder:

### Setup & Installation Guides

| File | Description | Target Audience |
|------|-------------|-----------------|
| `BACKEND_SETUP_GUIDE.txt` | Complete backend setup with troubleshooting | Developers setting up backend |
| `ATS_QUICK_START.md` | Quick start guide for ATS analyzer | Users wanting to use ATS quickly |

### Feature Documentation

| File | Description | Content |
|------|-------------|---------|
| `ATS_README.md` | Overview of ATS feature | Feature description, capabilities |
| `ATS_ANALYZER_GUIDE.md` | Detailed ATS usage guide | How to use, interpret results |
| `ATS_TEST_SAMPLE.md` | Sample test cases for ATS | Example analyses |
| `RESUME_GALLERY_GUIDE.md` | Resume gallery usage | How to browse and use resumes |
| `EMOTION_RECOGNITION_GUIDE.md` | AI emotion detection guide | How emotion analysis works |
| `EMOTION_ANALYSIS_UPGRADE.md` | Emotion feature upgrades | Recent improvements |
| `COMPLETE_FEATURE_GUIDE.md` | Complete feature list | All features overview |

### Development & Technical

| File | Description | Content |
|------|-------------|---------|
| `PRESENTATION_READY.md` | Demo presentation guide | How to present the project |
| `PHASE_1_DEMO_GUIDE.md` | Phase 1 demo instructions | Initial demo walkthrough |
| `COURSES_FEATURE_SUMMARY.md` | Courses feature (if applicable) | Course recommendations |
| `YOUTUBE_LINK_FIX.md` | YouTube integration fixes | Video embedding fixes |

### Change History

| File | Description | Content |
|------|-------------|---------|
| `FIXES_APPLIED.md` | All bug fixes and improvements | Change log |
| `ACCURACY_FIXES_APPLIED.md` | Accuracy-related fixes | Precision improvements |

---

## 🗂️ Quick Reference - Where to Find What

### "I want to..."

**Setup the project:**
- → `docs/BACKEND_SETUP_GUIDE.txt` - Complete setup instructions
- → `scripts/setup/install_backend.bat` - Install backend
- → `scripts/setup/setup_resume_feature.bat` - Setup resumes

**Start the application:**
- → `scripts/start/start_ats_complete.bat` - Start everything
- → `scripts/start/start_ats_backend.bat` - Backend only
- → `scripts/start/start_ats_frontend.bat` - Frontend only

**Use ATS analyzer:**
- → `docs/ATS_QUICK_START.md` - Quick guide
- → `docs/ATS_ANALYZER_GUIDE.md` - Detailed guide
- → Navigate to `/ats` in app

**Browse resumes:**
- → `docs/RESUME_GALLERY_GUIDE.md` - Usage guide
- → Navigate to `/resumes` in app
- → `public/data/` - Resume JSON files

**Understand features:**
- → `docs/COMPLETE_FEATURE_GUIDE.md` - All features
- → `docs/EMOTION_RECOGNITION_GUIDE.md` - AI features
- → `README.md` - Project overview

**Fix issues:**
- → `docs/BACKEND_SETUP_GUIDE.txt` - Backend troubleshooting
- → `README.md` - General troubleshooting section
- → `docs/FIXES_APPLIED.md` - Recent fixes

**Download datasets:**
- → `scripts/fetch_resume_dataset.py` - Resumes
- → `scripts/fetch_ats_dataset.py` - ATS data
- → `scripts/setup_dataset.py` - Emotion data

---

## 🔧 File Organization Benefits

### Before Organization (Old Structure) ❌
```
Root/
├── install_backend.bat
├── setup_ats_analyzer.bat
├── setup_ats_backend.bat
├── setup_resume_feature.bat
├── start_ats_backend.bat
├── start_ats_complete.bat
├── start_ats_frontend.bat
├── start.bat
├── start_clean.bat
├── fetch_resume_dataset.py
├── fetch_ats_dataset.py
├── setup_dataset.py
├── BACKEND_SETUP_GUIDE.txt
├── ATS_QUICK_START.md
├── FIXES_APPLIED.md
└── ... (messy root directory!)
```

### After Organization (New Structure) ✅
```
Root/
├── scripts/
│   ├── setup/          # All setup scripts
│   ├── start/          # All start scripts
│   └── *.py           # Data processing scripts
├── docs/              # All documentation
├── src/               # Frontend code
├── backend/           # Backend code
├── public/            # Static assets
└── README.md          # Main documentation
```

**Benefits:**
1. ✅ **Cleaner root directory** - Easy to navigate
2. ✅ **Logical grouping** - Related files together
3. ✅ **Easy to find** - Know exactly where to look
4. ✅ **Better maintenance** - Organized codebase
5. ✅ **Professional structure** - Industry standard
6. ✅ **Version control friendly** - Cleaner git history

---

## 📋 Checklist - Verifying Organization

After organizing files, verify the structure:

### ✅ Scripts Organization
- [ ] All `.bat` files in `scripts/setup/` or `scripts/start/`
- [ ] All `.py` utility scripts in `scripts/`
- [ ] No loose scripts in root directory

### ✅ Documentation Organization
- [ ] All `.md` guides in `docs/`
- [ ] All `.txt` guides in `docs/`
- [ ] `README.md` remains in root

### ✅ Source Code Organization
- [ ] Frontend code in `src/`
- [ ] Backend code in `backend/`
- [ ] Resume data in `public/data/`

### ✅ Configuration Files (Stay in Root)
- [ ] `package.json`
- [ ] `vite.config.ts`
- [ ] `tailwind.config.ts`
- [ ] `tsconfig.json`
- [ ] `docker-compose.yml`
- [ ] `.gitignore`

---

## 🚀 Migration Guide

If you have old references to scripts in your commands or other files, update them:

### Update Your Commands

**Old:**
```bash
# Old paths (no longer work)
./install_backend.bat
./start_ats_backend.bat
python fetch_resume_dataset.py
```

**New:**
```bash
# New organized paths
./scripts/setup/install_backend.bat
./scripts/start/start_ats_backend.bat
python scripts/fetch_resume_dataset.py
```

### Update Documentation References

If you have custom scripts or notes referencing old paths, update them:

- `install_backend.bat` → `scripts/setup/install_backend.bat`
- `start_ats_backend.bat` → `scripts/start/start_ats_backend.bat`
- `fetch_resume_dataset.py` → `scripts/fetch_resume_dataset.py`
- `BACKEND_SETUP_GUIDE.txt` → `docs/BACKEND_SETUP_GUIDE.txt`
- `ATS_QUICK_START.md` → `docs/ATS_QUICK_START.md`

---

## 📝 Adding New Files

When adding new files to the project, follow this organization:

### New Scripts
- **Setup scripts** → `scripts/setup/`
- **Start/run scripts** → `scripts/start/`
- **Data processing** → `scripts/`

### New Documentation
- **User guides** → `docs/`
- **API docs** → `docs/`
- **Technical docs** → `docs/`
- **Main README** → Root directory (README.md)

### New Code
- **Frontend components** → `src/components/`
- **Frontend pages** → `src/pages/`
- **Backend services** → `backend/app/services/`
- **Backend tests** → `backend/tests/`

### New Data
- **Resume JSONs** → `public/data/`
- **Datasets** → `public/data/` or `b/`
- **Static assets** → `public/`

---

## 🎯 Best Practices

1. **Keep root clean** - Only essential config files in root
2. **Use descriptive names** - Clear file and folder names
3. **Group by function** - Related files together
4. **Document changes** - Update this guide when adding new files
5. **Follow conventions** - Stick to established patterns
6. **Version control** - Commit organized structure
7. **README consistency** - Keep README.md up to date

---

## 📞 Questions?

If you're unsure where to put a new file, ask:

1. **Is it a script?** → `scripts/`
2. **Is it documentation?** → `docs/`
3. **Is it source code?** → `src/` or `backend/`
4. **Is it data?** → `public/data/`
5. **Is it config?** → Root directory

---

<div align="center">

**Organized structure = Happy developers! 🎉**

[⬆ Back to Top](#-project-organization-guide)

</div>
