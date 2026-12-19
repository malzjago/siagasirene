@echo off
title Minggir, Ada Sirene! - Server Lokal Next.js
echo ========================================================
echo   MINGGIR, ADA SIRENE! (Next.js) - Menjalankan Server...
echo ========================================================
echo.
echo JANGAN tutup jendela hitam ini selama website sedang dibuka.
echo Untuk mematikan, cukup tutup jendela ini (klik tanda X).
echo.
cd /d "%~dp0"
if not exist "node_modules" (
  echo Menginstal dependensi pertama kali...
  call npm install
)
start "" "http://localhost:3000"
call npm run dev
pause
