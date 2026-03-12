#!/bin/bash
set -e

echo "==> Installing dependencies..."
pnpm install --frozen-lockfile

echo "==> Building shared libraries..."
pnpm run typecheck:libs

echo "==> Building frontend (BlueSoxial)..."
BASE_PATH=/rede-conecta/ pnpm --filter @workspace/rede-conecta run build

echo "==> Building API server..."
pnpm --filter @workspace/api-server run build

echo "==> Build complete!"
