# Starts the WorkSphere Angular frontend from any working directory.
[CmdletBinding()]
param(
    [switch]$SkipInstall,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$frontendPath = $PSScriptRoot

foreach ($command in @('node', 'npm')) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
        throw "$command is not installed or is not available on PATH. Install Node.js 24.x, then reopen PowerShell."
    }
}

$nodeVersion = (& node --version).Trim()
$nodeMajor = [int]($nodeVersion -replace '^v?(\d+)\..*$', '$1')
if ($nodeMajor -lt 22) {
    throw "WorkSphere requires Node.js 22 or later. Detected $nodeVersion."
}
Write-Host "Using Node.js $nodeVersion" -ForegroundColor DarkGray

Push-Location $frontendPath
try {
    if (-not $SkipInstall -and -not (Test-Path 'node_modules')) {
        Write-Host 'Installing locked frontend dependencies...' -ForegroundColor Cyan
        if (Test-Path 'package-lock.json') { npm ci --no-audit --no-fund }
        else { npm install --no-audit --no-fund }
        if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed (exit code $LASTEXITCODE)." }
    }

    Write-Host 'Starting WorkSphere frontend...' -ForegroundColor Green
    Write-Host 'URL: http://localhost:4200' -ForegroundColor Green
    Write-Host 'Press Ctrl+C to stop the development server.' -ForegroundColor DarkGray
    if ($NoBrowser) { npm start -- --host 127.0.0.1 }
    else { npm start -- --host 127.0.0.1 --open }
    if ($LASTEXITCODE -ne 0) { throw "Angular development server exited with code $LASTEXITCODE." }
}
finally { Pop-Location }
