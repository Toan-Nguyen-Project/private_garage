import { ipcMain } from "electron";
import { getDashboardStats } from "../services/dashboard.js";

export function registerDashboardIPC() {
  ipcMain.handle("repair:getStats", async () => {
    try {
      const result = await getDashboardStats();
      return {
        ok: true,
        data: result,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });
}
