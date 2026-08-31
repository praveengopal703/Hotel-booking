# ============================================================
# run-backend.ps1 — Auto-downloads Maven and starts Spring Boot
# Usage: Right-click > Run with PowerShell  OR  .\run-backend.ps1
# ============================================================

$MavenVersion = "3.9.9"
$MavenDir     = "$PSScriptRoot\.maven\apache-maven-$MavenVersion"
$MavenZipUrl  = "https://dlcdn.apache.org/maven/maven-3/$MavenVersion/binaries/apache-maven-$MavenVersion-bin.zip"
$MavenZipPath = "$PSScriptRoot\.maven\maven.zip"

# ---- Download Maven if not already present ----
if (-not (Test-Path "$MavenDir\bin\mvn.cmd")) {
    Write-Host "Maven not found locally. Downloading Apache Maven $MavenVersion..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Path "$PSScriptRoot\.maven" -Force | Out-Null

    try {
        Invoke-WebRequest -Uri $MavenZipUrl -OutFile $MavenZipPath -UseBasicParsing
        Write-Host "Extracting Maven..." -ForegroundColor Cyan
        Expand-Archive -Path $MavenZipPath -DestinationPath "$PSScriptRoot\.maven" -Force
        Remove-Item $MavenZipPath -Force
        Write-Host "Maven $MavenVersion ready!" -ForegroundColor Green
    } catch {
        Write-Host "ERROR: Could not download Maven. Check your internet connection." -ForegroundColor Red
        Write-Host "Alternatively, install Maven manually from: https://maven.apache.org/download.cgi" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "Maven $MavenVersion found locally." -ForegroundColor Green
}

# ---- Set Maven in PATH for this session ----
$env:Path = "$MavenDir\bin;$env:Path"
$env:JAVA_HOME = (Get-Command java).Path | Split-Path | Split-Path

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " LUXY HOTEL - Starting Spring Boot Backend" -ForegroundColor Cyan
Write-Host " URL: http://localhost:8080              " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ---- Run Spring Boot ----
Set-Location $PSScriptRoot
& "$MavenDir\bin\mvn.cmd" spring-boot:run
