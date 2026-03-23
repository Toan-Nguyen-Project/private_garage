// src/db/db.js
import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema.js";
import "./relations.js";

/* =========================
   DETECT ELECTRON SAFE
========================= */

let app = null;
let isElectron = false;

try {
  const electron = await import("electron");

  if (electron?.app) {
    app = electron.app;
    isElectron = true;
  }
} catch {
  // chạy bằng node (seed) → bỏ qua
}

/* =========================
   ENV
========================= */

const isDev = isElectron && app ? !app.isPackaged : true;

/* =========================
   DB PATH
========================= */

let dbFolder;

if (isElectron && app) {
  // chạy trong electron
  dbFolder = isDev
    ? path.join(process.cwd(), "data") // dev
    : process.resourcesPath; // build exe
} else {
  // chạy bằng node (seed, test)
  dbFolder = path.join(process.cwd(), "data");
}

// tạo folder nếu chưa có
if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

// đường dẫn DB
const dbPath = path.join(dbFolder, "app.db");

/* =========================
   DEBUG
========================= */

console.log("========== DB INFO ==========");
console.log("MODE:", isElectron ? "ELECTRON" : "NODE");
console.log("DEV:", isDev);
console.log("DB PATH:", dbPath);
console.log("EXISTS:", fs.existsSync(dbPath));

if (fs.existsSync(dbPath)) {
  console.log("SIZE:", fs.statSync(dbPath).size);
}

/* =========================
   INIT DB
========================= */

const sqlite = new Database(dbPath);

// ⚡ performance tweak (optional nhưng nên có)
sqlite.pragma("journal_mode = WAL");

/* =========================
   DRIZZLE
========================= */

const db = drizzle(sqlite, { schema });

export default db;
