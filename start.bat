@echo off
echo Starting AI Agent Application...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm install && npm start"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm install && npm start"

echo.
echo Both servers are starting up!
echo Backend will be available at: http://localhost:3000
echo Frontend will be available at: http://localhost:3001
echo.
echo Press any key to close this window...
pause >nul

