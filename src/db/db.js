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
    // Sử dụng remote hoặc require tùy theo cách bạn setup,
    // nhưng tốt nhất là check qua process.versions
    const electron = require("electron");
    app = electron.app || electron.remote?.app;
    if (app) {
      isElectron = true;
      isDev = !app.isPackaged;
    }
  } catch (e) {
    isElectron = false;
  }
}

function setupDatabaseFile() {
  const sourcePath = path.join(process.resourcesPath, "app.db");
  const userDataPath = app.getPath("userData");
  const destPath = path.join(userDataPath, "app.db");

  if (isDev) {
    dbPath = path.join(process.cwd(), "data", "app.db");
  } else {
    try {
      if (fs.existsSync(sourcePath)) {
        const sourceStats = fs.statSync(sourcePath);
        const destExists = fs.existsSync(destPath);

        // LOGIC: Nếu chưa có file ở AppData HOẶC file ở Resources mới hơn (vừa build lại)
        if (!destExists || sourceStats.mtime > fs.statSync(destPath).mtime) {
          fs.copyFileSync(sourcePath, destPath);
          fs.chmodSync(destPath, 0o666); // Cấp full quyền Đọc/Ghi cho file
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

  // Khởi tạo Better-SQLite3
  const sqlite = new Database(dbPath, {
    verbose: isDev ? console.log : null,
  });

  // Tối ưu hóa hiệu năng
  sqlite.pragma("journal_mode = WAL");

  // Khởi tạo Drizzle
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
