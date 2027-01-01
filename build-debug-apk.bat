@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo   Building LMS Debug APK...
echo ========================================
call npm run build:apk
if errorlevel 1 (
  echo.
  echo [ERROR] Debug APK build failed.
  pause
  exit /b 1
)

echo.
echo ========================================
echo   Build Complete!
echo   APK: %~dp0lms-debug.apk
echo ========================================
pause
