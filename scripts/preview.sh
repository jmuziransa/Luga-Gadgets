#!/usr/bin/env bash
# Builds the shop, serves it, and opens a temporary public Cloudflare link.
# Server errors are saved to site.log. Stop with Ctrl+C.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Create .env with ADMIN_PASSWORD first (see .env.example)."; exit 1; }
npm install
npm run build
npm start > site.log 2>&1 &
trap 'kill $!' EXIT
npx --yes cloudflared@0.7 tunnel --url http://localhost:3000
