import { registerTeamMemberIpc } from "./teamMemberIPC.js";
import { registerMaterialIPC } from "./materialIPC.js";
import { registerUnitIpc } from "./unitIPC.js";
import { registerVehicleIpc } from "./vehicleIPC.js";
import { registerRepairIpc } from "./repairIPC.js";
import { registerAuthIPC } from "./authIPC.js";

export function registerIpcHandlers() {
  registerTeamMemberIpc();
  registerMaterialIPC();
  registerUnitIpc();
  registerVehicleIpc();
  registerRepairIpc();
  registerAuthIPC();
}
