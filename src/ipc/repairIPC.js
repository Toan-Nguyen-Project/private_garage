import { ipcMain } from "electron";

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

/*
|--------------------------------------------------------------------------
| HELPER
|--------------------------------------------------------------------------
*/

function ok(data) {
  return { ok: true, data };
}

function fail(err) {
  return {
    ok: false,
    error: err?.message || "Unknown error",
  };
}

/*
|--------------------------------------------------------------------------
| REGISTER IPC
|--------------------------------------------------------------------------
*/

export function registerRepairIpc() {
  /*
  |--------------------------------------------------------------------------
  | CREATE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair:create", async (_, data) => {
    try {
      if (!data) throw new Error("Missing data");
      return ok(await createVehicleIntake(data));
    } catch (err) {
      return fail(err);
    }
  });

  /*
  |--------------------------------------------------------------------------
  | LIST
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair:list", async (_, params) => {
    try {
      return ok(await listRepairOrders(params || {}));
    } catch (err) {
      return fail(err);
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET DETAIL
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair:get", async (_, id) => {
    try {
      if (!id) throw new Error("Missing id");
      return ok(await getRepairDetail(id));
    } catch (err) {
      return fail(err);
    }
  });

  /*
  |--------------------------------------------------------------------------
  | COMPLETE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair:updateHandover", async (_, id, payload) => {
    try {
      if (!id) throw new Error("Missing id");
      const result = await updateHandover(id, payload || {});
      return ok(result);
    } catch (err) {
      return fail(err);
    }
  });

  /*
  |--------------------------------------------------------------------------
  | UPDATE STATUS (FIXED)
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair:updateStatus", async (_, repairId, status) => {
    try {
      if (!repairId || !status) {
        throw new Error("Missing repairId or status");
      }

      return ok(await updateRepairStatus(repairId, status));
    } catch (err) {
      return fail(err);
    }
  });

  /*
  |--------------------------------------------------------------------------
  | TEAM MEMBERS
  |--------------------------------------------------------------------------
  */

  ipcMain.handle("repair:listTeamMembers", async () => {
    try {
      return ok(await listTeamMembers());
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:assignMember", async (_, payload) => {
    try {
      if (!payload) throw new Error("Missing payload");
      return ok(await assignTeamMember(payload));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:removeMember", async (_, id) => {
    try {
      if (!id) throw new Error("Missing id");
      return ok(await removeTeamMember(id));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:updateMember", async (_, data) => {
    try {
      if (!data) throw new Error("Missing data");
      return ok(await updateMember(data));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:addMaterial", async (_, data) => {
    try {
      if (!data) throw new Error("Missing data");
      return ok(await addMaterial(data));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:updateMaterial", async (_, id, data) => {
    try {
      if (!id) throw new Error("Missing id");
      return ok(await updateMaterial(id, data));
    } catch (err) {
      return fail(err);
    }
  });

  ipcMain.handle("repair:removeMaterial", async (_, id) => {
    try {
      if (!id) throw new Error("Missing id");
      return ok(await removeMaterial(id));
    } catch (err) {
      return fail(err);
    }
  });
}
