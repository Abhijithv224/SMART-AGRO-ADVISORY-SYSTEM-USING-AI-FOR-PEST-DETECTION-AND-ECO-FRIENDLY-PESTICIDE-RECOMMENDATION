@echo off
echo 🛠️ Fixing Pesticide Recommendation Project...

set "DESKTOP_DIR=C:\Users\acer\Desktop\pesticide-recommendation-main\pesticide-recommendation-main"
set "DOWNLOADS_DIR=C:\Users\acer\Downloads\pesticide-recommendation-main\pesticide-recommendation-main"

echo 📦 Copying model files from Desktop to Downloads...
if exist "%DESKTOP_DIR%\model\best_model.keras" (
    copy /y "%DESKTOP_DIR%\model\best_model.keras" "%DOWNLOADS_DIR%\model\best_model.keras"
    echo ✅ Copied best_model.keras
) else (
    echo ❌ best_model.keras not found on Desktop
)

if exist "%DESKTOP_DIR%\model\class_indices.json" (
    copy /y "%DESKTOP_DIR%\model\class_indices.json" "%DOWNLOADS_DIR%\model\class_indices.json"
    echo ✅ Copied class_indices.json
) else (
    echo ❌ class_indices.json not found on Desktop
)

echo.
echo 🧹 Cleaning up any old backend processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do (
    echo 🔪 Killing process %%a on port 5000...
    taskkill /F /PID %%a 2>nul
)

echo.
echo 📦 Installing/Updating dependencies...
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Failed to install dependencies. Please check your internet connection and Python installation.
) else (
    echo ✅ Dependencies installed successfully.
)

echo.
echo 🛑 IMPORTANT: Please close any terminal windows running the OLD backend (Desktop version).
echo.
echo 🚀 To start the NEW project, run:
echo    cd "%DOWNLOADS_DIR%"
echo    .\start_dev.bat
echo.
pause
