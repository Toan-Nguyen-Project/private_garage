import { handle } from "./session.js";
import { getDashboardStats } from "../services/dashboard.js";

export function registerDashboardIPC() {
  handle("repair:getStats", () => getDashboardStats());
}
