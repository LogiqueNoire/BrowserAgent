@echo off
cd /d "%~dp0"
set HF_HOME=%~dp0model\hf_cache
set HF_HUB_DISABLE_SYMLINKS_WARNING=1
if not exist "model\.venv\Scripts\activate.bat" (
  echo No se encontro model\.venv. Crea el entorno con: py -m venv model\.venv
  pause
  exit /b 1
)
call "model\.venv\Scripts\activate.bat"
python "model\train_timestamped.py"
pause
