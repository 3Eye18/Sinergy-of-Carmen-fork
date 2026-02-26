#!/bin/bash
set -e

# If target volume is empty, copy pre-built dependencies from image
if [ ! -d "/usr/src/app/target/debug" ] || [ -z "$(ls -A /usr/src/app/target/debug 2>/dev/null)" ]; then
    echo "Initializing target directory from pre-built dependencies..."
    if [ -d "/app/target/debug" ]; then
        mkdir -p /usr/src/app/target
        cp -r /app/target/debug /usr/src/app/target/ 2>/dev/null || true
        cp -r /app/target/.fingerprint /usr/src/app/target/ 2>/dev/null || true
        cp -r /app/target/deps /usr/src/app/target/ 2>/dev/null || true
        cp -r /app/target/build /usr/src/app/target/ 2>/dev/null || true
        echo "Target directory initialized"
    fi
fi

# Execute the original command
exec "$@"
