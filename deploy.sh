#!/bin/bash
# Builds and puts the site live at https://lautlinge.mariozechner.at. Runs on slayer, in this checkout.
# Older asset folders stay two weeks, so a page that is open during a deploy keeps working.
set -euo pipefail
cd "$(dirname "$0")"
node build.mjs
mkdir -p dist/a
cp -r build/a/. dist/a/
find dist/a -mindepth 1 -maxdepth 1 -type d -mtime +14 ! -name "$(ls build/a)" -exec rm -r {} +
find build -maxdepth 1 -type f ! -name index.html -exec cp {} dist/ \;
cp build/index.html dist/index.html.new && mv dist/index.html.new dist/index.html
docker compose -p lautlinge -f infra/docker-compose.yml up -d
echo "live: https://lautlinge.mariozechner.at ($(ls build/a))"
