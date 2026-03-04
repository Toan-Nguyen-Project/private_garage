import { contextBridge, ipcRenderer } from "electron";
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
contextBridge.exposeInMainWorld("api", {
  login: (data) => ipcRenderer.invoke("auth:login", data),
  getUserById: (id) => ipcRenderer.invoke("auth:getUserById", id),

  material: {
    list: (params) => ipcRenderer.invoke("material:list", params),
    create: (data) => ipcRenderer.invoke("material:create", data),
    // getById: (id) => ipcRenderer.invoke("material:getById", id),
    // update: (id, data) => ipcRenderer.invoke("material:update", { id, data }),
    // delete: (id) => ipcRenderer.invoke("material:delete", id),
  },
});
