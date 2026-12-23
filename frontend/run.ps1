# Starts the WorkSphere Angular frontend from any working directory.
[CmdletBinding()]
param(
    [switch]$SkipInstall,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'

$frontendPath = Join-Path $PSScriptRoot 'frontend'
if (-not (Test-Path (Join-Path $frontendPath 'package.json'))) {
    throw "Could not find frontend/package.json. Run this script from the repository root."
}

foreach ($command in @('node', 'npm')) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
        throw "$command is not installed or is not available on PATH. Install Node.js 24.15.0 (which includes npm), then reopen PowerShell."
    }
}

$nodeVersion = (& node --version).Trim()
Write-Host "Using Node.js $nodeVersion" -ForegroundColor DarkGray

Push-Location $frontendPath
try {
    if (-not $SkipInstall -and -not (Test-Path 'node_modules')) {
        Write-Host 'Installing frontend dependencies...' -ForegroundColor Cyan
        # Install locally without changing package.json or package-lock.json.
        npm install --no-save --package-lock=false
        if ($LASTEXITCODE -ne 0) {
            throw "npm install failed with exit code $LASTEXITCODE."
        }
    }

    Write-Host 'Starting WorkSphere frontend...' -ForegroundColor Green
    Write-Host 'The application will be available at http://localhost:4200' -ForegroundColor Green
    Write-Host 'Press Ctrl+C to stop the development server.' -ForegroundColor DarkGray

    if ($NoBrowser) {
        npm start -- --host 127.0.0.1
    }
    else {
        npm start -- --host 127.0.0.1 --open
    }

    if ($LASTEXITCODE -ne 0) {
        throw "Angular development server exited with code $LASTEXITCODE."
    }
}
finally {
    Pop-Location
}
