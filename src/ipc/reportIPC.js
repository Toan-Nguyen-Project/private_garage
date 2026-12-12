import { BrowserWindow, dialog } from "electron";
import {
  defaultReportFileName,
  exportRepairReport,
  getRepairReport,
} from "../services/report.js";
import { handle } from "./session.js";

export function registerReportIPC() {
  handle("report:get", (_, params) => getRepairReport(params || {}));

  handle("report:export", async (event, params) => {
    const safeParams = params || {};

    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: "Xuất báo cáo Excel",
      defaultPath: defaultReportFileName(safeParams),
      filters: [{ name: "Excel", extensions: ["xlsx"] }],
    });

    if (canceled || !filePath) return { canceled: true };

    return exportRepairReport(safeParams, filePath);
  });
}
