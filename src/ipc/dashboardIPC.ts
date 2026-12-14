import { handle } from "./session.ts";
import { getDashboardStats } from "../services/dashboard.js";

export function registerDashboardIPC(): void {
  handle("repair:getStats", () => getDashboardStats());
}
