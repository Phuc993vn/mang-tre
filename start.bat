@echo off
chcp 65001 >nul
cd /d %~dp0
title Mang Tre - Truyen Co Tich Thieu Nhi
echo Dang khoi dong Mang Tre...
start "" http://localhost:8147
node server.mjs
pause
