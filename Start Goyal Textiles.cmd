@echo off
setlocal
pushd "%~dp0" || exit /b 1
title Goyal Textiles
set "BIND=127.0.0.1"

if "%~1"=="" goto setup
if /I "%~1"=="--lan" if not "%~2"=="" (
    set "BIND=0.0.0.0"
    goto setup
)
echo Usage: "%~nx0" [--lan YOUR_WIFI_IPV4]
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

if "%BIND%"=="0.0.0.0" echo On another device on your Wi-Fi, open http://%~2:8000/
echo Keep this window open while previewing the site.
call npm.cmd run dev -- --host %BIND% --open
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo.
echo The site could not start. Review the message above, then run the launcher again.
pause
popd
exit /b 1
