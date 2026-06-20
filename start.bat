@echo off
color 0B
echo =================================================================
echo   _____  _      _     _       _____                     _ 
echo  ^|  __ \^| ^|    ^(_)   ^| ^|     / ____^|                   ^| ^|
echo  ^| ^|__) ^| ^|__   _ ___^| ^|__  ^| ^|  __ _   _  __ _ _ __ __^| ^|
echo  ^|  ___/^| '_ \ ^| / __^| '_ \ ^| ^| ^|_ ^| ^| ^| ^|/ _` ^| '__/ _` ^|
echo  ^| ^|    ^| ^| ^| ^|^| \__ \ ^| ^| ^|^| ^|__^| ^| ^|_^| ^| (_^| ^| ^| ^| (_^| ^|
echo  ^|_^|    ^|_^| ^|_^|_^|___/_^| ^|_^| \_____^|\__,_^|\__,_^|_^|  \__,_^|
echo.
echo                   AI-Powered Phishing Detection
echo          [v7.0 - Secure Authentication ^& Premium UI Upgrade]
echo =================================================================

echo.
echo [1/2] Starting the Python FastAPI Backend...
start cmd /k "cd backend && pip install -r requirements.txt && uvicorn main:app --reload"

echo [2/2] Starting the React Vite Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo Services are launching in new windows!
echo - The Backend API will be available at: http://localhost:8000
echo - The Frontend Dashboard will be available at: http://localhost:5173
echo.
echo Opening browser to dashboard...
timeout /t 3 /nobreak > NUL
start http://localhost:5173

echo.
echo Leave the new command prompt windows open while you work.
echo To stop the servers, just close the new command prompt windows.
echo.
pause
