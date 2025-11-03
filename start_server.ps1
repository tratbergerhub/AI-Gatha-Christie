# AI-Gatha Christie Web Server Launcher
Write-Host "Starting AI-Gatha Christie Web Server..." -ForegroundColor Green
Write-Host ""

# Change to script directory
Set-Location $PSScriptRoot

# Start the server
python app.py

# Keep window open if there's an error
Read-Host -Prompt "Press Enter to exit"
