import { app, shell } from "electron";
import { handle } from "./session.ts";
import { askOpenPath, askSavePath, CANCELED } from "./dialogs.ts";
import {
  backupTo,
  defaultExportName,
  deleteStoredBackup,
  getBackupDir,
  listBackups,
  resolveStoredBackup,
  restoreFrom,
} from "../services/backup.js";

const FILE_FILTERS = [{ name: "File sao lưu", extensions: ["db"] }];

function restartApp(): void {
  setTimeout(() => {
    if (app.isPackaged) app.relaunch();
    app.exit(0);
  }, 1500);
}

export function registerBackupIPC(): void {
  handle("backup:list", () => ({ dir: getBackupDir(), items: listBackups() }));

  handle("backup:export", async (event) => {
    const filePath = await askSavePath(event, {
      title: "Sao lưu dữ liệu",
      defaultPath: defaultExportName(),
      filters: FILE_FILTERS,
    });

    if (!filePath) return CANCELED;

    return backupTo(filePath);
  });

  handle("backup:restoreFromFile", async (event) => {
    const filePath = await askOpenPath(event, {
      title: "Chọn file sao lưu để khôi phục",
      filters: FILE_FILTERS,
      properties: ["openFile"],
    });

    if (!filePath) return CANCELED;

    const result = await restoreFrom(filePath);
    restartApp();
    return { ...result, restarting: app.isPackaged };
  });

  handle("backup:restoreStored", async (_, name) => {
    const result = await restoreFrom(resolveStoredBackup(name));
    restartApp();
    return { ...result, restarting: app.isPackaged };
  });

  handle("backup:delete", (_, name) => deleteStoredBackup(name));

  handle("backup:openFolder", async () => {
    const error = await shell.openPath(getBackupDir());
    if (error) throw new Error(error);
    return true;
  });
}
