import {
  createVehicleIntake,
  listRepairOrders,
  getRepairDetail,
  completeRepair,
  assignTeamMember,
  addRequiredMaterial,
  addMaterialUsed,
  updateRepairStatus,
} from "../services/repair.js";

import { ipcMain } from "electron";

export function registerRepairIpc() {
  /*
  |--------------------------------------------------------------------------
  | CREATE INTAKE
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:createIntake", async (_, data) => {
    try {
      const result = await createVehicleIntake(data);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | LIST REPAIR ORDERS
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:list", async (_, params) => {
    try {
      const result = await listRepairOrders(params);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET REPAIR DETAIL
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:getDetail", async (_, id) => {
    try {
      const result = await getRepairDetail(id);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | COMPLETE REPAIR
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:complete", async (_, id, payload) => {
    try {
      const result = await completeRepair(id, payload);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | ASSIGN TEAM MEMBER
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:assignMember", async (_, payload) => {
    try {
      const result = await assignTeamMember(payload);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | ADD REQUIRED MATERIAL
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:addRequiredMaterial", async (_, payload) => {
    try {
      const result = await addRequiredMaterial(payload);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | ADD MATERIAL USED
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:addMaterialUsed", async (_, payload) => {
    try {
      const result = await addMaterialUsed(payload);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | UPDATE REPAIR STATUS
  |--------------------------------------------------------------------------
  */

  ipcMain.handle(
    "repair:updateStatus",
    async (_, repairId, status, note, userId) => {
      try {
        const result = await updateRepairStatus(repairId, status, note, userId);
        return { ok: true, data: result };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
  );
}
