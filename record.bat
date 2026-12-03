@echo off
cd /d "%~dp0"
set EXE=node_modules\electron\dist\electron.exe
if not exist "%EXE%" ( echo Najpierw uruchom Start.bat & pause & exit /b 1 )
echo ============================================================
echo  Nagrywanie demo LCC - Live Claude Corner
echo  1. Jesli kolko jest otwarte - zamknij je przyciskiem X.
echo  2. Po starcie: za 8 sekund ruszy nagrywanie (20 sekund).
echo  3. W tym czasie najedz mysza na kolko, wlacz/wylacz celownik,
echo     pokaz kadrowanie. Nie zmieniaj rogu ani rozmiaru.
echo  4. Nagrywany jest tylko obszar wokol kolka.
echo     Po nagraniu aplikacja zamknie sie sama.
echo ============================================================
pause
start "" "%EXE%" . --record
