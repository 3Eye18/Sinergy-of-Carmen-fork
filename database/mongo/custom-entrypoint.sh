#!/bin/bash
set -e

# MongoDB entrypoint script that:
# 1. Starts MongoDB with custom port
# 2. Waits for MongoDB to be ready  

# Get port from environment (required)
MONGO_PORT=${MONGO_PORT}

echo "🚀 Starting MongoDB on port ${MONGO_PORT}..."

# Start MongoDB in background
mongod --bind_ip_all --port ${MONGO_PORT} --dbpath /data/db --quiet &
MONGO_PID=$!

# Function to cleanup on exit
cleanup() {
    echo "🛑 Shutting down MongoDB..."
    kill ${MONGO_PID} 2>/dev/null || true
    wait ${MONGO_PID} 2>/dev/null || true
}
trap cleanup SIGTERM SIGINT

# Wait for MongoDB to be ready
echo "⏳ Waiting for MongoDB to be ready..."
MAX_RETRIES=30
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if mongosh --port ${MONGO_PORT} --eval "db.adminCommand('ping')" --quiet > /dev/null 2>&1; then
        echo "✅ MongoDB is ready!"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
        echo "❌ ERROR: MongoDB failed to start after ${MAX_RETRIES} attempts" >&2
        exit 1
    fi
    sleep 1
done

# Check if database is empty (first run) - check actual databases, not just files
DB_COUNT=$(mongosh --port ${MONGO_PORT} --quiet --eval "db.getMongo().getDBNames().filter(db => db !== 'admin' && db !== 'local' && db !== 'config').length" 2>/dev/null || echo "0")

if [ "$DB_COUNT" = "0" ]; then
    # No user databases exist, run init scripts
    echo "📦 No user databases found, running init scripts from /docker-entrypoint-initdb.d/..."
    for f in /docker-entrypoint-initdb.d/*; do
        [ -f "$f" ] || continue
        case "$f" in
            *.sh)
                if [ -x "$f" ]; then
                    echo "   Running $f"
                    "$f"
                fi
                ;;
            *.js)
                echo "   Running $f"
                mongosh --port ${MONGO_PORT} "$f"
                ;;
        esac
    done
    echo "✅ Init scripts completed"
else
    echo "ℹ️  User databases already exist (${DB_COUNT} databases), skipping init scripts"
fi

# Keep MongoDB running in foreground
echo "✅ MongoDB is running. Waiting for connections..."
wait ${MONGO_PID}

