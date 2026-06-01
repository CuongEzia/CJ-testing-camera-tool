@echo off
title RTMPS Server Launcher
echo [*] Binh phu khoi dong RTMPS...

:: Kiem tra xem tien sinh da dung lenh bai Admin chua
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [-] THAT BAI: Tien sinh phai nhap chuot phai vao file nay va chon "Run as Administrator"!
    pause
    exit
)

echo.
echo [*] Buoc 1: Tam thoi lui quan WinNAT (Giai phong ai 1936)...
net stop winnat

echo.
echo [*] Buoc 2: Khoi dong tran phap Python...
:: Lenh start se mo mot cua so moi de chay Python doc lap
start "RTMPS 1936" python RTMPS.py

echo.
echo [*] Dang doi 3 giay de Python cam co thanh cong...
timeout /t 3 /nobreak >nul

echo.
echo [*] Buoc 3: Goi WinNAT tro lai phong thu cac vung khac...
net start winnat

echo.
echo [+] HOAN TAT! Tran phap da mo, ai 1936 da thuoc ve ngai.
pause