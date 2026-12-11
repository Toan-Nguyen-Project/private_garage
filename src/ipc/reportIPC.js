import { BrowserWindow, dialog } from "electron";
import {
  defaultReportFileName,
  exportRepairReport,
  getRepairReport,
} from "../services/report.js";
import { handle } from "./session.js";

function ok(data) {
  return { ok: true, data };
}

function fail(err) {
  return { ok: false, error: err?.message || "Unknown error" };
}

export function registerReportIPC() {
  handle("report:get", async (_, params) => {
    try {
      return ok(await getRepairReport(params || {}));
    } catch (err) {
      return fail(err);
    }
  });

  handle("report:export", async (event, params) => {
    try {
      const safeParams = params || {};
      const defaultPath = defaultReportFileName(safeParams);

      const win = BrowserWindow.fromWebContents(event.sender);
      const { canceled, filePath } = await dialog.showSaveDialog(win, {
        title: "Xuất báo cáo Excel",
        defaultPath,
        filters: [{ name: "Excel", extensions: ["xlsx"] }],
      });

      if (canceled || !filePath) return ok({ canceled: true });

      return ok(await exportRepairReport(safeParams, filePath));
    } catch (err) {
      return fail(err);
    }
  });
}
