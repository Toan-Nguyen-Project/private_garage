import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";
import "./relations.js";

let db = null;
let app = null;
let isElectron = false;
let isDev = true;
let dbPath;

function detectElectron() {
  try {
    const electron = require("electron");
    app = electron.app || electron.remote?.app;
    if (app) {
      isElectron = true;
      isDev = !app.isPackaged;
    }
  } catch (e) {
    isElectron = false;
    isDev = true;
  }
}

function setupDatabaseFile() {
  if (isDev || !app) {
    dbPath = path.join(process.cwd(), "data", "app.db");

    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    return;
  }

  const sourcePath = path.join(process.resourcesPath, "app.db");
  const userDataPath = app.getPath("userData");
  const destPath = path.join(userDataPath, "app.db");

  try {
    if (fs.existsSync(sourcePath)) {
      if (
        !fs.existsSync(destPath) ||
        fs.statSync(sourcePath).mtime > fs.statSync(destPath).mtime
      ) {
        fs.copyFileSync(sourcePath, destPath);
        fs.chmodSync(destPath, 0o666);
      }
    }
  } catch (err) {
    console.error("Lỗi cập nhật DB:", err);
  }
  dbPath = destPath;
}

function initDB() {
  if (db) return db;

  detectElectron();
  setupDatabaseFile();

  const sqlite = new Database(dbPath, {
    verbose: isDev ? console.log : null,
  });

  sqlite.pragma("journal_mode = WAL");

  db = drizzle(sqlite, { schema });

  if (isDev) {
    console.log("========== DB DEBUG ==========");
    console.log("DB PATH:", dbPath);
    console.log("FILE EXISTS:", fs.existsSync(dbPath));
  }

  return db;
}

const defaultDB = initDB();
export default defaultDB;
export { initDB as getDB };
