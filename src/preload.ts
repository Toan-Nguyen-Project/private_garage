import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import type {
  Channel,
  ChannelArgs,
  ChannelResult,
  IpcEvents,
  IpcResponse,
} from "./shared/ipcContract.ts";

const unauthenticatedListeners = new Set<() => void>();

async function call<C extends Channel>(
  channel: C,
  ...args: ChannelArgs<C>
): Promise<IpcResponse<ChannelResult<C>>> {
  const res: IpcResponse<ChannelResult<C>> = await ipcRenderer.invoke(channel, ...args);

  if (!res.ok && res.code === "UNAUTHENTICATED") {
    for (const listener of unauthenticatedListeners) listener();
  }

  return res;
}

function invoker<C extends Channel>(channel: C) {
  return (...args: ChannelArgs<C>) => call(channel, ...args);
}

function subscribe<E extends keyof IpcEvents>(
  event: E,
  callback: (payload: IpcEvents[E]) => void,
): () => void {
  const listener = (_event: IpcRendererEvent, payload: IpcEvents[E]) => callback(payload);
  ipcRenderer.on(event, listener);
  return () => {
    ipcRenderer.removeListener(event, listener);
  };
}

const api = {
  login: invoker("auth:login"),
  changePassword: invoker("auth:change-password"),
  logout: invoker("auth:logout"),
  getSession: invoker("auth:session"),
  onUnauthenticated(callback: () => void): () => void {
    unauthenticatedListeners.add(callback);
    return () => {
      unauthenticatedListeners.delete(callback);
    };
  },

  teamMember: {
    list: invoker("teamMember:list"),
    create: invoker("teamMember:create"),
    get: invoker("teamMember:get"),
    update: invoker("teamMember:update"),
    delete: invoker("teamMember:delete"),
  },
  unit: {
    list: invoker("unit:list"),
    create: invoker("unit:create"),
    getById: invoker("unit:getById"),
    update: invoker("unit:update"),
    delete: invoker("unit:delete"),
    getAll: invoker("unit:getAll"),
  },
  vehicle: {
    list: invoker("vehicle:list"),
    create: invoker("vehicle:create"),
    getById: invoker("vehicle:getById"),
    update: invoker("vehicle:update"),
    delete: invoker("vehicle:delete"),
  },
  repair: {
    create: invoker("repair:create"),
    list: invoker("repair:list"),
    get: invoker("repair:get"),
    updateStatus: invoker("repair:updateStatus"),
    listTeamMembers: invoker("repair:listTeamMembers"),
    assignMember: invoker("repair:assignMember"),
    removeMember: invoker("repair:removeMember"),
    updateMember: invoker("repair:updateMember"),
    addMaterial: invoker("repair:addMaterial"),
    updateMaterial: invoker("repair:updateMaterial"),
    removeMaterial: invoker("repair:removeMaterial"),
    updateHandover: invoker("repair:updateHandover"),
    print: invoker("repair:print"),
    exportPdf: invoker("repair:exportPdf"),
  },
  dashboard: {
    getStats: invoker("repair:getStats"),
  },
  report: {
    get: invoker("report:get"),
    export: invoker("report:export"),
  },
  backup: {
    list: invoker("backup:list"),
    export: invoker("backup:export"),
    restoreFromFile: invoker("backup:restoreFromFile"),
    restoreStored: invoker("backup:restoreStored"),
    delete: invoker("backup:delete"),
    openFolder: invoker("backup:openFolder"),
  },
  update: {
    getState: invoker("update:getState"),
    check: invoker("update:check"),
    install: invoker("update:install"),
    onState: (callback: (state: IpcEvents["update:state"]) => void) =>
      subscribe("update:state", callback),
  },
};

export type Api = typeof api;

contextBridge.exposeInMainWorld("api", api);
