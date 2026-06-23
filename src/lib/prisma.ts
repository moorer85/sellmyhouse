import { PrismaClient } from "@prisma/client";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaDatabasePrepared?: boolean;
};

function prepareVercelSqliteDatabase() {
  if (!process.env.VERCEL || globalForPrisma.prismaDatabasePrepared) return;

  const sourceDatabase = path.join(process.cwd(), "prisma", "dev.db");
  const runtimeDirectory = path.join(tmpdir(), "sellmyhouse-app");
  const runtimeDatabase = path.join(runtimeDirectory, "dev.db");

  if (!existsSync(runtimeDatabase)) {
    mkdirSync(runtimeDirectory, { recursive: true });
    copyFileSync(sourceDatabase, runtimeDatabase);
  }

  process.env.DATABASE_URL = `file:${runtimeDatabase}`;
  globalForPrisma.prismaDatabasePrepared = true;
}

export function getPrisma() {
  prepareVercelSqliteDatabase();

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }

  return globalForPrisma.prisma;
}
