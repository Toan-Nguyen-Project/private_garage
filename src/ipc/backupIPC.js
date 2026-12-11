import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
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

function ok(data) {
  return { ok: true, data };
}

function fail(err) {
  return { ok: false, error: err?.message || "Unknown error" };
}

function restartApp() {
  setTimeout(() => {
    if (app.isPackaged) app.relaunch();
    app.exit(0);
  }, 1500);
}

export function registerBackupIPC() {
  ipcMain.handle("backup:list", async () => {
    try {
      return ok({ dir: getBackupDir(), items: listBackups() });
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("backup:export", async (event) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      const { canceled, filePath } = await dialog.showSaveDialog(win, {
        title: "Sao lưu dữ liệu",
        defaultPath: defaultExportName(),
        filters: FILE_FILTERS,
      });

      if (canceled || !filePath) return ok({ canceled: true });

      return ok(await backupTo(filePath));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("backup:restoreFromFile", async (event) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      const { canceled, filePaths } = await dialog.showOpenDialog(win, {
        title: "Chọn file sao lưu để khôi phục",
        filters: FILE_FILTERS,
        properties: ["openFile"],
      });

      if (canceled || filePaths.length === 0) return ok({ canceled: true });

      const result = await restoreFrom(filePaths[0]);
      restartApp();
      return ok({ ...result, restarting: app.isPackaged });
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("backup:restoreStored", async (_, name) => {
    try {
      const result = await restoreFrom(resolveStoredBackup(name));
      restartApp();
      return ok({ ...result, restarting: app.isPackaged });
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("backup:delete", async (_, name) => {
    try {
      return ok(deleteStoredBackup(name));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("backup:openFolder", async () => {
    try {
      const error = await shell.openPath(getBackupDir());
      if (error) throw new Error(error);
      return ok(true);
    } catch (err) {
      return fail(err);
    }
  });
}
