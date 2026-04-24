@echo off
echo ============================================
echo    Starting ATS Analyzer Frontend
echo ============================================
echo.
echo Frontend will run on: http://localhost:8080 (or next available port)
echo.
echo Press CTRL+C to stop the server
echo.

cd "%~dp0"
npm run dev
