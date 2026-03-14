import {
  createVehicleIntake,
  listRepairOrders,
  getRepairDetail,
  completeRepair,
  assignTeamMember,
  removeTeamMember,
  listTeamMembers,
  addRequiredMaterial,
  updateRequiredMaterialStatus,
  removeRequiredMaterial,
  addMaterialUsed,
  removeUsedMaterial,
  listMaterials,
  updateRepairStatus,
  getHistory,
  updateMember,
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

  /*
  |--------------------------------------------------------------------------
  | TEAM MEMBERS
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:listTeamMembers", async () => {
    try {
      const result = await listTeamMembers();
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("repair:assignMember", async (_, payload) => {
    try {
      const result = await assignTeamMember(payload);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("repair:removeMember", async (_, id) => {
    try {
      const result = await removeTeamMember(id);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("repair:updateMember", async (_, data) => {
    try {
      const result = await updateMember(data);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | REQUIRED MATERIALS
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

  ipcMain.handle(
    "repair:updateRequiredMaterialStatus",
    async (_, { id, status }) => {
      try {
        const result = await updateRequiredMaterialStatus(id, status);
        return { ok: true, data: result };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
  );

  ipcMain.handle("repair:removeRequiredMaterial", async (_, id) => {
    try {
      const result = await removeRequiredMaterial(id);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | USED MATERIALS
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

  ipcMain.handle("repair:removeUsedMaterial", async (_, id) => {
    try {
      const result = await removeUsedMaterial(id);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | MATERIALS LIST
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:listMaterials", async () => {
    try {
      const result = await listMaterials();
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("repair:getHistory", async (_, repairId) => {
    try {
      const data = await getHistory(repairId);
      return {
        ok: true,
        data,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });
}
