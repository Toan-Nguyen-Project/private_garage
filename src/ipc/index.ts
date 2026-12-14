import { registerTeamMemberIpc } from "./teamMemberIPC.ts";
import { registerUnitIpc } from "./unitIPC.ts";
import { registerVehicleIpc } from "./vehicleIPC.ts";
import { registerRepairIpc } from "./repairIPC.ts";
import { registerAuthIPC } from "./authIPC.ts";
import { registerDashboardIPC } from "./dashboardIPC.ts";
import { registerBackupIPC } from "./backupIPC.ts";
import { registerReportIPC } from "./reportIPC.ts";
import { registerUpdateIPC } from "./updateIPC.ts";

export function registerIpcHandlers(): void {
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
