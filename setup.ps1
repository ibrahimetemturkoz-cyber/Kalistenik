# Windows kurulum betiği (PowerShell):  .\setup.ps1
$ErrorActionPreference = "Stop"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host "Node.js kurulu değil: https://nodejs.org adresinden LTS sürümü kur."; exit 1 }
npm install
if (-not (Test-Path android)) { npx cap add android }
npx @capacitor/assets generate --android --iconBackgroundColor "#070807" --splashBackgroundColor "#070807"
npx cap sync android
Write-Host ""
Write-Host "Hazır. Android Studio ile açmak için:  npm run android"
Write-Host "Komut satırından debug APK için:  cd android; .\gradlew.bat assembleDebug"
