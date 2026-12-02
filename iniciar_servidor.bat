@echo off
title ECOPIURA - Servidor Seguro y Plataforma Geoespacial
chcp 65001 >nul

echo =================================================================
echo             PLATAFORMA GEOESPACIAL ECOPIURA (PIURA)
echo    Servidor Propio con Autenticacion, Roles y CSP Estricta
echo =================================================================
echo.

cd /d "%~dp0"

:: Compilar frontend para produccion con Vite
echo [1/2] Verificando compilacion de frontend con Vite...
call npm run build
if %errorlevel% neq 0 (
    echo [ADVERTENCIA] Vite reporto advertencia, iniciando servidor con archivos base...
)

echo.
echo [2/2] Iniciando Servidor Seguro Node.js en http://localhost:3000 ...
echo [INFO] Content Security Policy (CSP): Estricta (script-src 'self')
echo [INFO] Roles configurados: ADMIN, FISCALIZADOR, CIUDADANO
echo [INFO] Cabeceras de seguridad activadas: nosniff, DENY, HSTS, SameSite=Strict
echo.

:: Abrir navegador en el puerto 3000
start "" "http://localhost:3000"

:: Ejecutar servidor seguro
call node server/index.js

pause
