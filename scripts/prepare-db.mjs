#!/usr/bin/env node
// Switches the Prisma datasource provider based on DATABASE_URL so the same
// codebase runs on SQLite locally and on PostgreSQL in production (Vercel).
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const schemaPath = resolve(process.cwd(), "prisma/schema.prisma");
const url = process.env.DATABASE_URL ?? "";
const target = /^postgres(ql)?:\/\//.test(url) ? "postgresql" : "sqlite";

const schema = readFileSync(schemaPath, "utf8");
const next = schema.replace(
  /(datasource db \{\s*provider\s*=\s*)"(sqlite|postgresql)"/,
  `$1"${target}"`,
);

if (next !== schema) {
  writeFileSync(schemaPath, next);
  console.info(`[prepare-db] datasource provider set to "${target}"`);
} else {
  console.info(`[prepare-db] datasource provider already "${target}"`);
}
