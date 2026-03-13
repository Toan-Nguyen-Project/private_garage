import { registerTeamMemberIpc } from "./teamMemberIPC.js";
import { registerMaterialIPC } from "./materialIPC.js";
import { registerUnitIpc } from "./unitIPC.js";
import { registerVehicleIpc } from "./vehicleIPC.js";

export function registerIpcHandlers() {
  registerTeamMemberIpc();
  registerMaterialIPC();
  registerUnitIpc();
  registerVehicleIpc();
}
