@echo off
rem K-MOTOR proprio - clique duplo pra ligar no Windows
cd /d %~dp0
where node >nul 2>nul
if errorlevel 1 (
  echo Node nao encontrado. Instale em https://nodejs.org e clique de novo.
  pause
  exit /b 1
)
echo Ligando o K-MOTOR em http://localhost:4317
echo Abra o K-LONE: https://korvil-app.github.io/klone/
node servidor.mjs
pause
