import { handle } from "./session.js";
import {
  checkForUpdates,
  getUpdateState,
  installUpdate,
} from "../services/updater.js";

export function registerUpdateIPC() {
  handle("update:getState", () => getUpdateState());
  handle("update:check", () => checkForUpdates());
  handle("update:install", () => installUpdate());
}
