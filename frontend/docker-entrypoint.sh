#!/bin/sh
set -e

# Named volume can hide image node_modules on first boot — reinstall into it.
if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ]; then
  echo "Installing frontend deps..."
  bun install --frozen-lockfile
fi

exec bun run dev -- -H 0.0.0.0
