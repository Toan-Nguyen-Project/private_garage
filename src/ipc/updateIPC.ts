import { handle } from "./session.ts";
import {
  checkForUpdates,
  getUpdateState,
  installUpdate,
} from "../services/updater.js";

export function registerUpdateIPC(): void {
  handle("update:getState", () => getUpdateState());
  handle("update:check", () => checkForUpdates());
  handle("update:install", () => installUpdate());
}
