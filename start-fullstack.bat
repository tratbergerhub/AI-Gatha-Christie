@echo off
echo ========================================
echo AI-Gatha Christie - Full Stack Startup
echo ========================================
echo.
echo Dieses Skript startet beide Server:
echo 1. Flask Backend (Port 5000)
echo 2. React Frontend (Port 3000)
echo.

REM Check if node_modules exists
if not exist "%~dp0react-app\node_modules\" (
    echo.
    echo ========================================
    echo ERSTMALIGE EINRICHTUNG
    echo ========================================
    echo Dependencies werden installiert...
    echo Dies kann 3-5 Minuten dauern.
    echo.
    cd /d "%~dp0react-app"
    call npm install
    echo.
    echo Installation abgeschlossen!
    echo.
    cd /d "%~dp0"
)

echo Druecken Sie eine beliebige Taste um die Server zu starten...
pause >nul

REM Start Flask Backend in new window
start "Flask Backend" cmd /k "cd /d %~dp0 && python app.py"

REM Wait a moment for Flask to start
timeout /t 3 /nobreak >nul

REM Start React Frontend in new window
start "React Frontend" cmd /k "cd /d %~dp0\react-app && npm start"

echo.
echo Beide Server wurden gestartet!
echo Flask Backend: http://localhost:5000
echo React Frontend: http://localhost:3000
echo.
echo Die Browser sollte sich automatisch oeffnen.
echo.
pause