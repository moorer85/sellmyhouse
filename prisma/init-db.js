const fs = require("node:fs");
const path = require("node:path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function migrationStatements() {
  const sqlPath = path.join(__dirname, "migrations", "20260623004000_init", "migration.sql");
  return fs
    .readFileSync(sqlPath, "utf8")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function main() {
  for (const statement of migrationStatements()) {
    const createIfMissing = statement.replace(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "');
    await prisma.$executeRawUnsafe(createIfMissing);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
