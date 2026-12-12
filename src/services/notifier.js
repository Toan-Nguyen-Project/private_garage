import { app, Notification } from "electron";

let onClick = () => {};

// Giữ tham chiếu để thông báo không bị thu gom rác trước khi người dùng bấm.
const active = new Set();

export function initNotifier(handleClick) {
  onClick = handleClick;

  // Windows chỉ hiện toast khi tiến trình có AppUserModelID. Bản cài đặt được
  // Electron tự gán theo shortcut của Squirrel, còn bản dev phải gán tay.
  if (process.platform === "win32" && !app.isPackaged) {
    app.setAppUserModelId(process.execPath);
  }
}

export function notify(title, body) {
  if (!Notification.isSupported()) return;

  const notification = new Notification({ title, body });
  const release = () => active.delete(notification);

  notification.on("click", () => {
    release();
    onClick();
  });
  notification.on("close", release);
  notification.on("failed", release);

  active.add(notification);
  notification.show();
}
