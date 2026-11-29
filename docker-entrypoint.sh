#!/bin/sh
set -e
# Create the schema and seed demo data on first start.
if [ ! -f /data/staydeal.db ]; then
  npx prisma db push --skip-generate
  npx tsx prisma/seed.ts
fi
exec "$@"
