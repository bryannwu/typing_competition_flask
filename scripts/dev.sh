#!/usr/bin/env bash
set -euo pipefail

# Detect Python command
PYTHON_CMD=""
if command -v python3 &>/dev/null; then
  PYTHON_CMD="python3"
elif command -v python &>/dev/null; then
  # Check if python is actually Python 3
  if python -c "import sys; sys.exit(0 if sys.version_info[0] == 3 else 1)" 2>/dev/null; then
    PYTHON_CMD="python"
  fi
fi

if [ -z "$PYTHON_CMD" ]; then
  echo "Python 3 is required but not found. Please install Python 3." >&2
  exit 1
fi

echo "Using Python command: $PYTHON_CMD"

if [ ! -d "web/node_modules" ]; then
  echo "Missing web/node_modules. Run: cd web && npm install" >&2
  exit 1
fi

# Check if Flask is installed
if ! $PYTHON_CMD -c "import flask" 2>/dev/null; then
  PIP_CMD="${PYTHON_CMD/python/pip}"
  echo "Missing Flask. Run: $PIP_CMD install -r server/requirements.txt" >&2
  exit 1
fi

cleanup() {
  if [ -n "${API_PID:-}" ]; then
    kill "$API_PID" 2>/dev/null || true
  fi
  if [ -n "${VITE_PID:-}" ]; then
    kill "$VITE_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "Starting Flask server..."
$PYTHON_CMD server/app.py &
API_PID=$!

echo "Starting Vite dev server..."
npm --prefix web run dev &
VITE_PID=$!

wait
