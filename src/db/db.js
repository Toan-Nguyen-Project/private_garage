import fs from "fs";
import path from "path";
import electron from "electron";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";
import * as schema from "./schema.js";
import "./relations.js";

const app = typeof electron === "object" && electron ? electron.app : null;
const isPackaged = Boolean(app && app.isPackaged);
const isDev = !isPackaged;

const MIGRATIONS_TABLE = "__drizzle_migrations";

const LEGACY_MIGRATION_COUNT = 2;

/** @type {ReturnType<typeof drizzle<typeof schema>> | null} */
let db = null;

function resolvePaths() {
  if (isPackaged) {
    return {
      dbPath: path.join(app.getPath("userData"), "app.db"),
      migrationsFolder: path.join(process.resourcesPath, "drizzle"),
    };
  }

  return {
    dbPath: path.join(process.cwd(), "data", "app.db"),
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  };
}

function tableExists(sqlite, name) {
  return Boolean(
    sqlite
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?")
      .get(name),
  );
}

function columnExists(sqlite, table, column) {
  return sqlite
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .some((col) => col.name === column);
}

function baselineLegacyDatabase(sqlite, migrations) {
  if (!tableExists(sqlite, "users") || tableExists(sqlite, MIGRATIONS_TABLE)) {
    return;
  }

  const appliedCount = columnExists(sqlite, "repair_orders", "sender_person")
    ? LEGACY_MIGRATION_COUNT
    : 1;

  sqlite.transaction(() => {
    sqlite.exec(
      `CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id SERIAL PRIMARY KEY,
        hash text NOT NULL,
        created_at numeric
      )`,
    );

    const insert = sqlite.prepare(
      `INSERT INTO ${MIGRATIONS_TABLE} ("hash", "created_at") VALUES (?, ?)`,
    );

    for (const migration of migrations.slice(0, appliedCount)) {
      insert.run(migration.hash, migration.folderMillis);
    }
  })();

  console.log(
    `Đã ghi nhận ${appliedCount} migration có sẵn trong file dữ liệu cũ.`,
  );
}

function hasPendingMigrations(sqlite, migrations) {
  if (migrations.length === 0) return false;
  if (!tableExists(sqlite, MIGRATIONS_TABLE)) return true;

  const last = sqlite
    .prepare(
      `SELECT created_at FROM ${MIGRATIONS_TABLE} ORDER BY created_at DESC LIMIT 1`,
    )
    .get();

  const newest = migrations[migrations.length - 1].folderMillis;
  return !last || Number(last.created_at) < newest;
}

function backupBeforeMigration(sqlite, dbPath) {
  sqlite.pragma("wal_checkpoint(TRUNCATE)");

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `${dbPath}.truoc-nang-cap-${stamp}.bak`;

  fs.copyFileSync(dbPath, backupPath);
  console.log("Đã sao lưu dữ liệu trước khi nâng cấp:", backupPath);
}

function runMigrations(sqlite, orm, { dbPath, migrationsFolder, isNewFile }) {
  const migrations = readMigrationFiles({ migrationsFolder });

  baselineLegacyDatabase(sqlite, migrations);

  if (!hasPendingMigrations(sqlite, migrations)) return;

  if (!isNewFile) backupBeforeMigration(sqlite, dbPath);

  migrate(orm, { migrationsFolder });
}

function initDB() {
  if (db) return db;

  const { dbPath, migrationsFolder } = resolvePaths();

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const isNewFile = !fs.existsSync(dbPath);

  const sqlite = new Database(dbPath, {
    verbose: isDev ? console.log : null,
  });

  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  const orm = drizzle(sqlite, { schema });

  try {
    runMigrations(sqlite, orm, { dbPath, migrationsFolder, isNewFile });
  } catch (err) {
    sqlite.close();
    throw new Error(
      `Không thể nâng cấp cơ sở dữ liệu (${dbPath}): ${err.message}`,
      { cause: err },
    );
  }

  if (isDev) {
    console.log("========== DB DEBUG ==========");
    console.log("DB PATH:", dbPath);
  }

  db = orm;
  return db;
}

const defaultDB = initDB();
export default defaultDB;
export { initDB as getDB, resolvePaths };
