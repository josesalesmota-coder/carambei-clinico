@echo off
chcp 65001 >nul
title Instalar Carambei Clinico
echo.
echo  Criando o atalho do Carambei Clinico neste computador...
echo.
set "ARQ=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:ARQ); $i=$t.IndexOf('#PS'+'BEGIN'); Invoke-Expression $t.Substring($i)"
echo.
pause
exit /b
rem #PSBEGIN
# Cria o atalho "Carambei Clinico" (Area de Trabalho e Menu Iniciar).
# O atalho abre o site em uma janela propria, sem barra de enderecos, usando o
# Microsoft Edge ou o Google Chrome ja instalados. Nada e copiado alem do icone,
# e o conteudo sempre vem do site: quando o site muda, o atalho mostra a versao nova.
$ErrorActionPreference = 'Stop'
$url   = 'https://josesalesmota-coder.github.io/carambei-clinico/'
$nome  = 'Carambei Clinico'
$pasta = Join-Path $env:LOCALAPPDATA 'CarambeiClinico'
New-Item -ItemType Directory -Force -Path $pasta | Out-Null

# Icone do atalho (se nao baixar, usa o icone do navegador)
$ico = Join-Path $pasta 'carambei.ico'
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest -UseBasicParsing -Uri ($url + 'app-icons/carambei.ico') -OutFile $ico
} catch { $ico = $null }

# Navegador: Edge primeiro, depois Chrome
$candidatos = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$exe = $candidatos | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $exe) {
  Write-Host 'Nao encontrei o Microsoft Edge nem o Google Chrome neste computador.'
  exit 1
}

$ws = New-Object -ComObject WScript.Shell
$destinos = @(
  [Environment]::GetFolderPath('Desktop'),
  (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs')
)
foreach ($d in $destinos) {
  if (-not (Test-Path -LiteralPath $d)) { continue }
  $lnk = $ws.CreateShortcut((Join-Path $d ($nome + '.lnk')))
  $lnk.TargetPath = $exe
  $lnk.Arguments = '--app=' + $url
  $lnk.WorkingDirectory = Split-Path $exe
  $lnk.Description = 'Carambei Clinico - Pronto Atendimento Municipal'
  if ($ico -and (Test-Path -LiteralPath $ico)) { $lnk.IconLocation = $ico } else { $lnk.IconLocation = $exe + ',0' }
  $lnk.Save()
}
Write-Host 'Pronto! O atalho "Carambei Clinico" foi criado na Area de Trabalho e no Menu Iniciar.'
