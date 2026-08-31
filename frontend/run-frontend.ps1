# ============================================================
# run-frontend.ps1 — Installs npm packages and starts Next.js
# Usage: Right-click > Run with PowerShell  OR  .\run-frontend.ps1
# ============================================================

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " LUXY HOTEL - Starting Next.js Frontend  " -ForegroundColor Cyan
Write-Host " URL: http://localhost:3000              " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot

# Check Node is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found. Please install from https://nodejs.org" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Node.js found: $(node -v)" -ForegroundColor Green
Write-Host ""

# Install dependencies if node_modules doesn't exist
if (-not (Test-Path "$PSScriptRoot\node_modules")) {
    Write-Host "Installing npm packages..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: npm install failed." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host "Starting Next.js dev server..." -ForegroundColor Cyan
$env:NEXT_TELEMETRY_DISABLED = "1"
npm run dev
