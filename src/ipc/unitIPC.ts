import {
  createUnit,
  listUnits,
  getUnitById,
  updateUnit,
  deleteUnit,
  getUnits,
} from "../services/unit.js";
import { handle, required } from "./session.ts";

export function registerUnitIpc(): void {
  handle("unit:create", (_, data) => createUnit(data));
  handle("unit:list", (_, params) => listUnits(params));
  handle("unit:getById", (_, id) => getUnitById(id));
  handle("unit:update", (_, id, data) =>
    updateUnit(required(id, "mã đơn vị"), required(data)),
  );
  handle("unit:delete", (_, id) => deleteUnit(id));
  handle("unit:getAll", () => getUnits());
}
