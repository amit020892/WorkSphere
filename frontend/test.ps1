# Runs the same frontend quality gates locally as GitHub Actions.
[CmdletBinding()]
param([switch]$SkipInstall, [switch]$SkipBrowserInstall)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    foreach ($command in @('node', 'npm')) {
        if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
            throw "$command is not installed or is not available on PATH."
        }
    }
    $nodeVersion = (& node --version).Trim()
    $nodeMajor = [int]($nodeVersion -replace '^v?(\d+)\..*$', '$1')
    if ($nodeMajor -lt 22) { throw "Node.js 22 or later is required. Detected $nodeVersion." }

    if (-not $SkipInstall) {
        Write-Host '[1/6] Installing locked dependencies...' -ForegroundColor Cyan
        if (Test-Path 'package-lock.json') { npm ci --no-audit --no-fund }
        else { npm install --no-audit --no-fund }
        if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed ($LASTEXITCODE)." }
    }

    if (-not $SkipBrowserInstall) {
        Write-Host '[2/6] Ensuring Playwright Chromium is installed...' -ForegroundColor Cyan
        npx playwright install chromium
        if ($LASTEXITCODE -ne 0) { throw "Playwright browser installation failed ($LASTEXITCODE)." }
    }

    $checks = @(
        @{ Name = 'Architecture boundaries'; Command = 'npm'; Args = @('run', 'check:architecture') },
        @{ Name = 'Unit tests with coverage'; Command = 'npm'; Args = @('run', 'test:coverage') },
        @{ Name = 'Production build'; Command = 'npm'; Args = @('run', 'build') },
        @{ Name = 'Browser end-to-end tests'; Command = 'npm'; Args = @('run', 'test:e2e') }
    )
    $index = 3
    foreach ($check in $checks) {
        Write-Host "[$index/6] $($check.Name)..." -ForegroundColor Cyan
        $arguments = $check.Args
        & $check.Command @arguments
        if ($LASTEXITCODE -ne 0) { throw "$($check.Name) failed (exit code $LASTEXITCODE)." }
        $index++
    }
    Write-Host 'All WorkSphere frontend quality checks passed.' -ForegroundColor Green
}
finally { Pop-Location }
