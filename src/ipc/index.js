import { registerTeamMemberIpc } from "./teamMemberIPC.js";
import { registerRepairMaterialIPC } from "./materialIPC.js";
import { registerUnitIpc } from "./unitIPC.js";
import { registerVehicleIpc } from "./vehicleIPC.js";
import { registerRepairIpc } from "./repairIPC.js";
import { registerAuthIPC } from "./authIPC.js";
import { registerDashboardIPC } from "./dashboardIPC.js";
import { registerBackupIPC } from "./backupIPC.js";

export function registerIpcHandlers() {
  registerTeamMemberIpc();
  registerRepairMaterialIPC();
  registerUnitIpc();
  registerVehicleIpc();
  registerRepairIpc();
  registerAuthIPC();
  registerDashboardIPC();
  registerBackupIPC();
}
