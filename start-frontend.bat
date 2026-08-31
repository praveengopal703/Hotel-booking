@echo off
cd frontend
setlocal
set NEXT_TELEMETRY_DISABLED=1
npm install
npm run dev
