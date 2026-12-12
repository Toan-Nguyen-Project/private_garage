import { contextBridge, ipcRenderer } from "electron";
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
contextBridge.exposeInMainWorld("api", {
  login: (data) => ipcRenderer.invoke("auth:login", data),
  changePassword: (data) => ipcRenderer.invoke("auth:change-password", data),
  logout: () => ipcRenderer.invoke("auth:logout"),
  getSession: () => ipcRenderer.invoke("auth:session"),

  teamMember: {
    list: (params) => ipcRenderer.invoke("teamMember:list", params),
    create: (data) => ipcRenderer.invoke("teamMember:create", data),
    get: (id) => ipcRenderer.invoke("teamMember:get", id),
    update: (id, data) => ipcRenderer.invoke("teamMember:update", { id, data }),
    delete: (id) => ipcRenderer.invoke("teamMember:delete", id),
  },
  unit: {
    list: (params) => ipcRenderer.invoke("unit:list", params),
    create: (data) => ipcRenderer.invoke("unit:create", data),
    getById: (id) => ipcRenderer.invoke("unit:getById", id),
    update: (id, data) => ipcRenderer.invoke("unit:update", id, data),
    delete: (id) => ipcRenderer.invoke("unit:delete", id),
    getAll: () => ipcRenderer.invoke("unit:getAll"),
  },
  vehicle: {
    list: (params) => ipcRenderer.invoke("vehicle:list", params),
    create: (data) => ipcRenderer.invoke("vehicle:create", data),
    getById: (id) => ipcRenderer.invoke("vehicle:getById", id),
    update: (id, data) => ipcRenderer.invoke("vehicle:update", id, data),
    delete: (id) => ipcRenderer.invoke("vehicle:delete", id),
  },
  repair: {
    create: (data) => ipcRenderer.invoke("repair:create", data),

    list: (params) => ipcRenderer.invoke("repair:list", params),

    get: (id) => ipcRenderer.invoke("repair:get", id),

    updateStatus: (repairId, status) =>
      ipcRenderer.invoke("repair:updateStatus", repairId, status),

    listTeamMembers: () => ipcRenderer.invoke("repair:listTeamMembers"),

    assignMember: (payload) =>
      ipcRenderer.invoke("repair:assignMember", payload),

    removeMember: (id) => ipcRenderer.invoke("repair:removeMember", id),

    updateMember: (data) => ipcRenderer.invoke("repair:updateMember", data),

    addMaterial: (data) => ipcRenderer.invoke("repair:addMaterial", data),

    updateMaterial: (id, data) =>
      ipcRenderer.invoke("repair:updateMaterial", id, data),

    removeMaterial: (id) => ipcRenderer.invoke("repair:removeMaterial", id),

    updateHandover: (id, payload) =>
      ipcRenderer.invoke("repair:updateHandover", id, payload),
  },
  dashboard: {
    getStats: () => ipcRenderer.invoke("repair:getStats"),
  },
  report: {
    get: (params) => ipcRenderer.invoke("report:get", params),
    export: (params) => ipcRenderer.invoke("report:export", params),
  },
  backup: {
    list: () => ipcRenderer.invoke("backup:list"),
    export: () => ipcRenderer.invoke("backup:export"),
    restoreFromFile: () => ipcRenderer.invoke("backup:restoreFromFile"),
    restoreStored: (name) => ipcRenderer.invoke("backup:restoreStored", name),
    delete: (name) => ipcRenderer.invoke("backup:delete", name),
    openFolder: () => ipcRenderer.invoke("backup:openFolder"),
  },
  update: {
    getState: () => ipcRenderer.invoke("update:getState"),
    check: () => ipcRenderer.invoke("update:check"),
    install: () => ipcRenderer.invoke("update:install"),
    onState: (callback) => {
      const listener = (_event, state) => callback(state);
      ipcRenderer.on("update:state", listener);
      return () => ipcRenderer.removeListener("update:state", listener);
    },
  },
});
