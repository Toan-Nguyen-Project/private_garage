// src/db/db.js
import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

const dbFolder = path.join(process.cwd(), "data");

// tạo folder DB nếu chưa tồn tại (bởi SQLite không tự tạo folder)
if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

// đường dẫn file SQLite
const dbPath = path.join(dbFolder, "app.db");

// mở DB bằng better-sqlite3
const sqlite = new Database(dbPath);

// tạo instance Drizzle ORM
const db = drizzle(sqlite, { schema });

export default db;
