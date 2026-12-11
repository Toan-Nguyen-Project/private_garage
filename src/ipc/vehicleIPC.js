import {
  createVehicle,
  listVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  getVehicles,
} from "../services/vehicle.js";
import { handle } from "./session.js";

/*
|--------------------------------------------------------------------------
| REGISTER VEHICLE IPC
|--------------------------------------------------------------------------
*/

export function registerVehicleIpc() {
  /*
  |--------------------------------------------------------------------------
  | CREATE
  |--------------------------------------------------------------------------
  */
  handle("vehicle:create", async (_, data) => {
    try {
      const result = await createVehicle(data);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | LIST
  |--------------------------------------------------------------------------
  */
  handle("vehicle:list", async (_, params) => {
    try {
      const result = await listVehicles(params);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET BY ID
  |--------------------------------------------------------------------------
  */
  handle("vehicle:getById", async (_, id) => {
    try {
      const result = await getVehicleById(id);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | UPDATE
  |--------------------------------------------------------------------------
  */
  handle("vehicle:update", async (_, id, data) => {
    try {
      const result = await updateVehicle(id, data);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */
  handle("vehicle:delete", async (_, id) => {
    try {
      const result = await deleteVehicle(id);

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /*
  |--------------------------------------------------------------------------
  | GET ALL (dropdown)
  |--------------------------------------------------------------------------
  */
  handle("vehicle:getAll", async () => {
    try {
      const result = await getVehicles();

      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
}
