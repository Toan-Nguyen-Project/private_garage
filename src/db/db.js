// src/db/db.js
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
let dbFolder;
let dbPath;

function detectElectron() {
  try {
    const electron = require("electron");
    if (electron?.app) {
      app = electron.app;
      isElectron = true;
      isDev = !app.isPackaged;
    }
  } catch {}
}

function setDBPath() {
  if (isElectron && app) {
    dbFolder = isDev
      ? path.join(process.cwd(), "data")
      : path.join(process.resourcesPath, "data");
  } else {
    dbFolder = path.join(process.cwd(), "data");
  }
  if (!fs.existsSync(dbFolder)) fs.mkdirSync(dbFolder, { recursive: true });
  dbPath = path.join(dbFolder, "app.db");
}

function initDB() {
  if (db) return db;

  detectElectron();
  setDBPath();

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  db = drizzle(sqlite, { schema });

  if (isDev) {
    console.log("========== DB INFO ==========");
    console.log("MODE:", isElectron ? "ELECTRON" : "NODE");
    console.log("DEV:", isDev);
    console.log("DB PATH:", dbPath);
    console.log("EXISTS:", fs.existsSync(dbPath));
    if (fs.existsSync(dbPath)) {
      console.log("SIZE:", fs.statSync(dbPath).size);
    }
  }

  return db;
}

// ⚡ Default export
const defaultDB = initDB();
export default defaultDB;

// Optional: cũng export hàm getDB nếu muốn lazy
export { initDB as getDB };
