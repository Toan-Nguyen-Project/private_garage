import { changePassword, login } from "../services/auth.js";
import {
  endSession,
  getSessionUser,
  handle,
  handlePublic,
  startSession,
} from "./session.js";

export function registerAuthIPC() {
  handlePublic("auth:login", async (event, data) => {
    const user = await login(data?.username, data?.password);
    startSession(event, user);
    return user;
  });

  handlePublic("auth:logout", (event) => {
    endSession(event);
    return true;
  });

  handlePublic("auth:session", (event) => getSessionUser(event));

  handle("auth:change-password", async (event, payload) => {
    const { currentPassword, newPassword } = payload || {};
    const { id } = getSessionUser(event);

    await changePassword(id, currentPassword, newPassword);
    endSession(event);

    return true;
  });
}
