@echo off
setlocal
set "WORKSHOP_ROOT=%~dp0.."
if exist "%WORKSHOP_ROOT%\tools\node\node.exe" (
  set "PATH=%WORKSHOP_ROOT%\tools\node;%PATH%"
  "%WORKSHOP_ROOT%\tools\node\node.exe" "%~dp0workshop.mjs" %*
) else (
  node "%~dp0workshop.mjs" %*
)
exit /b %ERRORLEVEL%
