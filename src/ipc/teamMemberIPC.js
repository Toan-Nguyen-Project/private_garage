import { ipcMain } from "electron";

import {
  listTeamMembers,
  createTeamMember,
  getTeamMemberById,
  updateTeamMember,
  deleteTeamMember,
} from "../services/teamMember.js";

export function registerTeamMemberIpc() {
  ipcMain.handle("teamMember:list", async (_, params) => {
    try {
      const data = await listTeamMembers(params);
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("teamMember:create", async (_, payload) => {
    try {
      const data = await createTeamMember(payload);
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("teamMember:get", async (_, id) => {
    try {
      const data = await getTeamMemberById(id);
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("teamMember:update", async (_, { id, data }) => {
    try {
      const result = await updateTeamMember(id, data);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("teamMember:delete", async (_, id) => {
    try {
      const result = await deleteTeamMember(id);
      return { ok: true, data: result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
}
