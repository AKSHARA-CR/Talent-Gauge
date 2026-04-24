@echo off
echo ================================================================================
echo   ATS Resume Analyzer - Backend Installation
echo ================================================================================
echo.
echo This script will install all required Python packages for the backend.
echo This only needs to be run once (or when updating dependencies).
echo.
pause
echo.
echo Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11 or higher from python.org
    pause
    exit /b 1
)
echo.
echo Navigating to backend directory...
cd /d "%~dp0backend"
if not exist requirements.txt (
    echo ERROR: requirements.txt not found!
    echo Make sure you're running this from the project root directory.
    pause
    exit /b 1
)
echo.
echo ================================================================================
echo   Installing Backend Dependencies
echo ================================================================================
echo.
echo Installing packages (this may take 1-2 minutes)...
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo.
    echo ERROR: Installation failed!
    echo Please check the error messages above.
    pause
    exit /b 1
)
echo.
echo ================================================================================
echo   Installation Complete!
echo ================================================================================
echo.
echo All backend dependencies have been successfully installed.
echo.
echo Next steps:
echo   1. Run: start_ats_backend.bat  (to start the backend server)
echo   2. Run: npm run dev  (to start the frontend)
echo   3. Open browser to: http://localhost:8080
echo.
echo For detailed instructions, see: BACKEND_SETUP_GUIDE.txt
echo.
pause
