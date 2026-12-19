@echo off
echo ===================================================
echo   Starting Vervu Dev Server + Ngrok HTTPS Tunnel
echo ===================================================
echo.
echo 1. Launching Vite dev server (port 3000)...
start "Vervu Vite Server" cmd /k "npm run dev"
echo.
echo Waiting for server to initialize...
timeout /t 3 /nobreak >nul
echo.
echo 2. Launching Ngrok HTTPS tunnel...
echo Share the "Forwarding" https://... URL with your other laptop!
echo.
npm run tunnel
