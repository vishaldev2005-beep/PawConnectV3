#!/bin/sh
set -e

echo "Starting PawConnect (dev mode)..."

# Run Prisma migrations + seed
cd /app/server
npx prisma migrate deploy 2>&1 || echo "Migrations skipped"
npx ts-node-dev prisma/seed.ts 2>&1 || echo "Seed skipped"

# Start Express dev server
echo "Starting backend on :5000"
npx ts-node-dev --respawn --transpile-only src/index.ts &

# Start Next.js dev server
cd /app/client
echo "Starting frontend on :3000"
npx next dev &

wait -n
exit $?
