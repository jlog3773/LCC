@echo off
title Live Claude Corner - setup
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Live Claude Corner needs Node.js.
  where winget >nul 2>nul
  if not errorlevel 1 (
    choice /M "Install Node.js now with winget"
    if errorlevel 2 exit /b 1
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    echo.
    echo Done. Close this window and run Start.bat again.
    pause
    exit /b 0
  )
  echo Download Node.js LTS from https://nodejs.org and run Start.bat again.
  pause
  exit /b 1
)

set EXE=node_modules\electron\dist\electron.exe
if exist "%EXE%" goto shortcut

echo First run: downloading Electron (about 100 MB)...
if not exist "node_modules\electron\install.js" (
  call npm install --no-audit --no-fund
)
rem Download the Electron binary itself (in case npm has install scripts disabled)
if not exist "%EXE%" if exist "node_modules\electron\install.js" (
  node "node_modules\electron\install.js"
)
if not exist "%EXE%" (
  echo.
  echo Could not download Electron. Take a screenshot of this window and open an issue on GitHub.
  pause
  exit /b 1
)

:shortcut
if not exist ".shortcut-created" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "tools\make-shortcut.ps1" && echo done> ".shortcut-created"
  echo From now on just use the "Live Claude Corner" icon on your Desktop.
  timeout /t 3 >nul
)

start "" "%EXE%" "%~dp0."
