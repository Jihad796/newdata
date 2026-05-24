@echo off
REM ============================================================
REM  Lumen mock backend — one-click run on Windows
REM ============================================================
cd /d "%~dp0"

if not exist ".venv" (
  echo Creating virtual environment...
  python -m venv .venv
  call .venv\Scripts\activate.bat
  echo Installing dependencies...
  pip install -r requirements.txt
) else (
  call .venv\Scripts\activate.bat
)

echo.
echo Starting Lumen mock backend...
echo.
python main.py
pause
