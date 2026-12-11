import { ipcMain } from "electron";

const sessions = new Map();

const UNAUTHENTICATED = {
  ok: false,
  code: "UNAUTHENTICATED",
  error: "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.",
};

const FORBIDDEN = {
  ok: false,
  code: "FORBIDDEN",
  error: "Yêu cầu không hợp lệ",
};

function isTrustedSender(event) {
  return Boolean(event.senderFrame) && event.senderFrame === event.sender.mainFrame;
}

export function getSessionUser(event) {
  return sessions.get(event.sender.id) ?? null;
}

export function startSession(event, user) {
  const { sender } = event;

  if (!sessions.has(sender.id)) {
    sender.once("destroyed", () => sessions.delete(sender.id));
  }

  sessions.set(sender.id, user);
}

export function endSession(event) {
  sessions.delete(event.sender.id);
}

export function handlePublic(channel, listener) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    return listener(event, ...args);
  });
}

export function handle(channel, listener) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    if (!sessions.has(event.sender.id)) return UNAUTHENTICATED;
    return listener(event, ...args);
  });
}
