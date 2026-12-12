import { registerTeamMemberIpc } from "./teamMemberIPC.js";
import { registerUnitIpc } from "./unitIPC.js";
import { registerVehicleIpc } from "./vehicleIPC.js";
import { registerRepairIpc } from "./repairIPC.js";
import { registerAuthIPC } from "./authIPC.js";
import { registerDashboardIPC } from "./dashboardIPC.js";
import { registerBackupIPC } from "./backupIPC.js";
import { registerReportIPC } from "./reportIPC.js";
import { registerUpdateIPC } from "./updateIPC.js";

export function registerIpcHandlers() {
  registerUpdateIPC();
  registerTeamMemberIpc();
  registerUnitIpc();
  registerVehicleIpc();
  registerRepairIpc();
  registerAuthIPC();
  registerDashboardIPC();
  registerBackupIPC();
  registerReportIPC();
}
