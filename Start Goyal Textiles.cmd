@echo off
setlocal
pushd "%~dp0" || exit /b 1
title Goyal Textiles
set "BIND=0.0.0.0"

if "%~1"=="" goto setup
rem Older --lan shortcuts still work. Vite lists the current addresses automatically.
if /I "%~1"=="--lan" goto setup
if /I "%~1"=="--local" (
    set "BIND=127.0.0.1"
    goto setup
)
echo Usage: "%~nx0" [--local]
goto failed

:setup
where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo Install Node.js 22.12 or later, then reopen this launcher.
    goto failed
)
if not exist "node_modules\.goyal-package-lock.json" if exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ls --depth=0 >nul 2>&1
    if not errorlevel 1 copy /y "package-lock.json" "node_modules\.goyal-package-lock.json" >nul
)
fc /b "package-lock.json" "node_modules\.goyal-package-lock.json" >nul 2>&1
if errorlevel 1 (
    echo Installing website packages...
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 goto failed
    copy /y "package-lock.json" "node_modules\.goyal-package-lock.json" >nul
)

echo.
echo Desktop: http://127.0.0.1:8000/ will open automatically.
if "%BIND%"=="0.0.0.0" (
    echo Phone: connect to the same Wi-Fi and open the Network URL shown below.
    echo Other devices on this network can access the preview. Use a trusted network.
)
echo Keep this window open. Press Ctrl+C to stop the preview.
echo.
call npm.cmd run dev -- --host %BIND% --open http://127.0.0.1:8000/ --clearScreen false
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo.
echo The site could not start. Review the message above, then run the launcher again.
pause
popd
exit /b 1
