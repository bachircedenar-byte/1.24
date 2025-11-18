@echo off
echo ==========================================
echo    PWA APP - SERVIDOR CON NODE.JS
echo ==========================================
echo.
echo Esta version no requiere Python.
echo Necesita Node.js instalado.
echo.

REM Verificar si Node.js esta instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado.
    echo.
    echo Por favor instala Node.js desde:
    echo https://nodejs.org
    echo.
    echo Despues ejecuta este archivo nuevamente.
    pause
    exit /b 1
)

echo Iniciando servidor local para PWA App...
echo.
echo La aplicacion estara disponible en:
echo http://localhost:8081
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

npx http-server -p 8081

pause