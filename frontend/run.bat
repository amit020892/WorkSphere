@echo off
setlocal
REM Starts the WorkSphere Angular frontend from this folder or any working directory.
set "FRONTEND_DIR=%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js 22 or later is required. Install Node.js and reopen Command Prompt.
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm is not available on PATH.
  exit /b 1
)

for /f "tokens=1 delims=." %%V in ('node -p "process.versions.node.split('.')[0]"') do set "NODE_MAJOR=%%V"
if %NODE_MAJOR% LSS 22 (
  echo ERROR: WorkSphere requires Node.js 22 or later.
  exit /b 1
)

cd /d "%FRONTEND_DIR%"
if errorlevel 1 exit /b 1
if not exist "package.json" (
  echo ERROR: frontend package.json was not found.
  exit /b 1
)

if not exist "node_modules" (
  echo Installing locked frontend dependencies...
  if exist "package-lock.json" (call npm ci --no-audit --no-fund) else (call npm install --no-audit --no-fund)
  if errorlevel 1 (
    echo ERROR: Dependency installation failed.
    exit /b 1
  )
)

echo.
echo Starting WorkSphere at http://localhost:4200
echo Press Ctrl+C to stop.
echo.
call npm start -- --host 127.0.0.1
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" echo Angular development server exited with code %EXIT_CODE%.
exit /b %EXIT_CODE%
