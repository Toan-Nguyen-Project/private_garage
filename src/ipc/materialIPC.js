import { ipcMain } from "electron";
import {
  addRepairMaterials,
  getMaterialsByRepairOrder,
  removeRepairMaterial,
  updateRepairMaterial,
} from "../services/repairMaterial.js";

/*
|--------------------------------------------------------------------------
| REGISTER REPAIR MATERIAL IPC
|--------------------------------------------------------------------------
*/

export function registerRepairMaterialIPC() {
  /*
  |--------------------------------------------------------------------------
  | ADD MATERIALS (bulk)
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair-material:add", async (_, repairOrderId, materials) => {
    try {
      const result = await addRepairMaterials(repairOrderId, materials);

      return {
        ok: true,
        data: result,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET BY REPAIR ORDER
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair-material:list", async (_, repairOrderId) => {
    try {
      const result = await getMaterialsByRepairOrder(repairOrderId);

      return {
        ok: true,
        data: result,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair-material:delete", async (_, id) => {
    try {
      await removeRepairMaterial(id);

      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | UPDATE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("repair-material:update", async (_, id, data) => {
    try {
      const result = await updateRepairMaterial(id, data);

      return {
        ok: true,
        data: result,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  });
}
