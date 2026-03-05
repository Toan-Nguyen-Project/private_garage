import db from "../db/db.js";
import { repairOrders, vehicles } from "../db/schema.js";
import { asc, desc, like, eq, sql } from "drizzle-orm";

export async function createVehicleIntake(data) {
  const entryTime = data.entryTime ? new Date(data.entryTime) : new Date();

  const [result] = await db
    .insert(repairOrders)
    .values({
      vehicleId: data.vehicleId,

      entryTime: entryTime,

      status: "pending_intake",

      reason: data.reason,

      initialCondition: data.initialCondition,

      entryCommander: data.entryCommander.trim(),
      entryDeliverer: data.entryDeliverer.trim(),

      updatedAt: new Date(),
    })
    .returning();

  return {
    id: result.id,
  };
}

export async function listRepairOrders({
  page = 1,
  pageSize = 10,
  sortField = "entryTime",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  // Map field tránh SQL injection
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

  // DATA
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

  // TOTAL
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
