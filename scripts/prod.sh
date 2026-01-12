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

# Check if Flask is installed
if ! $PYTHON_CMD -c "import flask" 2>/dev/null; then
  PIP_CMD="${PYTHON_CMD/python/pip}"
  echo "Missing Flask. Run: $PIP_CMD install -r server/requirements.txt" >&2
  exit 1
fi

# Check if waitress is installed (production WSGI server)
if ! $PYTHON_CMD -c "import waitress" 2>/dev/null; then
  PIP_CMD="${PYTHON_CMD/python/pip}"
  echo "Missing waitress (production WSGI server)." >&2
  echo "Run: $PIP_CMD install waitress" >&2
  exit 1
fi

# Check if web/node_modules exists
if [ ! -d "web/node_modules" ]; then
  echo "Installing frontend dependencies..."
  npm --prefix web install
fi

# Build frontend
echo "Building frontend for production..."
npm --prefix web run build

# Check if build succeeded
if [ ! -d "web/dist" ]; then
  echo "Frontend build failed. web/dist directory not found." >&2
  exit 1
fi

echo "Frontend build completed successfully."
echo ""
echo "Starting production server..."
echo "Server will be available at: http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo ""

# Start production server with waitress
PORT="${PORT:-5000}"
THREADS="${THREADS:-50}"
export PYTHONPATH="${PYTHONPATH:+$PYTHONPATH:}$(pwd)"

# Run with increased threads for better concurrency
# --threads: number of worker threads (default 4, we set to 50 for high concurrency)
# --channel-timeout: timeout for requests (default 120s)
# --connection-limit: max simultaneous connections (default 100)
$PYTHON_CMD -m waitress \
  --host=0.0.0.0 \
  --port=$PORT \
  --threads=$THREADS \
  --channel-timeout=300 \
  --connection-limit=200 \
  server.app:app
