import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import { login, getUserById } from "./services/auth";
import {
  createMaterial,
  listMaterials,
  getMaterialById,
  updateMaterial,
  deleteMaterial,
} from "./services/material";

import {
  createVehicle,
  listVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  getVehicles,
} from "./services/vehicle";

import {
  createVehicleIntake,
  listRepairOrders,
  getRepairDetail,
} from "./services/repair";

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
ipcMain.handle("auth:login", async (_, data) => {
  try {
    const user = await login(data.username, data.password);
    return { ok: true, user };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("auth:getUserById", async (_, userId) => {
  try {
    return await getUserById(userId);
  } catch (err) {
    return null;
  }
});

ipcMain.handle("material:create", async (_, data) => {
  try {
    return { ok: true, data: await createMaterial(data) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("material:list", async (_, params) => {
  try {
    const result = await listMaterials(params);
    return { ok: true, data: result };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("material:getById", async (_, id) => {
  try {
    const data = await getMaterialById(id);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("material:update", async (_, { id, data }) => {
  try {
    return { ok: true, data: await updateMaterial(id, data) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("material:delete", async (_, id) => {
  try {
    return { ok: true, data: await deleteMaterial(id) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle("vehicle:create", async (_, payload) => {
  try {
    const result = await createVehicle(payload);
    return { ok: true, data: result };
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      return { ok: false, error: "Biển số đã tồn tại" };
    }

    return { ok: false, error: e.message };
  }
});

ipcMain.handle("vehicle:list", async (_, params) => {
  try {
    const result = await listVehicles(params);
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("vehicle:getById", async (_, id) => {
  try {
    const result = await getVehicleById(id);
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("vehicle:update", async (_, id, payload) => {
  try {
    const result = await updateVehicle(id, payload);
    return { ok: true, data: result };
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      return { ok: false, error: "Biển số đã tồn tại" };
    }

    return { ok: false, error: e.message };
  }
});

ipcMain.handle("vehicle:delete", async (_, id) => {
  try {
    const result = await deleteVehicle(id);
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("vehicle:getVehicles", async (_) => {
  try {
    const result = await getVehicles();
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("repair:createVehicleIntake", async (_, payload) => {
  try {
    const result = await createVehicleIntake(payload);
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("repair:list", async (_, params) => {
  try {
    const data = await listRepairOrders(params);

    return {
      ok: true,
      data,
    };
  } catch (e) {
    return {
      ok: false,
      error: e.message,
    };
  }
});

ipcMain.handle("repair:getRepairDetail", async (_, id) => {
  try {
    const result = await getRepairDetail(id);
    return { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});
