// src/db/db.js
import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { app } from "electron";

import * as schema from "./schema.js";
import "./relations.js";

// 🔥 xác định môi trường
const isDev = !app.isPackaged;

// 📁 folder chứa DB
const dbFolder = isDev
  ? path.join(process.cwd(), "data") // dev
  : process.resourcesPath; // build (.exe)

// tạo folder (chỉ cần cho dev)
if (isDev && !fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

// 📄 đường dẫn file DB
const dbPath = isDev
  ? path.join(dbFolder, "app.db")
  : path.join(dbFolder, "app.db");

// 🧪 debug (rất quan trọng)
console.log("DB PATH:", dbPath);
console.log("EXISTS:", fs.existsSync(dbPath));
if (fs.existsSync(dbPath)) {
  console.log("SIZE:", fs.statSync(dbPath).size);
}

// 🔌 mở DB
const sqlite = new Database(dbPath);

// 🚀 drizzle
const db = drizzle(sqlite, { schema });

export default db;
