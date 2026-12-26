@echo off
@rem ----------------------------------------------------------------------------
@rem EmpTrack Maven Wrapper (Windows)
@rem Uses local Maven if installed; otherwise downloads Maven from maven-wrapper.properties
@rem ----------------------------------------------------------------------------
setlocal EnableExtensions

set "SCRIPT_DIR=%~dp0"
set "PROPS_FILE=%SCRIPT_DIR%.mvn\wrapper\maven-wrapper.properties"

where mvn >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    mvn -f "%SCRIPT_DIR%pom.xml" %*
    exit /b %ERRORLEVEL%
)

set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
set "MVN_VERSION=3.9.9"
set "MVN_DIST=%MAVEN_USER_HOME%\wrapper\dists\apache-maven-%MVN_VERSION%"
set "MVN_BIN=%MVN_DIST%\apache-maven-%MVN_VERSION%\bin\mvn.cmd"

if exist "%MVN_BIN%" (
    call "%MVN_BIN%" -f "%SCRIPT_DIR%pom.xml" %*
    exit /b %ERRORLEVEL%
)

echo Downloading Apache Maven %MVN_VERSION%...
powershell -NoProfile -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$url = (Get-Content '%PROPS_FILE%' | Where-Object { $_ -like 'distributionUrl=*' }) -replace '^distributionUrl=','';" ^
  "$zip = Join-Path $env:TEMP 'apache-maven-wrapper.zip';" ^
  "Invoke-WebRequest -Uri $url -OutFile $zip;" ^
  "New-Item -ItemType Directory -Force -Path '%MVN_DIST%' | Out-Null;" ^
  "Expand-Archive -Path $zip -DestinationPath '%MVN_DIST%' -Force;" ^
  "Remove-Item $zip -Force"

if exist "%MVN_BIN%" (
    call "%MVN_BIN%" -f "%SCRIPT_DIR%pom.xml" %*
    exit /b %ERRORLEVEL%
)

echo Failed to locate or download Maven. Please install Apache Maven or check your internet connection.
exit /b 1
