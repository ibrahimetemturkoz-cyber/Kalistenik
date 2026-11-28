#!/usr/bin/env bash
# Mac / Linux kurulum betiği:  bash setup.sh
set -e
command -v node >/dev/null || { echo "Node.js kurulu değil: https://nodejs.org adresinden LTS sürümü kur."; exit 1; }
npm install
[ -d android ] || npx cap add android
npx @capacitor/assets generate --android --iconBackgroundColor "#070807" --splashBackgroundColor "#070807"
npx cap sync android
echo ""
echo "Hazır. Android Studio ile açmak için:  npm run android"
echo "Komut satırından debug APK için:  cd android && ./gradlew assembleDebug"
