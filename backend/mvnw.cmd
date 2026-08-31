@echo off
:: Maven Wrapper for Windows
set MAVEN_OPTS=-Xmx512m
set MVN_CMD=mvn

:: Try to find Maven in common install locations
if exist "C:\apache-maven-3.9.9\bin\mvn.cmd" (
    set MVN_CMD=C:\apache-maven-3.9.9\bin\mvn.cmd
) else if exist "C:\Program Files\Maven\bin\mvn.cmd" (
    set MVN_CMD=C:\Program Files\Maven\bin\mvn.cmd
) else if exist "C:\maven\bin\mvn.cmd" (
    set MVN_CMD=C:\maven\bin\mvn.cmd
)

%MVN_CMD% %*
