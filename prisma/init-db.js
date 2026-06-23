const fs = require("node:fs");
const path = require("node:path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function migrationStatements() {
  const migrationsPath = path.join(__dirname, "migrations");
  return fs
    .readdirSync(migrationsPath)
    .sort()
    .flatMap((migrationName) => {
      const sqlPath = path.join(migrationsPath, migrationName, "migration.sql");
      return fs
        .readFileSync(sqlPath, "utf8")
        .split(";")
        .map((statement) => statement.trim())
        .filter(Boolean);
    });
}

async function documentColumns() {
  const columns = await prisma.$queryRawUnsafe('PRAGMA table_info("Document")');
  return new Set(columns.map((column) => column.name));
}

async function addDocumentUploadColumns() {
  const columns = await documentColumns();
  const statements = [
    ['fileName', 'ALTER TABLE "Document" ADD COLUMN "fileName" TEXT NOT NULL DEFAULT \'\''],
    ['mimeType', 'ALTER TABLE "Document" ADD COLUMN "mimeType" TEXT NOT NULL DEFAULT \'\''],
    ['fileSize', 'ALTER TABLE "Document" ADD COLUMN "fileSize" INTEGER NOT NULL DEFAULT 0'],
  ];

  for (const [columnName, statement] of statements) {
    if (!columns.has(columnName)) {
      await prisma.$executeRawUnsafe(statement);
    }
  }
}

async function main() {
  for (const statement of migrationStatements()) {
    if (statement.startsWith("ALTER TABLE")) continue;
    const createIfMissing = statement.replace(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "');
    await prisma.$executeRawUnsafe(createIfMissing);
  }
  await addDocumentUploadColumns();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
