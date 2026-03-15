import { contextBridge, ipcRenderer } from "electron";
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
contextBridge.exposeInMainWorld("api", {
  login: (data) => ipcRenderer.invoke("auth:login", data),
  getUserById: (id) => ipcRenderer.invoke("auth:getUserById", id),
  // user: {
  //   list: (params) => ipcRenderer.invoke("user:list", params),
  //   create: (data) => ipcRenderer.invoke("user:create", data),
  //   detail: (id) => ipcRenderer.invoke("user:detail", id),
  //   update: (id, data) => ipcRenderer.invoke("user:update", id, data),
  //   delete: (id) => ipcRenderer.invoke("user:delete", id),

  //   changePassword: (id, oldPassword, newPassword) =>
  //     ipcRenderer.invoke("user:changePassword", id, oldPassword, newPassword),
  // },

  teamMember: {
    list: (params) => ipcRenderer.invoke("teamMember:list", params),
    create: (data) => ipcRenderer.invoke("teamMember:create", data),
    get: (id) => ipcRenderer.invoke("teamMember:get", id),
    update: (id, data) => ipcRenderer.invoke("teamMember:update", { id, data }),
    delete: (id) => ipcRenderer.invoke("teamMember:delete", id),
  },
  material: {
    create: (data) => ipcRenderer.invoke("material:create", data),

    list: (params) => ipcRenderer.invoke("material:list", params),

    getById: (id) => ipcRenderer.invoke("material:getById", id),

    update: (id, data) => ipcRenderer.invoke("material:update", id, data),

    delete: (id) => ipcRenderer.invoke("material:delete", id),

    import: (data) => ipcRenderer.invoke("material:import", data),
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
    getAll: () => ipcRenderer.invoke("vehicle:getAll"),
  },
  repair: {
    updateMember: (data) => ipcRenderer.invoke("repair:updateMember", data),
    getHistory: (id) => ipcRenderer.invoke("repair:getHistory", id),
    createIntake: (data) => ipcRenderer.invoke("repair:createIntake", data),

    list: (params) => ipcRenderer.invoke("repair:list", params),

    getDetail: (id) => ipcRenderer.invoke("repair:getDetail", id),

    complete: (id, payload) =>
      ipcRenderer.invoke("repair:complete", id, payload),

    updateStatus: (repairId, status, note, userId) =>
      ipcRenderer.invoke("repair:updateStatus", repairId, status, note, userId),

    /*
  |--------------------------------------------------------------------------
  | TEAM
  |--------------------------------------------------------------------------
  */

    listTeamMembers: () => ipcRenderer.invoke("repair:listTeamMembers"),

    assignMember: (payload) =>
      ipcRenderer.invoke("repair:assignMember", payload),

    removeMember: (id) => ipcRenderer.invoke("repair:removeMember", id),

    /*
  |--------------------------------------------------------------------------
  | REQUIRED MATERIAL
  |--------------------------------------------------------------------------
  */

    addRequiredMaterial: (payload) =>
      ipcRenderer.invoke("repair:addRequiredMaterial", payload),

    updateRequiredMaterialStatus: (data) =>
      ipcRenderer.invoke("repair:updateRequiredMaterialStatus", data),

    removeRequiredMaterial: (id) =>
      ipcRenderer.invoke("repair:removeRequiredMaterial", id),

    /*
  |--------------------------------------------------------------------------
  | USED MATERIAL
  |--------------------------------------------------------------------------
  */

    addMaterialUsed: (payload) =>
      ipcRenderer.invoke("repair:addMaterialUsed", payload),

    removeUsedMaterial: (id) =>
      ipcRenderer.invoke("repair:removeUsedMaterial", id),

    /*
  |--------------------------------------------------------------------------
  | MATERIALS
  |--------------------------------------------------------------------------
  */

    listMaterials: () => ipcRenderer.invoke("repair:listMaterials"),
  },
});
