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
  if (isElectron && app) {
    if (isDev) {
      // Môi trường Dev: Dùng file trong thư mục data của dự án
      const devFolder = path.join(process.cwd(), "data");
      if (!fs.existsSync(devFolder))
        fs.mkdirSync(devFolder, { recursive: true });
      dbPath = path.join(devFolder, "app.db");
    } else {
      // Môi trường Production (Build .exe)
      // 1. Xác định nơi chứa file gốc (trong resources như hình bạn chụp)
      const sourcePath = path.join(process.resourcesPath, "app.db");

      // 2. Xác định nơi lưu file để chạy (trong AppData để có quyền Ghi)
      const userDataPath = app.getPath("userData");
      const destPath = path.join(userDataPath, "app.db");

      // 3. Nếu chưa có file ở AppData, tiến hành copy từ resources qua
      if (!fs.existsSync(destPath)) {
        try {
          if (fs.existsSync(sourcePath)) {
            fs.copyFileSync(sourcePath, destPath);
          } else {
            // Nếu resources cũng không có, Better-SQLite3 sẽ tự tạo file mới trống
            console.error("Source DB not found in resources!");
          }
        } catch (err) {
          console.error("Failed to copy DB to userData:", err);
        }
      }
      dbPath = destPath;
    }
  } else {
    // Môi trường Node thuần
    dbPath = path.join(process.cwd(), "data", "app.db");
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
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
