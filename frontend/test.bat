@echo off
setlocal
REM Runs architecture checks, unit tests, production build and Playwright E2E tests.
set "SCRIPT_DIR=%~dp0"
where powershell >nul 2>nul
if errorlevel 1 (
  echo ERROR: Windows PowerShell is required.
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%test.ps1" %*
exit /b %ERRORLEVEL%
