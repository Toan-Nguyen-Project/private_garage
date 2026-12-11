import {
  createUnit,
  listUnits,
  getUnitById,
  updateUnit,
  deleteUnit,
  getUnits,
} from "../services/unit.js";

import { handle } from "./session.js";

/*
|--------------------------------------------------------------------------
| REGISTER UNIT IPC
|--------------------------------------------------------------------------
*/

export function registerUnitIpc() {
  /*
  |--------------------------------------------------------------------------
  | CREATE UNIT
  |--------------------------------------------------------------------------
  */
  handle("unit:create", async (_, data) => {
    try {
      const result = await createUnit(data);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | LIST UNITS
  |--------------------------------------------------------------------------
  */
  handle("unit:list", async (_, params) => {
    try {
      const result = await listUnits(params);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET UNIT BY ID
  |--------------------------------------------------------------------------
  */
  handle("unit:getById", async (_, id) => {
    try {
      const result = await getUnitById(id);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | UPDATE UNIT
  |--------------------------------------------------------------------------
  */
  handle("unit:update", async (_, id, data) => {
    try {
      const result = await updateUnit(id, data);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | DELETE UNIT
  |--------------------------------------------------------------------------
  */
  handle("unit:delete", async (_, id) => {
    try {
      const result = await deleteUnit(id);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  handle("unit:getAll", async () => {
    try {
      const data = await getUnits();

      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
}
