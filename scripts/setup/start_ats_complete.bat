@echo off
echo ============================================
echo    Starting Complete ATS Analyzer System
echo ============================================
echo.
echo This will start both:
echo   - Backend API (port 8000)
echo   - Frontend UI (port 8080)
echo.
echo Opening in separate windows...
echo.

cd "%~dp0"

REM Start backend in new window
start "ATS Backend Server" cmd /k "python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in new window
start "ATS Frontend Server" cmd /k "npm run dev"

echo.
echo ============================================
echo    Both servers starting...
echo ============================================
echo.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:8080
echo.
echo Check the opened windows for server status
echo Close this window when done
echo.
pause
