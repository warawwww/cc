@echo off
setlocal
set "StationChrome=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%StationChrome%" set "StationChrome=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%StationChrome%" set "StationChrome=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%StationChrome%" (
  echo Google Chrome is required to run this Vulkan edition.
  pause
  exit /b 1
)
if not exist "%~dp0station.html" (
  echo Cannot find station.html beside this launcher.
  pause
  exit /b 1
)
set "StationFile=%~dp0station.html"
for /f "usebackq delims=" %%U in (`powershell -NoProfile -Command "([Uri](Get-Item -LiteralPath $env:StationFile).FullName).AbsoluteUri"`) do set "StationURL=%%U"
rem A separate profile keeps Chrome from reusing a running process with the old compositor flags.
start "" "%StationChrome%" --use-angle=vulkan --enable-features=Vulkan --disable-gpu-compositing --user-data-dir="%LOCALAPPDATA%\PixelCore\ViaductVulkanPresent" --app="%StationURL%"

