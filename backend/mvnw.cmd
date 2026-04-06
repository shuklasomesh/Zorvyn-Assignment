@REM ----------------------------------------------------------------------------
@REM Maven Wrapper startup script for Windows
@REM ----------------------------------------------------------------------------
@IF "%__MVNW_ARG0_NAME__%"=="" (SET "BASE_DIR=%~dp0") ELSE (SET "BASE_DIR=%__MVNW_ARG0_NAME__%")

@SET MAVEN_PROJECTBASEDIR=%BASE_DIR%
@IF NOT "%MAVEN_BASEDIR%"=="" SET MAVEN_PROJECTBASEDIR=%MAVEN_BASEDIR%

@SET WRAPPER_DIR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper
@SET WRAPPER_PROPERTIES=%WRAPPER_DIR%\maven-wrapper.properties

@FOR /F "usebackq tokens=1,2 delims==" %%a IN ("%WRAPPER_PROPERTIES%") DO (
    @IF "%%a"=="distributionUrl" SET DISTRIBUTION_URL=%%b
)

@SET MAVEN_USER_HOME=%USERPROFILE%\.m2\wrapper
@SET MAVEN_HOME=%MAVEN_USER_HOME%\apache-maven-3.9.9

@IF NOT EXIST "%MAVEN_HOME%\bin\mvn.cmd" (
    @echo Downloading Apache Maven 3.9.9...
    @powershell -Command "& { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $url = '%DISTRIBUTION_URL%'; $dest = '%MAVEN_USER_HOME%\maven.zip'; New-Item -Force -ItemType Directory '%MAVEN_USER_HOME%' | Out-Null; Invoke-WebRequest -Uri $url -OutFile $dest; Expand-Archive -Path $dest -DestinationPath '%MAVEN_USER_HOME%' -Force; Remove-Item $dest }"
)

@"%MAVEN_HOME%\bin\mvn.cmd" %*
