import { ipcMain } from "electron";

import {
  createMaterial,
  listMaterials,
  getMaterialById,
  updateMaterial,
  deleteMaterial,
  importMaterial,
} from "../services/material.js";

/*
|--------------------------------------------------------------------------
| REGISTER MATERIAL IPC
|--------------------------------------------------------------------------
*/

export function registerMaterialIPC() {
  /*
  |--------------------------------------------------------------------------
  | CREATE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("material:create", async (_, data) => {
    try {
      const result = await createMaterial(data);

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
  | LIST
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("material:list", async (_, params) => {
    try {
      const result = await listMaterials(params);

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
  | GET BY ID
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("material:getById", async (_, id) => {
    try {
      const result = await getMaterialById(id);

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
  | UPDATE
  |--------------------------------------------------------------------------
  */
  ipcMain.handle("material:update", async (_, id, data) => {
    try {
      const result = await updateMaterial(id, data);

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
  ipcMain.handle("material:delete", async (_, id) => {
    try {
      const result = await deleteMaterial(id);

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

/*
|--------------------------------------------------------------------------
| IMPORT MATERIAL
|--------------------------------------------------------------------------
*/
ipcMain.handle("material:import", async (_, data) => {
  try {
    const result = await importMaterial(data);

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
