import fs from "node:fs/promises";
import { BrowserWindow, dialog } from "electron";
import { handle, required } from "./session.js";
import { getRepairPrintout } from "../services/repairPrintout.js";
import { printHtml, renderPdf } from "../services/printer.js";
import {
  createVehicleIntake,
  listRepairOrders,
  getRepairDetail,
  assignTeamMember,
  removeTeamMember,
  listTeamMembers,
  updateRepairStatus,
  updateMember,
  addMaterial,
  updateMaterial,
  removeMaterial,
  updateHandover,
} from "../services/repair.js";

const ORDER_ID = "mã phiếu sửa chữa";

export function registerRepairIpc() {
  handle("repair:create", (_, data) => createVehicleIntake(required(data)));
  handle("repair:list", (_, params) => listRepairOrders(params || {}));
  handle("repair:get", (_, id) => getRepairDetail(required(id, ORDER_ID)));

  handle("repair:updateHandover", (_, id, payload) =>
    updateHandover(required(id, ORDER_ID), payload || {}),
  );

  handle("repair:updateStatus", (_, repairId, status) =>
    updateRepairStatus(required(repairId, ORDER_ID), required(status, "trạng thái")),
  );

  handle("repair:listTeamMembers", () => listTeamMembers());
  handle("repair:assignMember", (_, payload) => assignTeamMember(required(payload)));
  handle("repair:removeMember", (_, id) => removeTeamMember(required(id, "mã phân công")));
  handle("repair:updateMember", (_, data) => updateMember(required(data)));

  handle("repair:addMaterial", (_, data) => addMaterial(required(data)));
  handle("repair:updateMaterial", (_, id, data) =>
    updateMaterial(required(id, "mã vật tư"), data),
  );
  handle("repair:removeMaterial", (_, id) => removeMaterial(required(id, "mã vật tư")));

  handle("repair:print", async (_, id) => {
    const { html } = await getRepairPrintout(required(id, ORDER_ID));
    return printHtml(html);
  });

  handle("repair:exportPdf", async (event, id) => {
    const { html, fileName } = await getRepairPrintout(required(id, ORDER_ID));

    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: "Lưu phiếu thành file PDF",
      defaultPath: fileName,
      filters: [{ name: "PDF", extensions: ["pdf"] }],
    });

    if (canceled || !filePath) return { canceled: true };

    await fs.writeFile(filePath, await renderPdf(html));
    return { path: filePath };
  });
}
