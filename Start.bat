@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Ta aplikacja potrzebuje Node.js.
  where winget >nul 2>nul
  if not errorlevel 1 (
    choice /M "Zainstalowac Node.js teraz przez winget"
    if errorlevel 2 exit /b 1
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    echo.
    echo Gotowe. Zamknij to okno i uruchom Start.bat jeszcze raz.
    pause
    exit /b 0
  )
  echo Pobierz Node.js LTS z https://nodejs.org i uruchom Start.bat ponownie.
  pause
  exit /b 1
)

set EXE=node_modules\electron\dist\electron.exe
if exist "%EXE%" goto run

echo Pierwsze uruchomienie: pobieram Electron (okolo 100 MB)...
if not exist "node_modules\electron\install.js" (
  call npm install electron@45 --save --include=dev --no-audit --no-fund
)
rem Pobranie samego programu Electron (gdy npm ma wylaczone skrypty instalacyjne)
if not exist "%EXE%" if exist "node_modules\electron\install.js" (
  node "node_modules\electron\install.js"
)
if not exist "%EXE%" (
  echo.
  echo Nie udalo sie pobrac Electrona. Zrob zdjecie tego okna i wyslij je Claude'owi.
  pause
  exit /b 1
)

:run
start "" "%EXE%" .
