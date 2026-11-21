#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$DIR"

mkdir -p "$DIR/state"

echo "[AGY Studio] Starting local ACP server on http://${ACP_HOST:-127.0.0.1}:${ACP_PORT:-8765}/"
echo "[AGY Studio] Press Ctrl+C to stop."
exec python3 "$DIR/server.py" "$@"
