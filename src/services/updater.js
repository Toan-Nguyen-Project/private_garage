import { app, autoUpdater, BrowserWindow } from "electron";
import { notify } from "./notifier";

// Phải khớp với `publishers` trong forge.config.js.
const REPOSITORY = "Toan-Nguyen-Project/private_garage";

const FIRST_CHECK_DELAY = 10 * 1000;
const CHECK_INTERVAL = 4 * 60 * 60 * 1000;

export const UPDATE_STATE_CHANNEL = "update:state";

const supported = app.isPackaged && process.platform === "win32";

const state = {
  supported,
  // idle | checking | downloading | downloaded | up-to-date | error
  status: "idle",
  currentVersion: app.getVersion(),
  newVersion: null,
  error: null,
};

export function getUpdateState() {
  return { ...state };
}

function setState(patch) {
  Object.assign(state, patch);

  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.webContents.send(UPDATE_STATE_CHANNEL, getUpdateState());
    }
  }
}

function isBusy() {
  return ["checking", "downloading", "downloaded"].includes(state.status);
}

export function checkForUpdates() {
  if (!supported) {
    throw new Error("Chỉ kiểm tra cập nhật được trên bản cài đặt cho Windows");
  }

  if (!isBusy()) autoUpdater.checkForUpdates();

  return getUpdateState();
}

export function installUpdate() {
  if (state.status !== "downloaded") {
    throw new Error("Chưa có bản cập nhật nào được tải về");
  }

  // Chờ phản hồi IPC về tới giao diện rồi mới đóng ứng dụng.
  setTimeout(() => autoUpdater.quitAndInstall(), 300);

  return true;
}

export function initAutoUpdater() {
  if (!supported) return;

  autoUpdater.setFeedURL({
    url: `https://update.electronjs.org/${REPOSITORY}/${process.platform}-${process.arch}/${app.getVersion()}`,
  });

  autoUpdater.on("checking-for-update", () => {
    setState({ status: "checking", error: null });
  });

  autoUpdater.on("update-available", () => {
    setState({ status: "downloading" });
  });

  autoUpdater.on("update-not-available", () => {
    setState({ status: "up-to-date" });
  });

  autoUpdater.on("update-downloaded", (_event, _releaseNotes, releaseName) => {
    setState({
      status: "downloaded",
      newVersion: (releaseName || "").replace(/^v/i, "") || null,
    });

    // Đang dùng ứng dụng thì nút "Có bản mới" trên thanh tiêu đề đã đủ.
    if (!BrowserWindow.getFocusedWindow()) {
      notify(
        `Đã tải xong bản cập nhật ${state.newVersion ?? ""}`.trim(),
        "Bấm để mở ứng dụng rồi khởi động lại để cập nhật.",
      );
    }
  });

  autoUpdater.on("error", (err) => {
    console.error("Auto update failed:", err);

    if (state.status === "downloaded") return;

    setState({
      status: "error",
      error: "Không kiểm tra được bản cập nhật. Vui lòng kiểm tra kết nối mạng.",
    });
  });

  const check = () => {
    try {
      checkForUpdates();
    } catch (err) {
      console.error("Auto update failed:", err);
    }
  };

  // Ở lần chạy đầu ngay sau khi cài, Squirrel còn giữ khóa thư mục cài đặt
  // nên kiểm tra sẽ lỗi; để lần kiểm tra định kỳ lo.
  if (!process.argv.includes("--squirrel-firstrun")) {
    setTimeout(check, FIRST_CHECK_DELAY);
  }

  setInterval(check, CHECK_INTERVAL);
}
