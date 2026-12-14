@echo off
title AI Public Complaint System

echo ==========================================
echo AI PUBLIC COMPLAINT SYSTEM
echo Starting all services...
echo ==========================================

echo.
echo [1/5] Starting Auth Service...
start "AUTH SERVICE - 8081" cmd /k "cd /d C:\Users\sachi\OneDrive\Desktop\AI-Public-Complaint-System\backend\auth-service && mvnw.cmd spring-boot:run"

timeout /t 5 /nobreak >nul

echo.
echo [2/5] Starting Complaint Service...
set "MAIL_USERNAME=aiproject1921@gmail.com"
set "MAIL_APP_PASSWORD=zdur iofa jfre haud"
start "COMPLAINT SERVICE - 8080" cmd /k "cd /d C:\Users\sachi\OneDrive\Desktop\AI-Public-Complaint-System\backend\complaint-service && mvnw.cmd spring-boot:run"

timeout /t 5 /nobreak >nul

echo.
echo [3/5] Starting AI Service...
start "AI SERVICE - 5000" cmd /k "cd /d C:\Users\sachi\OneDrive\Desktop\AI-Public-Complaint-System\ai\integration && call ..\severity-prediction\venv\Scripts\activate && python ai_api.py"

timeout /t 5 /nobreak >nul

echo.
echo [4/5] Starting Citizen Portal...
start "CITIZEN PORTAL - 5173" cmd /k "cd /d C:\Users\sachi\OneDrive\Desktop\AI-Public-Complaint-System\frontend\citizen-portal && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo [5/5] Starting Government Dashboard...
start "GOVERNMENT DASHBOARD" cmd /k "cd /d C:\Users\sachi\OneDrive\Desktop\AI-Public-Complaint-System\frontend\government-dashboard && npm run dev"

echo.
echo ==========================================
echo ALL SERVICES ARE STARTING
echo ==========================================
echo.
echo Auth Service       : http://localhost:8081
echo Complaint Service  : http://localhost:8080
echo AI Service         : http://localhost:5000
echo Citizen Portal     : http://localhost:5173
echo Government Portal  : http://localhost:5174
echo.
pause