@echo off
echo ================================================================================
echo   Starting ATS Resume Analyzer Backend Server
echo ================================================================================
echo.
echo Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11 or higher
    pause
    exit /b 1
)
echo.
echo Navigating to project directory...
cd /d "%~dp0"
echo Current directory: %cd%
echo.
echo ================================================================================
echo   Starting FastAPI Backend on http://127.0.0.1:8000
echo ================================================================================
echo.
echo Keep this window open while using the ATS Resume Analyzer
echo Press Ctrl+C to stop the server
echo.
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
echo.
echo Backend server stopped.
pause
