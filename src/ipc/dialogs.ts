import {
  BrowserWindow,
  dialog,
  type IpcMainInvokeEvent,
  type OpenDialogOptions,
  type SaveDialogOptions,
} from "electron";
import type { Canceled } from "../shared/ipcContract.ts";

export const CANCELED: Canceled = { canceled: true };

export async function askSavePath(
  event: IpcMainInvokeEvent,
  options: SaveDialogOptions,
): Promise<string | null> {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePath } = win
    ? await dialog.showSaveDialog(win, options)
    : await dialog.showSaveDialog(options);

  return canceled || !filePath ? null : filePath;
}

export async function askOpenPath(
  event: IpcMainInvokeEvent,
  options: OpenDialogOptions,
): Promise<string | null> {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePaths } = win
    ? await dialog.showOpenDialog(win, options)
    : await dialog.showOpenDialog(options);

  return canceled || filePaths.length === 0 ? null : filePaths[0];
}
