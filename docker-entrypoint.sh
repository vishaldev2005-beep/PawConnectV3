#!/bin/sh

echo "Starting PawConnect (dev mode)..."

# Run Prisma migrations + seed
cd /app/server
npx prisma migrate deploy 2>&1 || echo "Migrations skipped"
# npx ts-node-dev prisma/seed.ts 2>&1 || echo "Seed skipped"

# Start Express dev server (stays in /app/server)
echo "Starting backend on :5000"
cd /app/server && npx ts-node-dev --respawn --transpile-only src/index.ts &
BACKEND_PID=$!

# Start Next.js dev server (force port 3000, ignore PORT env)
echo "Starting frontend on :3000"
cd /app/client && PORT=3000 npx next dev -p 3000 &
FRONTEND_PID=$!

# Wait for both
wait $BACKEND_PID $FRONTEND_PID
