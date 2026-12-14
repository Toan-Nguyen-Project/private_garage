import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import db, { resolvePaths } from "../db/db.js";

const AUTO_PREFIX = "tu-dong-";
const PRE_RESTORE_PREFIX = "truoc-khoi-phuc-";
const AUTO_BACKUP_KEEP = 14;
const REQUIRED_TABLES = ["users", "units", "vehicles", "repair_orders"];

function pad(value) {
  return String(value).padStart(2, "0");
}

function dateStamp(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function timeStamp(date = new Date()) {
  return `${dateStamp(date)}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

export function getBackupDir() {
  const dir = path.join(path.dirname(resolvePaths().dbPath), "backups");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function defaultExportName() {
  return `garage-sao-luu-${timeStamp()}.db`;
}

export async function backupTo(destPath) {
  const target = path.resolve(destPath);

  if (target === path.resolve(resolvePaths().dbPath)) {
    throw new Error("Không thể sao lưu đè lên file dữ liệu đang dùng");
  }

  await db.$client.backup(target);

  return { path: target, size: fs.statSync(target).size };
}

function validateDatabaseFile(filePath) {
  let candidate;

  try {
    candidate = new Database(filePath, { fileMustExist: true });

    const integrity = candidate.pragma("integrity_check", { simple: true });
    if (integrity !== "ok") {
      throw new Error("File bị hỏng");
    }

    const tables = candidate
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => row.name);

    const missing = REQUIRED_TABLES.filter((name) => !tables.includes(name));
    if (missing.length > 0) {
      throw new Error("File không phải là dữ liệu của phần mềm này");
    }
  } catch (err) {
    throw new Error(`File sao lưu không hợp lệ: ${err.message}`);
  } finally {
    if (candidate) candidate.close();
  }
}

function removeIfExists(filePath) {
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

export async function restoreFrom(sourcePath) {
  const { dbPath } = resolvePaths();
  const source = path.resolve(sourcePath);

  if (source === path.resolve(dbPath)) {
    throw new Error("Đây là file dữ liệu đang dùng, không cần khôi phục");
  }

  if (!fs.existsSync(source)) {
    throw new Error("Không tìm thấy file sao lưu");
  }

  const stagingPath = `${dbPath}.khoi-phuc.tmp`;

  removeIfExists(stagingPath);
  removeIfExists(`${stagingPath}-wal`);
  removeIfExists(`${stagingPath}-shm`);

  fs.copyFileSync(source, stagingPath);

  try {
    validateDatabaseFile(stagingPath);
  } catch (err) {
    removeIfExists(stagingPath);
    removeIfExists(`${stagingPath}-wal`);
    removeIfExists(`${stagingPath}-shm`);
    throw err;
  }

  const safetyCopy = path.join(
    getBackupDir(),
    `${PRE_RESTORE_PREFIX}${timeStamp()}.db`,
  );
  await db.$client.backup(safetyCopy);

  db.$client.close();

  removeIfExists(`${dbPath}-wal`);
  removeIfExists(`${dbPath}-shm`);
  fs.renameSync(stagingPath, dbPath);
  removeIfExists(`${stagingPath}-wal`);
  removeIfExists(`${stagingPath}-shm`);

  return { safetyCopy };
}

/**
 * @param {string} dir
 * @param {string} name
 */
function describeBackup(dir, name) {
  const stats = fs.statSync(path.join(dir, name));

  /** @type {"auto" | "pre-restore" | "manual"} */
  let type = "manual";
  if (name.startsWith(AUTO_PREFIX)) type = "auto";
  else if (name.startsWith(PRE_RESTORE_PREFIX)) type = "pre-restore";

  return { name, type, size: stats.size, createdAt: stats.mtimeMs };
}

export function listBackups() {
  const dir = getBackupDir();

  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".db"))
    .map((name) => describeBackup(dir, name))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function resolveStoredBackup(name) {
  if (typeof name !== "string" || path.basename(name) !== name) {
    throw new Error("Tên file sao lưu không hợp lệ");
  }

  const filePath = path.join(getBackupDir(), name);

  if (!name.endsWith(".db") || !fs.existsSync(filePath)) {
    throw new Error("Không tìm thấy file sao lưu");
  }

  return filePath;
}

export function deleteStoredBackup(name) {
  fs.unlinkSync(resolveStoredBackup(name));
  return true;
}

export async function runAutoBackup() {
  const dir = getBackupDir();
  const todayName = `${AUTO_PREFIX}${dateStamp()}.db`;

  if (fs.existsSync(path.join(dir, todayName))) return null;

  const result = await backupTo(path.join(dir, todayName));

  const autoBackups = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith(AUTO_PREFIX) && name.endsWith(".db"))
    .sort()
    .reverse();

  for (const name of autoBackups.slice(AUTO_BACKUP_KEEP)) {
    fs.unlinkSync(path.join(dir, name));
  }

  return result;
}
