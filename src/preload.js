import { contextBridge, ipcRenderer } from "electron";
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
contextBridge.exposeInMainWorld("api", {
  login: (data) => ipcRenderer.invoke("auth:login", data),
  getUserById: (id) => ipcRenderer.invoke("auth:getUserById", id),

  // material: {
  //   list: (params) => ipcRenderer.invoke("material:list", params),
  //   create: (data) => ipcRenderer.invoke("material:create", data),
  //   getById: (id) => ipcRenderer.invoke("material:getById", id),
  //   update: (id, data) => ipcRenderer.invoke("material:update", { id, data }),
  //   delete: (id) => ipcRenderer.invoke("material:delete", id),
  // },

  // vehicle: {
  //   create: (payload) => ipcRenderer.invoke("vehicle:create", payload),
  //   list: (params) => ipcRenderer.invoke("vehicle:list", params),
  //   getById: (id) => ipcRenderer.invoke("vehicle:getById", id),
  //   update: (id, payload) => ipcRenderer.invoke("vehicle:update", id, payload),
  //   delete: (id) => ipcRenderer.invoke("vehicle:delete", id),
  //   getVehicles: () => ipcRenderer.invoke("vehicle:getVehicles"),
  // },

  // repair: {
  //   createVehicleIntake: (payload) =>
  //     ipcRenderer.invoke("repair:createVehicleIntake", payload),
  //   list: (params) => ipcRenderer.invoke("repair:list", params),
  //   getRepairDetail: (id) => ipcRenderer.invoke("repair:getRepairDetail", id),
  //   completeRepair: (id, payload) =>
  //     ipcRenderer.invoke("repair:completeRepair", id, payload),
  // },

  // user: {
  //   list: (params) => ipcRenderer.invoke("user:list", params),
  //   create: (data) => ipcRenderer.invoke("user:create", data),
  //   detail: (id) => ipcRenderer.invoke("user:detail", id),
  //   update: (id, data) => ipcRenderer.invoke("user:update", id, data),
  //   delete: (id) => ipcRenderer.invoke("user:delete", id),

  //   changePassword: (id, oldPassword, newPassword) =>
  //     ipcRenderer.invoke("user:changePassword", id, oldPassword, newPassword),
  // },

  // team: {
  //   create: (payload) => ipcRenderer.invoke("team:create", payload),

  //   list: (params) => ipcRenderer.invoke("team:list", params),

  //   getById: (id) => ipcRenderer.invoke("team:getById", id),

  //   update: (id, payload) => ipcRenderer.invoke("team:update", id, payload),

  //   delete: (id) => ipcRenderer.invoke("team:delete", id),
  // },

  // teamMember: {
  //   list: (teamId) => ipcRenderer.invoke("teamMember:list", teamId),

  //   add: (payload) => ipcRenderer.invoke("teamMember:add", payload),

  //   remove: (payload) => ipcRenderer.invoke("teamMember:remove", payload),
  // },

  // repairTask: {
  //   create: (payload) => ipcRenderer.invoke("repairTask:create", payload),

  //   update: (id, payload) =>
  //     ipcRenderer.invoke("repairTask:update", id, payload),

  //   delete: (id) => ipcRenderer.invoke("repairTask:delete", id),

  //   list: (params) => ipcRenderer.invoke("repairTask:list", params),
  // },

  // repairTaskMaterial: {
  //   add: (data) => ipcRenderer.invoke("repairTaskMaterial:add", data),

  //   remove: (id) => ipcRenderer.invoke("repairTaskMaterial:remove", id),

  //   list: (params) => ipcRenderer.invoke("repairTaskMaterial:list", params),

  //   listByRepair: (params) =>
  //     ipcRenderer.invoke("repairTaskMaterial:listByRepair", params),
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
    /*
    |--------------------------------------------------------------------------
    | LIST
    |--------------------------------------------------------------------------
    */

    list: (params) => ipcRenderer.invoke("repair:list", params),

    /*
    |--------------------------------------------------------------------------
    | CREATE INTAKE
    |--------------------------------------------------------------------------
    */

    createIntake: (data) => ipcRenderer.invoke("repair:createIntake", data),

    /*
    |--------------------------------------------------------------------------
    | GET DETAIL
    |--------------------------------------------------------------------------
    */

    getDetail: (id) => ipcRenderer.invoke("repair:getDetail", id),

    /*
    |--------------------------------------------------------------------------
    | COMPLETE
    |--------------------------------------------------------------------------
    */

    complete: (id, payload) =>
      ipcRenderer.invoke("repair:complete", id, payload),

    /*
    |--------------------------------------------------------------------------
    | ASSIGN MEMBER
    |--------------------------------------------------------------------------
    */

    assignMember: (payload) =>
      ipcRenderer.invoke("repair:assignMember", payload),

    /*
    |--------------------------------------------------------------------------
    | ADD REQUIRED MATERIAL
    |--------------------------------------------------------------------------
    */

    addRequiredMaterial: (payload) =>
      ipcRenderer.invoke("repair:addRequiredMaterial", payload),

    /*
    |--------------------------------------------------------------------------
    | ADD MATERIAL USED
    |--------------------------------------------------------------------------
    */

    addMaterialUsed: (payload) =>
      ipcRenderer.invoke("repair:addMaterialUsed", payload),

    /*
    |--------------------------------------------------------------------------
    | UPDATE STATUS
    |--------------------------------------------------------------------------
    */

    updateStatus: (repairId, status, note, userId) =>
      ipcRenderer.invoke("repair:updateStatus", repairId, status, note, userId),
  },
});
