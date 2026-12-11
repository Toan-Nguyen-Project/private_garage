import { changePassword, getUserById, login } from "../services/auth.js";
import {
  endSession,
  getSessionUser,
  handle,
  handlePublic,
  startSession,
} from "./session.js";

export function registerAuthIPC() {
  handlePublic("auth:login", async (event, data) => {
    try {
      const user = await login(data?.username, data?.password);
      startSession(event, user);
      return { ok: true, user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  handlePublic("auth:logout", async (event) => {
    endSession(event);
    return { ok: true };
  });

  handlePublic("auth:session", async (event) => {
    return { ok: true, user: getSessionUser(event) };
  });

  handle("auth:getUserById", async (_, userId) => {
    try {
      return await getUserById(userId);
    } catch (err) {
      return null;
    }
  });

  handle("auth:change-password", async (event, payload) => {
    try {
      const { currentPassword, newPassword } = payload || {};
      const { id } = getSessionUser(event);

      await changePassword(id, currentPassword, newPassword);
      endSession(event);

      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
}
