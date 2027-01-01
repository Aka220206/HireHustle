@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  py -3 -m venv .venv || python -m venv .venv || goto error
)
call .venv\Scripts\activate.bat
python -m pip install -r requirements.txt || goto error
python launch.py || goto error
exit /b
:error
echo Check that Python 3.12 is installed and that you have internet access for setup.
pause
