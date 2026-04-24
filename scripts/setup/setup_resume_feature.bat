@echo off
echo ================================
echo Talent Gauge - Resume Setup
echo ================================
echo.

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.7+ and try again
    pause
    exit /b 1
)

echo Python found! Installing required packages...
pip install kagglehub pandas numpy

echo.
echo Downloading and processing resume dataset...
python fetch_resume_dataset.py

echo.
echo Copying resume data to public directory...
if not exist "public\data" mkdir "public\data"
xcopy "src\data\*.json" "public\data\" /Y

echo.
echo Installing npm dependencies...
npm install

echo.
echo ================================
echo Setup Complete!
echo ================================
echo.
echo You can now:
echo 1. Start the application: npm run dev
echo 2. Open http://localhost:8080 (or shown port)
echo 3. Click "Browse Resumes" on the setup page
echo.
echo Resume Gallery Features:
echo - 962+ professional resumes
echo - 25+ job categories
echo - Advanced search and filtering
echo - Quality scoring system
echo.
pause
