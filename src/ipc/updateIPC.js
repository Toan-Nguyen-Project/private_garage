import { handle } from "./session.js";
import {
  checkForUpdates,
  getUpdateState,
  installUpdate,
} from "../services/updater.js";

function ok(data) {
  return { ok: true, data };
}

function fail(err) {
  return { ok: false, error: err?.message || "Unknown error" };
}

export function registerUpdateIPC() {
  handle("update:getState", async () => {
    try {
      return ok(getUpdateState());
    } catch (err) {
      return fail(err);
    }
  });

  handle("update:check", async () => {
    try {
      return ok(checkForUpdates());
    } catch (err) {
      return fail(err);
    }
  });

  handle("update:install", async () => {
    try {
      return ok(installUpdate());
    } catch (err) {
      return fail(err);
    }
  });
}
