@echo off
echo 🌱 Starting Plant Disease Classifier in development mode...
echo This will start both React frontend and Flask backend
echo React will be available at: http://localhost:3000
echo Flask API will be available at: http://localhost:5000
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found. Please run this from the project root directory.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing React dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

echo 🚀 Checking if port 5000 is already in use...
netstat -ano | findstr :5000 >nul
if not errorlevel 1 (
    echo ⚠️ Port 5000 is already in use. 
    echo 🧹 Attempting to free port 5000...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do (
        taskkill /F /PID %%a 2>nul
    )
)

echo 🚀 Starting Flask backend...
echo 🔍 Checking for Python...
python --version >nul 2>&1
if errorlevel 1 (
    python3 --version >nul 2>&1
    if errorlevel 1 (
        echo ❌ Python not found! Please install Python and add it to your PATH.
        pause
        exit /b 1
    ) else (
        set PY_CMD=python3
    )
) else (
    set PY_CMD=python
)

echo 🚀 Starting backend with %PY_CMD%...
start "Flask Backend" cmd /k "echo 🚀 Starting Flask Backend... \u0026 %PY_CMD% app.py || echo ❌ Backend failed to start. Press any key to close... \u0026 pause"

echo.
echo ⏳ Waiting for Flask to initialize...
timeout /t 5 /nobreak >nul

echo ⚛️ Starting React development server on http://localhost:3000
echo.
echo 📝 NOTE: If you see a 'Proxy Error' in the browser, wait 10 more seconds and try again.
echo       TensorFlow needs time to load the model.
echo.
npm start
