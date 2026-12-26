@echo off
title Offhook - twarda blokada
color 0b
set "SKRYPT=%~dp0scripts\hard-lock.ps1"

:menu
cls
echo =======================================================
echo        OFFHOOK: TWARDA BLOKADA (opcjonalna)
echo =======================================================
echo.
echo Utrudnia wylaczenie wtyczki na stronie rozszerzen.
echo Zapisuje zasady przegladarek w systemie, wymaga administratora.
echo Zdjecie blokady trwa 24 godziny od zlozenia prosby.
echo.
echo   1. Podglad: co zostaloby zapisane (nic nie zmienia)
echo   2. Status
echo   3. Zaloz blokade
echo   4. Popros o zdjecie (od teraz 24 h)
echo   5. Wycofaj prosbe
echo   6. Zdejmij blokade (po 24 h)
echo   7. Wyjscie
echo.
choice /c 1234567 /n /m "Wybierz 1-7: "
set "AKCJA="
if errorlevel 1 set "AKCJA=Preview"
if errorlevel 2 set "AKCJA=Status"
if errorlevel 3 set "AKCJA=Lock"
if errorlevel 4 set "AKCJA=RequestUnlock"
if errorlevel 5 set "AKCJA=CancelRequest"
if errorlevel 6 set "AKCJA=Unlock"
if errorlevel 7 exit /b 0
if not defined AKCJA exit /b 0
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%SKRYPT%" -Action %AKCJA%
echo.
pause
goto menu
