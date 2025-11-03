@echo off
echo ========================================
echo AI-Gatha Christie - React Development
echo ========================================
echo.
echo WICHTIG: Stellen Sie sicher, dass der Flask-Server laeuft!
echo          (python app.py im Hauptverzeichnis)
echo.

cd /d "%~dp0"

REM Check if node_modules exists
if not exist "node_modules\" (
    echo Dependencies nicht gefunden. Installiere jetzt...
    echo Dies kann einige Minuten dauern...
    echo.
    npm install
    echo.
)

echo Starte React Development Server...
echo.
npm start
