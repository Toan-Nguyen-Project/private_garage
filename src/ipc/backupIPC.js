import { app, BrowserWindow, dialog, shell } from "electron";
import { handle } from "./session.js";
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

function restartApp() {
  setTimeout(() => {
    if (app.isPackaged) app.relaunch();
    app.exit(0);
  }, 1500);
}

export function registerBackupIPC() {
  handle("backup:list", () => ({ dir: getBackupDir(), items: listBackups() }));

  handle("backup:export", async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: "Sao lưu dữ liệu",
      defaultPath: defaultExportName(),
      filters: FILE_FILTERS,
    });

    if (canceled || !filePath) return { canceled: true };

    return backupTo(filePath);
  });

  handle("backup:restoreFromFile", async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: "Chọn file sao lưu để khôi phục",
      filters: FILE_FILTERS,
      properties: ["openFile"],
    });

    if (canceled || filePaths.length === 0) return { canceled: true };

    const result = await restoreFrom(filePaths[0]);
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
