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
  const userDataPath = app.getPath("userData");
  const destPath = path.join(userDataPath, "app.db");

  if (isDev || !app) {
    dbPath = path.join(process.cwd(), "data", "app.db");
    const dataDir = path.dirname(dbPath);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  } else {
    const sourcePath = path.join(process.resourcesPath, "app.db");

    try {
      if (fs.existsSync(sourcePath)) {
        const sourceStats = fs.statSync(sourcePath);
        let shouldCopy = !fs.existsSync(destPath);

        if (!shouldCopy) {
          const destStats = fs.statSync(destPath);
          shouldCopy =
            sourceStats.mtime > destStats.mtime ||
            sourceStats.size > destStats.size;
        }

        if (shouldCopy) {
          console.log("Đang đồng bộ Database từ resources sang AppData...");

          if (fs.existsSync(`${destPath}-wal`))
            fs.unlinkSync(`${destPath}-wal`);
          if (fs.existsSync(`${destPath}-shm`))
            fs.unlinkSync(`${destPath}-shm`);

          fs.copyFileSync(sourcePath, destPath);
          fs.chmodSync(destPath, 0o666);
        }
      }
    } catch (err) {
      console.error("Lỗi cập nhật DB:", err);
    }
    dbPath = destPath;
  }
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
