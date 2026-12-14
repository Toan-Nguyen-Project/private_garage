import { ipcMain, type IpcMainInvokeEvent } from "electron";
import type {
  Channel,
  ChannelArgs,
  ChannelResult,
  IpcResponse,
  PublicChannel,
  SessionUser,
} from "../shared/ipcContract.ts";

// Kiểu tham số chỉ mô tả lời gọi từ preload; dữ liệu thật vẫn đến từ renderer
// nên các giá trị bắt buộc phải được kiểm tra lúc chạy bằng required().
type Listener<C extends Channel> = (
  event: IpcMainInvokeEvent,
  ...args: ChannelArgs<C>
) => ChannelResult<C> | Promise<ChannelResult<C>>;

type AnyListener = (event: IpcMainInvokeEvent, ...args: any[]) => unknown;

const sessions = new Map<number, SessionUser>();

const UNAUTHENTICATED = {
  ok: false,
  code: "UNAUTHENTICATED",
  error: "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.",
} as const satisfies IpcResponse<never>;

const FORBIDDEN = {
  ok: false,
  code: "FORBIDDEN",
  error: "Yêu cầu không hợp lệ",
} as const satisfies IpcResponse<never>;

function isTrustedSender(event: IpcMainInvokeEvent): boolean {
  return Boolean(event.senderFrame) && event.senderFrame === event.sender.mainFrame;
}

export function getSessionUser(event: IpcMainInvokeEvent): SessionUser | null {
  return sessions.get(event.sender.id) ?? null;
}

export function startSession(event: IpcMainInvokeEvent, user: SessionUser): void {
  const { sender } = event;

  if (!sessions.has(sender.id)) {
    sender.once("destroyed", () => sessions.delete(sender.id));
  }

  sessions.set(sender.id, user);
}

export function endSession(event: IpcMainInvokeEvent): void {
  sessions.delete(event.sender.id);
}

async function respond(
  listener: AnyListener,
  event: IpcMainInvokeEvent,
  args: unknown[],
): Promise<IpcResponse<unknown>> {
  try {
    return { ok: true, data: await listener(event, ...args) };
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    return { ok: false, error: message || "Đã xảy ra lỗi không xác định" };
  }
}

export function required<T>(value: T | null | undefined | "", label = "dữ liệu"): T {
  if (value === undefined || value === null || value === "") {
    throw new Error(`Thiếu ${label}`);
  }

  return value;
}

export function handlePublic<C extends PublicChannel>(channel: C, listener: Listener<C>): void {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    return respond(listener, event, args);
  });
}

export function handle<C extends Channel>(channel: C, listener: Listener<C>): void {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) return FORBIDDEN;
    if (!sessions.has(event.sender.id)) return UNAUTHENTICATED;
    return respond(listener, event, args);
  });
}
