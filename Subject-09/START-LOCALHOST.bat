@echo off
cd /d "%~dp0"
py -3 --version >nul 2>&1
if not errorlevel 1 (
    py -3 serve.py
    pause
    exit /b
)
python --version >nul 2>&1
if not errorlevel 1 (
    python serve.py
    pause
    exit /b
)
echo Python 3 is required. Install it from https://www.python.org/downloads/windows/
echo Select Add Python to PATH during installation, then run this launcher again.
pause
