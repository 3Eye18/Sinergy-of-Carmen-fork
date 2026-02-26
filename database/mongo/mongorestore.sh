#!/bin/sh
# MongoDB restore script
# This script runs automatically when MongoDB is first initialized

# Environment variables are required (set by Docker)
MONGO_HOST=${MONGO_HOST}
MONGO_PORT=${MONGO_PORT}
MONGO_DATABASE=${MONGO_DATABASE}
    
sleep 2

echo "📦 Restoring MongoDB database..."
mongorestore \
    --uri="mongodb://${MONGO_HOST}:${MONGO_PORT}/" \
    --archive=/db-dump/limbus_company.archive.gz \
    --gzip \
    --nsInclude="${MONGO_DATABASE}.*" \
    --drop
