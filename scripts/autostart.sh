#!/usr/bin/env bash
# Start the Luga Gadgets dev server in the background if it isn't running yet.
# Safe to call repeatedly (for example from a shell startup hook).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-3000}"
DATA="${DATA_DIR:-.pgdata}"
LOG="$DATA/dev-server.log"
LOCK="$DATA/dev-server.lock"
mkdir -p "$DATA"

is_up() {
  curl -fsS -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/" 2>/dev/null
}

if is_up; then
  exit 0
fi

# Prevent two shells opening at once from starting duplicate servers.
exec 9>"$LOCK"
if command -v flock >/dev/null 2>&1; then
  flock -n 9 || exit 0
fi

if is_up; then
  exit 0
fi

if command -v setsid >/dev/null 2>&1; then
  setsid nohup npm run dev -- --port "$PORT" >>"$LOG" 2>&1 </dev/null &
else
  nohup npm run dev -- --port "$PORT" >>"$LOG" 2>&1 </dev/null &
fi
echo $! >"$DATA/dev-server.pid"
