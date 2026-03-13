// src/db/db.js
import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema.js";
import "./relations.js"; 

const dbFolder = path.join(process.cwd(), "data");

// tạo folder DB nếu chưa tồn tại
if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

// đường dẫn file SQLite
const dbPath = path.join(dbFolder, "app.db");

// mở DB
const sqlite = new Database(dbPath);

// tạo instance Drizzle
const db = drizzle(sqlite, { schema });

export default db;
