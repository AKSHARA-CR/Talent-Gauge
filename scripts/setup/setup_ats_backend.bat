@echo off
echo ============================================
echo    ATS Analyzer Backend Setup
echo ============================================
echo.

echo [1/3] Checking Python installation...
python --version
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11+ from https://www.python.org/downloads/
    pause
    exit /b 1
)
echo.

echo [2/3] Installing backend dependencies...
cd backend
python -m pip install --user -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
cd ..
echo.

echo [3/3] Setup complete!
echo.
echo ============================================
echo    Backend is ready to start!
echo ============================================
echo.
echo To start the backend server, run:
echo   start_ats_backend.bat
echo.
pause
