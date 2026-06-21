@echo off
cd /d "%~dp0backend"
if not exist node_modules (
  echo Installing dependencies...
  call npm install
)
if not exist .env (
  copy .env.example .env
  echo Created .env — please set your API keys.
)
echo Starting JamAI...
npm start
