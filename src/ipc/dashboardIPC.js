import { handle } from "./session.js";
import { getDashboardStats } from "../services/dashboard.js";

export function registerDashboardIPC() {
  handle("repair:getStats", async () => {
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
