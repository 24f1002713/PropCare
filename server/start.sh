#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma migrate deploy

echo "Seeding demo data..."
npx tsx prisma/seed.ts || echo "Seed skipped (may already exist)"

echo "Starting server..."
node dist/index.js
