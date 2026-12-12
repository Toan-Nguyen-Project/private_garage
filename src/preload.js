import { contextBridge, ipcRenderer } from "electron";

const UNAUTHENTICATED = "UNAUTHENTICATED";
const unauthenticatedListeners = new Set();

// Mọi lời gọi xuống main process đi qua đây để bắt phiên đăng nhập hết hạn ở một chỗ.
async function call(channel, ...args) {
  const res = await ipcRenderer.invoke(channel, ...args);

  if (res?.code === UNAUTHENTICATED) {
    for (const listener of unauthenticatedListeners) listener();
  }

  return res;
}

contextBridge.exposeInMainWorld("api", {
  login: (data) => call("auth:login", data),
  changePassword: (data) => call("auth:change-password", data),
  logout: () => call("auth:logout"),
  getSession: () => call("auth:session"),
  onUnauthenticated: (callback) => {
    unauthenticatedListeners.add(callback);
    return () => unauthenticatedListeners.delete(callback);
  },

  teamMember: {
    list: (params) => call("teamMember:list", params),
    create: (data) => call("teamMember:create", data),
    get: (id) => call("teamMember:get", id),
    update: (id, data) => call("teamMember:update", id, data),
    delete: (id) => call("teamMember:delete", id),
  },
  unit: {
    list: (params) => call("unit:list", params),
    create: (data) => call("unit:create", data),
    getById: (id) => call("unit:getById", id),
    update: (id, data) => call("unit:update", id, data),
    delete: (id) => call("unit:delete", id),
    getAll: () => call("unit:getAll"),
  },
  vehicle: {
    list: (params) => call("vehicle:list", params),
    create: (data) => call("vehicle:create", data),
    getById: (id) => call("vehicle:getById", id),
    update: (id, data) => call("vehicle:update", id, data),
    delete: (id) => call("vehicle:delete", id),
  },
  repair: {
    create: (data) => call("repair:create", data),

    list: (params) => call("repair:list", params),

    get: (id) => call("repair:get", id),

    updateStatus: (repairId, status) =>
      call("repair:updateStatus", repairId, status),

    listTeamMembers: () => call("repair:listTeamMembers"),

    assignMember: (payload) =>
      call("repair:assignMember", payload),

    removeMember: (id) => call("repair:removeMember", id),

    updateMember: (data) => call("repair:updateMember", data),

    addMaterial: (data) => call("repair:addMaterial", data),

    updateMaterial: (id, data) =>
      call("repair:updateMaterial", id, data),

    removeMaterial: (id) => call("repair:removeMaterial", id),

    updateHandover: (id, payload) =>
      call("repair:updateHandover", id, payload),

    print: (id) => call("repair:print", id),

    exportPdf: (id) => call("repair:exportPdf", id),
  },
  dashboard: {
    getStats: () => call("repair:getStats"),
  },
  report: {
    get: (params) => call("report:get", params),
    export: (params) => call("report:export", params),
  },
  backup: {
    list: () => call("backup:list"),
    export: () => call("backup:export"),
    restoreFromFile: () => call("backup:restoreFromFile"),
    restoreStored: (name) => call("backup:restoreStored", name),
    delete: (name) => call("backup:delete", name),
    openFolder: () => call("backup:openFolder"),
  },
  update: {
    getState: () => call("update:getState"),
    check: () => call("update:check"),
    install: () => call("update:install"),
    onState: (callback) => {
      const listener = (_event, state) => callback(state);
      ipcRenderer.on("update:state", listener);
      return () => ipcRenderer.removeListener("update:state", listener);
    },
  },
});
