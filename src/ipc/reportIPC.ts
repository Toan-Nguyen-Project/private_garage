import {
  defaultReportFileName,
  exportRepairReport,
  getRepairReport,
} from "../services/report.js";
import { askSavePath, CANCELED } from "./dialogs.ts";
import { handle, required } from "./session.ts";

const PARAMS = "khoảng thời gian báo cáo";

export function registerReportIPC(): void {
  handle("report:get", (_, params) => getRepairReport(required(params, PARAMS)));

  handle("report:export", async (event, params) => {
    const filePath = await askSavePath(event, {
      title: "Xuất báo cáo Excel",
      defaultPath: defaultReportFileName(required(params, PARAMS)),
      filters: [{ name: "Excel", extensions: ["xlsx"] }],
    });

    if (!filePath) return CANCELED;

    return exportRepairReport(params, filePath);
  });
}
