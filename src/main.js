import { app, BrowserWindow, Menu } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import { ensureDefaultAdmin } from "./services/auth";
import { registerIpcHandlers } from "./ipc";
import { runAutoBackup } from "./services/backup";
import { initAutoUpdater } from "./services/updater";
import { initNotifier, notify } from "./services/notifier";

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
const gotSingleInstanceLock = !started && app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
}

let mainWindow = null;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
    },
  });

  const appUrl = MAIN_WINDOW_VITE_DEV_SERVER_URL
    ? new URL(MAIN_WINDOW_VITE_DEV_SERVER_URL)
    : null;

  mainWindow.webContents.on("will-navigate", (event, url) => {
    const target = new URL(url);
    const allowed = appUrl
      ? target.origin === appUrl.origin
      : target.protocol === "file:";

    if (!allowed) event.preventDefault();
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.maximize();

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

const showMainWindow = () => {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
};

app.on("second-instance", showMainWindow);

app.whenReady().then(async () => {
  if (!gotSingleInstanceLock) return;

  if (app.isPackaged) {
    Menu.setApplicationMenu(
      process.platform === "darwin"
        ? Menu.buildFromTemplate([{ role: "appMenu" }, { role: "editMenu" }])
        : null,
    );
  }

  initNotifier(showMainWindow);

  await ensureDefaultAdmin();

  runAutoBackup().catch((err) => {
    console.error("Auto backup failed:", err);
    notify(
      "Sao lưu tự động thất bại",
      "Dữ liệu hôm nay chưa được sao lưu. Hãy mở mục Sao lưu để sao lưu thủ công.",
    );
  });

  createWindow();

  initAutoUpdater();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

registerIpcHandlers();
