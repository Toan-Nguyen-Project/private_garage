import {
  createVehicle,
  listVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
} from "../services/vehicle.js";
import { handle, required } from "./session.ts";

export function registerVehicleIpc(): void {
  handle("vehicle:create", (_, data) => createVehicle(data));
  handle("vehicle:list", (_, params) => listVehicles(params));
  handle("vehicle:getById", (_, id) => getVehicleById(id));
  handle("vehicle:update", (_, id, data) =>
    updateVehicle(required(id, "mã xe"), required(data)),
  );
  handle("vehicle:delete", (_, id) => deleteVehicle(id));
}
