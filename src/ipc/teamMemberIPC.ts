import { handle, required } from "./session.ts";
import {
  listTeamMembers,
  createTeamMember,
  getTeamMemberById,
  updateTeamMember,
  deleteTeamMember,
} from "../services/teamMember.js";

export function registerTeamMemberIpc(): void {
  handle("teamMember:list", (_, params) => listTeamMembers(params));
  handle("teamMember:create", (_, payload) => createTeamMember(payload));
  handle("teamMember:get", (_, id) => getTeamMemberById(id));
  handle("teamMember:update", (_, id, data) =>
    updateTeamMember(required(id, "mã thợ sửa chữa"), required(data)),
  );
  handle("teamMember:delete", (_, id) => deleteTeamMember(id));
}
