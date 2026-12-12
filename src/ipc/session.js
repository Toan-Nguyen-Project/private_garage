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

// Listener trả về dữ liệu hoặc ném Error; mọi kênh đều phản hồi
// { ok: true, data } hoặc { ok: false, error } nên invoke() không bao giờ reject.
async function respond(listener, event, args) {
  try {
    return { ok: true, data: await listener(event, ...args) };
  } catch (err) {
    return { ok: false, error: err?.message || "Đã xảy ra lỗi không xác định" };
  }
}

export function required(value, label = "dữ liệu") {
  if (value === undefined || value === null || value === "") {
    throw new Error(`Thiếu ${label}`);
  }

  return value;
}

export function handlePublic(channel, listener) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    return respond(listener, event, args);
  });
}

export function handle(channel, listener) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    if (!sessions.has(event.sender.id)) return UNAUTHENTICATED;
    return respond(listener, event, args);
  });
}
