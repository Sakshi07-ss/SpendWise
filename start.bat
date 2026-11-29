@echo off
title SpendWise - Smart Expense Tracker

set "PROJECT_DIR=%~dp0"
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Starting SpendWise...
echo.

cd /d "%PROJECT_DIR%"

call mvnw.cmd spring-boot:run

pause
