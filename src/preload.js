import { contextBridge, ipcRenderer } from "electron";
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
contextBridge.exposeInMainWorld("api", {
  login: (data) => ipcRenderer.invoke("auth:login", data),
  getUserById: (id) => ipcRenderer.invoke("auth:getUserById", id),

  material: {
    list: (params) => ipcRenderer.invoke("material:list", params),
    create: (data) => ipcRenderer.invoke("material:create", data),
    getById: (id) => ipcRenderer.invoke("material:getById", id),
    update: (id, data) => ipcRenderer.invoke("material:update", { id, data }),
    delete: (id) => ipcRenderer.invoke("material:delete", id),
  },

  vehicle: {
    create: (payload) => ipcRenderer.invoke("vehicle:create", payload),
    list: (params) => ipcRenderer.invoke("vehicle:list", params),
    getById: (id) => ipcRenderer.invoke("vehicle:getById", id),
    update: (id, payload) => ipcRenderer.invoke("vehicle:update", id, payload),
    delete: (id) => ipcRenderer.invoke("vehicle:delete", id),
    getVehicles: () => ipcRenderer.invoke("vehicle:getVehicles"),
  },

  repair: {
    createVehicleIntake: (payload) =>
      ipcRenderer.invoke("repair:createVehicleIntake", payload),
    list: (params) => ipcRenderer.invoke("repair:list", params),
    getRepairDetail: (id) => ipcRenderer.invoke("repair:getRepairDetail", id),
  },
});
