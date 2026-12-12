import { BrowserWindow } from "electron";

// Trang in được dựng trong một cửa sổ ẩn riêng: không preload, không chạy script,
// nên nội dung phiếu không thể chạm tới window.api.
async function withPrintWindow(html, task) {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      javascript: false,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    return await task(win.webContents);
  } finally {
    if (!win.isDestroyed()) win.destroy();
  }
}

export function renderPdf(html) {
  return withPrintWindow(html, (contents) =>
    contents.printToPDF({ pageSize: "A4", printBackground: true, preferCSSPageSize: true }),
  );
}

export function printHtml(html) {
  return withPrintWindow(
    html,
    (contents) =>
      new Promise((resolve, reject) => {
        contents.print({ silent: false, printBackground: true }, (success, reason) => {
          if (success) return resolve({ printed: true });

          // Electron báo "cancelled" (Windows/Linux) hoặc "canceled" (macOS) khi người dùng đóng hộp thoại in.
          if (!reason || /cancel/i.test(reason)) return resolve({ canceled: true });

          reject(new Error(`Không in được: ${reason}`));
        });
      }),
  );
}
