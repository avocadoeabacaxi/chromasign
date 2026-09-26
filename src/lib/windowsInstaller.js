import { PUBLISHED_PLAYER_URL } from "@/lib/linuxInstaller";

export function buildWindowsInstaller(playerUrl = PUBLISHED_PLAYER_URL) {
  const script = String.raw`@echo off
title AvocaSign - Instalador do Player (Windows)
echo ==========================================
echo   AvocaSign - Instalador do Player
echo ==========================================
echo.
echo -- Analise do sistema --
ver
ping -n 1 8.8.8.8 >nul && (echo [OK] Internet conectada) || (echo [ATENCAO] Sem internet)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (echo [OK] Google Chrome encontrado) else (echo [INFO] Sera usado o Microsoft Edge)
if exist "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\AvocaSign.bat" echo [ATENCAO] AvocaSign ja instalado - sera atualizado
echo.
echo Programas que iniciam automaticamente:
dir /b "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup" 2>nul
echo.
set /p RESP=Deseja continuar com a instalacao? (s/n) 
if /i not "%RESP%"=="s" (echo Instalacao cancelada. & pause & exit /b)

set "DIR=%APPDATA%\AvocaSign"
if not exist "%DIR%" mkdir "%DIR%"
set "S=%DIR%\start.bat"

echo Criando inicializador...
> "%S%" echo @echo off
>> "%S%" echo timeout /t 10 /nobreak ^>nul
>> "%S%" echo set B="%%ProgramFiles(x86)%%\Microsoft\Edge\Application\msedge.exe"
>> "%S%" echo if exist "%%ProgramFiles%%\Google\Chrome\Application\chrome.exe" set B="%%ProgramFiles%%\Google\Chrome\Application\chrome.exe"
>> "%S%" echo :loop
>> "%S%" echo %%B%% --kiosk "PLAYER_URL" --edge-kiosk-type=fullscreen --no-first-run --autoplay-policy=no-user-gesture-required --disable-session-crashed-bubble --disable-features=Translate --lang=pt-BR --user-data-dir="%%APPDATA%%\AvocaSign\profile"
>> "%S%" echo timeout /t 5 /nobreak ^>nul
>> "%S%" echo goto loop

echo Configurando para abrir ao ligar...
> "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\AvocaSign.bat" echo start "" /min "%S%"

echo Desativando suspensao e desligamento da tela...
powercfg /change standby-timeout-ac 0
powercfg /change monitor-timeout-ac 0
powercfg /change hibernate-timeout-ac 0

echo.
echo ==========================================
echo  Instalacao concluida! Abrindo o player...
echo  Digite na TV o codigo que aparecer em Telas no AvocaSign.
echo  Para sair do modo tela cheia: Alt + F4
echo ==========================================
start "" /min "%S%"
pause
`;
  return script.replace("PLAYER_URL", playerUrl).split("\n").join("\r\n");
}