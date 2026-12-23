@echo off
setlocal

REM Starts the WorkSphere Angular frontend from the repository root or this folder.
set "FRONTEND_DIR=%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed or is not available on PATH.
    echo Install Node.js 24.15.0, then reopen Command Prompt.
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: npm is not installed or is not available on PATH.
    exit /b 1
)

cd /d "%FRONTEND_DIR%"
if errorlevel 1 (
    echo ERROR: Could not change to the frontend directory.
    exit /b 1
)

if not exist "package.json" (
    echo ERROR: frontend package.json was not found.
    exit /b 1
)

if not exist "node_modules" (
    echo Installing frontend dependencies...
    REM Install locally without changing package.json or package-lock.json.
    call npm install --no-save --package-lock=false
    if errorlevel 1 (
        echo ERROR: npm install failed.
        exit /b 1
    )
)

echo.
echo Starting WorkSphere frontend...
echo Application URL: http://localhost:4200
echo Press Ctrl+C to stop the development server.
echo.

call npm start -- --host 127.0.0.1
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
    echo.
    echo Angular development server exited with code %EXIT_CODE%.
)

exit /b %EXIT_CODE%
