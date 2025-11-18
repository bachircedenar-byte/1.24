@echo off
echo ==========================================
echo    PWA APP - SERVIDOR LOCAL AUTOMATICO
echo ==========================================
echo.

echo Iniciando servidor local para PWA App...
echo.
echo La aplicacion estara disponible en:
echo http://localhost:8081
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

python -m http.server 8081

pause