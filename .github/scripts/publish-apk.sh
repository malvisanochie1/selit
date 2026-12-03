#!/usr/bin/env bash
# Copies a finished APK to the "android" release, so the website's download
# link always serves the newest build and never expires.
set -euo pipefail

url="$1"
curl -fsSL "$url" -o selit.apk
if ! gh release view android >/dev/null 2>&1; then
  gh release create android --title "Selit for Android" \
    --notes "The latest Selit app for Android. Download selit.apk and open it on your phone to install."
fi
gh release upload android selit.apk --clobber
echo "Published: https://github.com/$GITHUB_REPOSITORY/releases/download/android/selit.apk"
