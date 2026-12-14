import type { REPAIR_STATUS_LABELS, reasonMap } from "../constant/enum.js";
import type { login } from "../services/auth.js";
import type { listBackups, backupTo, restoreFrom } from "../services/backup.js";
import type { getDashboardStats } from "../services/dashboard.js";
import type * as repair from "../services/repair.js";
import type { getRepairReport, exportRepairReport } from "../services/report.js";
import type * as teamMember from "../services/teamMember.js";
import type * as unit from "../services/unit.js";
import type * as vehicle from "../services/vehicle.js";

type Result<F extends (...args: never[]) => unknown> = Awaited<ReturnType<F>>;

export type Id = number;
export type DateInput = number | string | Date;

export type RepairStatus = keyof typeof REPAIR_STATUS_LABELS;
export type RepairReason = keyof typeof reasonMap;

export interface ListParams {
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: "asc" | "desc";
  keyword?: string;
}

export interface RepairListParams extends ListParams {
  /** "dashboard": mọi phiếu chưa bàn giao. */
  status?: RepairStatus | "dashboard" | null;
  unitId?: Id | null;
  startDate?: DateInput | null;
  endDate?: DateInput | null;
}

export interface ReportParams {
  startDate: DateInput;
  endDate: DateInput;
  unitId?: Id | null;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface UnitInput {
  name: string;
}

export interface VehicleInput {
  licensePlate: string;
  vehicleType?: string | null;
  unitId?: Id | null;
}

export interface TeamMemberInput {
  name: string;
  rank?: string | null;
  position?: string | null;
}

export interface RepairIntakeInput {
  vehicleId: Id;
  startTime?: DateInput | null;
  repairReason?: RepairReason;
  initialCondition?: string | null;
  receivedBy?: string | null;
  senderPerson?: string | null;
}

export interface AssignMemberInput {
  repairOrderId: Id;
  memberId: Id;
  isLeader?: boolean;
  workDescription?: string | null;
}

export interface UpdateAssignmentInput {
  id: Id;
  repairOrderId: Id;
  isLeader?: boolean;
  workDescription?: string | null;
}

export interface MaterialInput {
  name: string;
  quantity: number;
  note?: string | null;
}

export interface AddMaterialInput extends MaterialInput {
  repairOrderId: Id;
}

export interface HandoverInput {
  exitTime?: DateInput | null;
  handoverPerson?: string | null;
  receiverPerson?: string | null;
  finalCondition?: string | null;
  notes?: string | null;
}

export type UpdateStatus =
  | "idle"
  | "checking"
  | "downloading"
  | "downloaded"
  | "up-to-date"
  | "error";

export interface UpdateState {
  supported: boolean;
  status: UpdateStatus;
  currentVersion: string;
  newVersion: string | null;
  error: string | null;
}

export type SessionUser = Result<typeof login>;

export interface Canceled {
  canceled: true;
}

export type PrintResult = { printed: true } | Canceled;

export type RestoreResult = Result<typeof restoreFrom> & { restarting: boolean };

export interface IpcContract {
  "auth:login": (credentials: LoginInput) => SessionUser;
  "auth:logout": () => boolean;
  "auth:session": () => SessionUser | null;
  "auth:change-password": (input: ChangePasswordInput) => boolean;

  "teamMember:list": (params?: ListParams) => Result<typeof teamMember.listTeamMembers>;
  "teamMember:create": (data: TeamMemberInput) => Result<typeof teamMember.createTeamMember>;
  "teamMember:get": (id: Id) => Result<typeof teamMember.getTeamMemberById>;
  "teamMember:update": (id: Id, data: TeamMemberInput) => Result<typeof teamMember.updateTeamMember>;
  "teamMember:delete": (id: Id) => Result<typeof teamMember.deleteTeamMember>;

  "unit:list": (params?: ListParams) => Result<typeof unit.listUnits>;
  "unit:create": (data: UnitInput) => Result<typeof unit.createUnit>;
  "unit:getById": (id: Id) => Result<typeof unit.getUnitById>;
  "unit:update": (id: Id, data: UnitInput) => Result<typeof unit.updateUnit>;
  "unit:delete": (id: Id) => Result<typeof unit.deleteUnit>;
  "unit:getAll": () => Result<typeof unit.getUnits>;

  "vehicle:list": (params?: ListParams) => Result<typeof vehicle.listVehicles>;
  "vehicle:create": (data: VehicleInput) => Result<typeof vehicle.createVehicle>;
  "vehicle:getById": (id: Id) => Result<typeof vehicle.getVehicleById>;
  "vehicle:update": (id: Id, data: Partial<VehicleInput>) => Result<typeof vehicle.updateVehicle>;
  "vehicle:delete": (id: Id) => Result<typeof vehicle.deleteVehicle>;

  "repair:create": (data: RepairIntakeInput) => Result<typeof repair.createVehicleIntake>;
  "repair:list": (params?: RepairListParams) => Result<typeof repair.listRepairOrders>;
  "repair:get": (id: Id) => Result<typeof repair.getRepairDetail>;
  "repair:updateStatus": (id: Id, status: RepairStatus) => Result<typeof repair.updateRepairStatus>;
  "repair:updateHandover": (id: Id, data: HandoverInput) => Result<typeof repair.updateHandover>;
  "repair:listTeamMembers": () => Result<typeof repair.listTeamMembers>;
  "repair:assignMember": (data: AssignMemberInput) => Result<typeof repair.assignTeamMember>;
  "repair:updateMember": (data: UpdateAssignmentInput) => Result<typeof repair.updateMember>;
  "repair:removeMember": (assignmentId: Id) => Result<typeof repair.removeTeamMember>;
  "repair:addMaterial": (data: AddMaterialInput) => Result<typeof repair.addMaterial>;
  "repair:updateMaterial": (id: Id, data: MaterialInput) => Result<typeof repair.updateMaterial>;
  "repair:removeMaterial": (id: Id) => Result<typeof repair.removeMaterial>;
  "repair:print": (id: Id) => PrintResult;
  "repair:exportPdf": (id: Id) => { path: string } | Canceled;
  "repair:getStats": () => Result<typeof getDashboardStats>;

  "report:get": (params: ReportParams) => Result<typeof getRepairReport>;
  "report:export": (params: ReportParams) => Result<typeof exportRepairReport> | Canceled;

  "backup:list": () => { dir: string; items: Result<typeof listBackups> };
  "backup:export": () => Result<typeof backupTo> | Canceled;
  "backup:restoreFromFile": () => RestoreResult | Canceled;
  "backup:restoreStored": (name: string) => RestoreResult;
  "backup:delete": (name: string) => boolean;
  "backup:openFolder": () => boolean;

  "update:getState": () => UpdateState;
  "update:check": () => UpdateState;
  "update:install": () => boolean;
}

export interface IpcEvents {
  "update:state": UpdateState;
}

export type Channel = keyof IpcContract;
export type PublicChannel = "auth:login" | "auth:logout" | "auth:session";
export type ChannelArgs<C extends Channel> = Parameters<IpcContract[C]>;
export type ChannelResult<C extends Channel> = ReturnType<IpcContract[C]>;

export type IpcErrorCode = "UNAUTHENTICATED" | "FORBIDDEN";

export type IpcResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: IpcErrorCode };
