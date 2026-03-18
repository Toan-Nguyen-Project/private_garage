import { ipcMain } from "electron";
import { changePassword } from "../services/auth.js";

export function registerAuthIPC() {
  ipcMain.handle("auth:change-password", async (_, payload) => {
    try {
      const { userId, currentPassword, newPassword } = payload;

      await changePassword(userId, currentPassword, newPassword);

      return {
        ok: true,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });
}
