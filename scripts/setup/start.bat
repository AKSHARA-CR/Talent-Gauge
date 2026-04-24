@echo off
title Practice Pulse - Comprehensive Interview Preparation Platform
color 0A
echo.
echo ========================================================================
echo    PRACTICE PULSE - INTERVIEW PREPARATION PLATFORM
echo ========================================================================
echo.
echo Starting comprehensive interview preparation application with:
echo   - AI-Powered Interview Sessions with Real-time Analysis
echo   - ATS Resume Analyzer with Professional Insights  
echo   - Career Learning Hub with Expert-led Courses
echo   - Quick Practice Mode for Daily Skill Building
echo   - Interview History and Analytics Dashboard
echo   - User Profile and Customizable Settings
echo   - Professional PDF Report Generation
echo.

REM Change to the application directory
cd /d "%~dp0"

REM Check if node_modules exists, if not install dependencies
if not exist "node_modules" (
    echo Installing dependencies for enhanced features...
    echo.
    
    REM Try to use bun first (since bun.lockb exists), then fallback to npm
    where bun >nul 2>nul
    if %errorlevel% equ 0 (
        echo Using Bun to install dependencies (faster performance)...
        bun install
    ) else (
        echo Bun not found, using npm to install dependencies...
        npm install
    )
    
    if %errorlevel% neq 0 (
        echo.
        echo Error: Failed to install dependencies!
        echo Please make sure you have Node.js and npm installed.
        echo You can also install Bun for faster performance: https://bun.sh
        echo.
        pause
        exit /b 1
    )
    echo Dependencies installed successfully!
    echo.
)

REM Check for required PDF generation dependencies
echo Checking PDF generation dependencies...
npm list jspdf html2canvas >nul 2>nul
if %errorlevel% neq 0 (
    echo Installing PDF generation libraries (jsPDF, html2canvas)...
    npm install jspdf html2canvas
    if %errorlevel% neq 0 (
        echo Warning: PDF generation dependencies may not be fully installed
        echo You can install them manually later with: npm install jspdf html2canvas
    ) else (
        echo PDF generation libraries installed successfully!
    )
    echo.
)

REM Start the development server
echo ========================================================================
echo STARTING DEVELOPMENT SERVER
echo ========================================================================
echo.
echo The application will open at: http://localhost:8081
echo All features are accessible from the main dashboard
echo Press Ctrl+C to stop the server when done
echo.
echo Available Features:
echo   /                - Main Interview Dashboard
echo   /resumes         - Resume Gallery (962+ templates)
echo   /ats             - ATS Resume Analyzer  
echo   /courses         - Career Learning Hub
echo   /quick-practice  - Quick Practice Mode
echo   /history         - Interview History and Analytics
echo   /profile         - User Profile and Settings
echo.

REM Try to use bun first, then fallback to npm
where bun >nul 2>nul
if %errorlevel% equ 0 (
    echo Using Bun to start the server (optimal performance)...
    bun run dev
) else (
    echo Using npm to start the server...
    npm run dev
)

if %errorlevel% neq 0 (
    echo.
    echo ========================================================================
    echo ERROR: Failed to start the development server!
    echo ========================================================================
    echo.
    echo Troubleshooting steps:
    echo 1. Make sure Node.js is installed: https://nodejs.org
    echo 2. Try running: npm install
    echo 3. Check if port 8081 is available
    echo 4. For faster performance, install Bun: https://bun.sh
    echo.
    echo If issues persist, check the terminal output above for specific errors.
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================================================
echo PRACTICE PULSE SERVER STOPPED
echo ========================================================================
echo.
echo Thank you for using Practice Pulse!
echo Your interview preparation journey continues...
echo.
echo Quick Stats Available:
echo   Interview History and Analytics
echo   Skills Progress Tracking  
echo   Professional PDF Reports
echo   Expert-led Learning Courses
echo.
pause
