import db from "../db/db.js";
import {
  repairOrders,
  vehicles,
  repairTasks,
  repairTeams,
  repairTaskMaterials,
  materials,
} from "../db/schema.js";

import { asc, desc, like, eq, sql, and, ne } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| CREATE VEHICLE INTAKE
|--------------------------------------------------------------------------
*/
export async function createVehicleIntake(data) {
  const [result] = await db
    .insert(repairOrders)
    .values({
      vehicleId: data.vehicleId,

      entryTime: data.entryTime ? new Date(data.entryTime) : undefined,

      status: "pending",

      reason: data.reason,

      initialCondition: data.initialCondition,

      entryCommander: data.entryCommander.trim(),
      entryDeliverer: data.entryDeliverer.trim(),
    })
    .returning();

  return { id: result.id };
}

/*
|--------------------------------------------------------------------------
| LIST REPAIR ORDERS
|--------------------------------------------------------------------------
*/
export async function listRepairOrders({
  page = 1,
  pageSize = 10,
  sortField = "entryTime",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    id: repairOrders.id,
    entryTime: repairOrders.entryTime,
    status: repairOrders.status,
    createdAt: repairOrders.createdAt,
  };

  const orderColumn = sortableFields[sortField] || repairOrders.entryTime;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(vehicles.licensePlate, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: repairOrders.id,
      vehicleId: repairOrders.vehicleId,

      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitName: vehicles.unitName,

      entryTime: repairOrders.entryTime,
      status: repairOrders.status,
      reason: repairOrders.reason,

      entryCommander: repairOrders.entryCommander,
      entryDeliverer: repairOrders.entryDeliverer,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .where(whereClause);

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

/*
|--------------------------------------------------------------------------
| GET REPAIR DETAIL
|--------------------------------------------------------------------------
*/
export async function getRepairDetail(id) {
  const repairId = Number(id);

  // ===== repair order =====
  const [repair] = await db
    .select({
      id: repairOrders.id,

      entryTime: repairOrders.entryTime,
      exitTime: repairOrders.exitTime,

      status: repairOrders.status,
      reason: repairOrders.reason,

      initialCondition: repairOrders.initialCondition,
      finalCondition: repairOrders.finalCondition,

      entryCommander: repairOrders.entryCommander,
      entryDeliverer: repairOrders.entryDeliverer,

      exitCommander: repairOrders.exitCommander,
      exitReceiver: repairOrders.exitReceiver,

      vehicleId: vehicles.id,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitName: vehicles.unitName,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .where(eq(repairOrders.id, repairId));

  if (!repair) {
    throw new Error("Repair order not found");
  }

  // ===== tasks =====
  const tasks = await db
    .select({
      id: repairTasks.id,
      title: repairTasks.title,
      description: repairTasks.description,
      status: repairTasks.status,

      teamId: repairTeams.id,
      teamName: repairTeams.name,
    })
    .from(repairTasks)
    .leftJoin(repairTeams, eq(repairTasks.teamId, repairTeams.id))
    .where(eq(repairTasks.repairOrderId, repairId));

  // ===== materials =====
  const materialsUsed = await db
    .select({
      id: repairTaskMaterials.id,

      taskId: repairTaskMaterials.repairTaskId,

      materialId: repairTaskMaterials.materialId,

      name: repairTaskMaterials.materialName,

      quantityRequired: repairTaskMaterials.quantityRequired,
      quantityUsed: repairTaskMaterials.quantityUsed,

      price: repairTaskMaterials.price,

      unit: materials.unit,
    })
    .from(repairTaskMaterials)
    .leftJoin(materials, eq(repairTaskMaterials.materialId, materials.id))
    .leftJoin(repairTasks, eq(repairTaskMaterials.repairTaskId, repairTasks.id))
    .where(eq(repairTasks.repairOrderId, repairId));

  return {
    ...repair,

    vehicle: {
      id: repair.vehicleId,
      licensePlate: repair.licensePlate,
      vehicleType: repair.vehicleType,
      unitName: repair.unitName,
    },

    tasks,
    materials: materialsUsed,
  };
}

/*
|--------------------------------------------------------------------------
| COMPLETE REPAIR
|--------------------------------------------------------------------------
*/
export async function completeRepair(id, payload) {
  // check unfinished tasks
  const unfinished = await db
    .select({ id: repairTasks.id })
    .from(repairTasks)
    .where(
      and(eq(repairTasks.repairOrderId, id), ne(repairTasks.status, "done")),
    );

  if (unfinished.length > 0) {
    throw new Error("Cannot complete repair. Some tasks are not done yet.");
  }

  const [result] = await db
    .update(repairOrders)
    .set({
      status: "completed",

      exitTime: payload.exitTime ? new Date(payload.exitTime) : undefined,

      finalCondition: payload.finalCondition,
      exitCommander: payload.exitCommander,
      exitReceiver: payload.exitReceiver,
    })
    .where(eq(repairOrders.id, id))
    .returning();

  return result;
}
