@echo off
setlocal
set HF_HOME=%~dp0hf_cache
set HF_HUB_DISABLE_SYMLINKS_WARNING=1
set AGENT_HOST=127.0.0.1
set AGENT_PORT=8765
if not exist "%~dp0.venv\Scripts\python.exe" (
  echo No existe model\.venv. Ejecuta los pasos de instalacion del README.
  pause
  exit /b 1
)
"%~dp0.venv\Scripts\python.exe" "%~dp0serve_local.py"
pause
